"""Проверка основных сценариев проекта на отдельной тестовой базе."""
import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from fastapi.testclient import TestClient

temp_dir = tempfile.TemporaryDirectory()
os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL", f"sqlite:///{Path(temp_dir.name) / 'test.db'}"
)
os.environ["SECRET_KEY"] = "test-key-not-for-production-1234567890"
os.environ["SEED_DEMO_DATA"] = "true"

from app.main import app


class ProjectTest(unittest.TestCase):
    def test_project_flow(self):
        with TestClient(app) as client:
            def post(path, body=None, headers=None, status=200):
                response = client.post(path, json=body, headers=headers)
                self.assertEqual(response.status_code, status, response.text)
                return response.json()

            def get(path, headers=None, status=200):
                response = client.get(path, headers=headers)
                self.assertEqual(response.status_code, status, response.text)
                return response.json()

            def auth(token):
                return {"Authorization": f"Bearer {token['access_token']}"}

            def login(email, password="demo1234", status=200):
                return post("/api/auth/login", {"email": email, "password": password}, status=status)

            self.assertEqual(get("/api/health"), {"status": "ok"})
            self.assertGreater(len(get("/api/catalog/services")), 0)
            admin = auth(login("admin@demo.ru"))
            demo_owner = auth(login("partner@demo.ru"))
            demo_employee = auth(login("employee@demo.ru"))
            self.assertEqual(get("/api/auth/me", demo_owner)["company_id"], get("/api/auth/me", demo_employee)["company_id"])
            get("/api/partner/members", demo_employee, status=403)

            account = {"name": "Тестовый клиент", "email": "new-client@example.com", "password": "client1234"}
            post("/api/auth/register/client", {**account, "role": "admin"}, status=422)
            client_token = post("/api/auth/register/client", account, status=201)
            customer = auth(client_token)
            self.assertEqual(client_token["user"]["role"], "client")
            self.assertIsNone(client_token["user"]["company_id"])
            get("/api/admin/companies", customer, status=403)
            get("/api/partner/orders", customer, status=403)
            post("/api/auth/register/client", account, status=400)

            company_form = {
                "name": "Владелец", "email": "new-owner@example.com", "password": "company1234",
                "company_name": "Тест Клинер", "company_phone": "+79001234567",
                "company_description": "Тестовая клининговая компания",
            }
            post("/api/auth/register/company", {**company_form, "company_phone": " "}, status=422)
            company_token = post("/api/auth/register/company", company_form, status=201)
            owner = auth(company_token)
            company_id = company_token["user"]["company_id"]
            self.assertTrue(company_token["user"]["is_company_owner"])
            self.assertFalse(get("/api/partner/profile", owner)["is_active"])

            admin_record = next(c for c in get("/api/admin/companies", admin) if c["id"] == company_id)
            self.assertEqual(admin_record["members"][0]["email"], company_form["email"])
            self.assertEqual(admin_record["phone"], company_form["company_phone"])
            self.assertFalse(admin_record["is_active"])

            for n in (1, 2):
                employee_data = {"name": f"Сотрудник {n}", "email": f"employee{n}@example.com", "password": "employee1234"}
                post("/api/partner/members", employee_data, owner, 201)
            members = get("/api/partner/members", owner)
            self.assertEqual(len(members), 3)
            member = next(m for m in members if not m["is_owner"])
            employee_token = login(member["email"], "employee1234")
            employee = auth(employee_token)
            self.assertEqual(employee_token["user"]["company_id"], company_id)
            self.assertFalse(employee_token["user"]["is_company_owner"])
            self.assertEqual(get("/api/partner/profile", employee)["id"], company_id)
            get("/api/partner/members", employee, 403)
            post("/api/partner/members", {"name": "Новый", "email": "bad@example.com", "password": "test1234"}, employee, 403)
            result = client.put("/api/partner/profile", json={"name": "Чужая", "phone": "123"}, headers=employee)
            self.assertEqual(result.status_code, 403)
            post(f"/api/partner/members/{member['id']}/toggle", headers=demo_owner, status=404)
            post(f"/api/partner/members/{company_token['user']['id']}/toggle", headers=owner, status=400)

            service = post("/api/partner/services", {"name": "Тест уборки", "type": "maintenance", "description": "Полы и кухня", "rate_per_m2": 60}, employee, 201)
            service_id = service["id"]
            self.assertNotIn(service_id, [s["id"] for s in get("/api/catalog/services")])
            get(f"/api/services/{service_id}", status=404)
            post(f"/api/admin/companies/{company_id}/toggle", headers=customer, status=403)
            self.assertTrue(post(f"/api/admin/companies/{company_id}/toggle", headers=admin)["is_active"])
            self.assertIn(service_id, [s["id"] for s in get("/api/catalog/services")])

            order_values = {"service_id": service_id, "area": 40, "date": str(date.today() + timedelta(days=2)),
                            "time": "10:00", "address": "Томск, ул. Тестовая, 1", "phone": "+79001112233"}
            order = post("/api/orders", order_values, customer, 201)
            order_id = order["id"]
            self.assertEqual(order["total_price"], 2400)
            self.assertEqual(order["status"], "new")
            self.assertIn(order_id, [o["id"] for o in get("/api/partner/orders", owner)])
            self.assertIn(order_id, [o["id"] for o in get("/api/partner/orders", employee)])
            self.assertNotIn(order_id, [o["id"] for o in get("/api/partner/orders", demo_owner)])
            post(f"/api/partner/orders/{order_id}/accept", headers=demo_owner, status=404)
            post(f"/api/orders/{order_id}/review", {"rating": 5}, customer, 400)
            self.assertEqual(post(f"/api/partner/orders/{order_id}/accept", headers=employee)["status"], "accepted")
            post(f"/api/orders/{order_id}/cancel", headers=customer, status=400)
            self.assertEqual(post(f"/api/partner/orders/{order_id}/complete", headers=owner)["status"], "completed")
            post(f"/api/orders/{order_id}/review", {"rating": 5, "text": "Всё хорошо"}, customer, 201)
            post(f"/api/orders/{order_id}/review", {"rating": 5}, customer, 400)
            self.assertEqual(get(f"/api/services/{service_id}")["rating"], 5)

            # Изменение тарифа не меняет уже оформленный заказ.
            response = client.put(f"/api/partner/services/{service_id}", headers=owner,
                                  json={"name": "Уборка новая", "type": "maintenance",
                                        "description": "Уборка квартиры", "rate_per_m2": 75})
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(get("/api/orders/my", customer)[0]["total_price"], 2400)
            cancelled = post("/api/orders", order_values, customer, 201)
            self.assertEqual(post(f"/api/orders/{cancelled['id']}/cancel", headers=customer)["status"], "cancelled")
            rejected = post("/api/orders", order_values, customer, 201)
            denied = post(f"/api/partner/orders/{rejected['id']}/reject", {"reason": "Нет свободного времени"}, employee)
            self.assertEqual(denied["status"], "rejected")

            # Сотрудника можно отключить и снова включить.
            self.assertFalse(post(f"/api/partner/members/{member['id']}/toggle", headers=owner)["is_enabled"])
            get("/api/partner/orders", employee, 401)
            login(member["email"], "employee1234", 403)
            self.assertTrue(post(f"/api/partner/members/{member['id']}/toggle", headers=owner)["is_enabled"])
            login(member["email"], "employee1234")

            # Отключение компании скрывает её услуги, но не удаляет историю.
            self.assertFalse(post(f"/api/admin/companies/{company_id}/toggle", headers=admin)["is_active"])
            get(f"/api/services/{service_id}", status=404)
            self.assertEqual(next(o for o in get("/api/orders/my", customer) if o["id"] == order_id)["status"], "completed")


if __name__ == "__main__":
    unittest.main()

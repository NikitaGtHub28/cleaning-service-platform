# Backend

FastAPI, SQLAlchemy, JWT и bcrypt. Основной способ запуска всего проекта описан в [README](../README.md).

Основные API:
- POST /api/auth/register/client
- POST /api/auth/register/company
- POST /api/auth/login
- GET /api/auth/me
- GET /api/catalog/services
- /api/orders
- /api/partner/profile
- /api/partner/services
- /api/partner/orders
- GET /api/partner/members
- POST /api/partner/members
- POST /api/partner/members/{id}/toggle
- /api/admin/companies

При включённых демо-данных на пустой БД автоматически создаются четыре аккаунта. Для чистой базы (SEED_DEMO_DATA=false) создайте администратора отдельно:

```bash
docker compose exec backend python -m app.create_admin
```

Либо в локальной виртуальной среде: `python -m app.create_admin`.

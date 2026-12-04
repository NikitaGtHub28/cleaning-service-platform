# Чисто

Платформа для поиска и заказа клининговых услуг. React показывает каталог и кабинеты. FastAPI проверяет права доступа и хранит пользователей, заявки и отзывы в SQLite.

## Локальный запуск на Windows

Нужны Node.js 20 или новее и Python 3.12. Выполните в PowerShell из корня репозитория.

```powershell
cd frontend
npm ci
npm run build
cd ../backend

py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

if (-not (Test-Path .env)) {
  $jwtSecret = & .\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
  @("SECRET_KEY=$jwtSecret", "SEED_DEMO_DATA=true") | Set-Content .env -Encoding ascii
}

.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Откройте [сайт](http://127.0.0.1:8000) или [документацию API](http://127.0.0.1:8000/docs). Для просмотра FastAPI отдаёт готовую сборку из `frontend/dist`, включая прямые ссылки на страницы. База по умолчанию сохраняется в `backend/chisto.db`.

### Демо-аккаунты

При первом запуске с `SEED_DEMO_DATA=true` на пустой базе создаются каталог и три аккаунта. Пароль для всех — `demo1234`.

| Роль | Email |
| --- | --- |
| Клиент | `client@demo.ru` |
| Представитель компании | `partner@demo.ru` |
| Администратор | `admin@demo.ru` |

Чтобы проверить смену статусов, отправьте заявку на услугу компании «КлинДом». В кабинете компании примите заявку и отметьте её выполненной. Затем войдите клиентом и оставьте отзыв. Чтобы проверить общий сервер, откройте тот же аккаунт в другом браузере. Старые демоданные из браузера остаются в прежней версии и не переносятся в серверную базу.

Для обычной базы оставьте `SEED_DEMO_DATA=false` и создайте администратора по [инструкции бэкенда](backend/README.md). Для доступа с других устройств они должны открывать один и тот же сервер.

[Фронтенд](frontend/README.md) · [Бэкенд](backend/README.md)

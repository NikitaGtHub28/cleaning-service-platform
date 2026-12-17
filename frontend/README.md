# Frontend

React 18, Vite, React Router. Запросы к серверу идут через /api (прокси Vite при разработке, Nginx в Docker).

Запуск всего проекта: [README](../README.md).

Для разработки:
```bash
npm ci
npm run dev
```

Backend должен быть запущен на порту 8000. Регистрация разделена на /register/client и /register/company. Владелец компании имеет раздел /company/members.

Сборка: `npm run build`.

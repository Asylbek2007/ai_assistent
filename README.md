# Orderly AI

AI-ассистент по наведению порядка в подписках и чеках.

## Что внутри

- `frontend/` — Next.js 16 + TypeScript + Tailwind CSS
- `backend/` — FastAPI + Swagger/OpenAPI
- `tz/` — ТЗ в `TXT` и `PDF`
- `screenshots/` — скриншоты интерфейса и Swagger

## Основные возможности

- дашборд с оценкой регулярных расходов;
- поиск дублирующихся подписок;
- оценка потенциальной экономии;
- разбор чека по тексту;
- AI-панель с короткими рекомендациями;
- Swagger UI для backend API.

## Локальный запуск

### Backend

```bash
python3 -m venv .venv
./.venv/bin/pip install -r backend/requirements.txt
./.venv/bin/uvicorn app.main:app --app-dir backend --reload
```

Backend будет доступен по адресу [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend будет доступен по адресу [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Проверки

- backend: `cd backend && ../.venv/bin/pytest`
- frontend: `cd frontend && npm run lint && npm run build`

## Примечание

Stitch AI в текущем окружении недоступен, поэтому интерфейс был спроектирован и реализован вручную.
# ai_assistent
# ai_assistent

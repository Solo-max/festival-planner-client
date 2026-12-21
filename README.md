# Festival Planner Client

Клиентское веб-приложение для сервера Festival Planner из ЛР №6.

## Возможности
- Подключение к серверу по адресу, который сохраняется в `localStorage`.
- Просмотр, поиск, добавление, редактирование и удаление мероприятий.

## Стек
Node.js, Vite, JavaScript, Vitest, ESLint, GitHub Actions, GitHub Pages.

## Локальный запуск
```bash
npm install
npm run dev
```

## Проверки и сборка
```bash
npm test
npm run lint
npm run build
```

## Сервер из ЛР №6
Docker-образ: `ghcr.io/solo-max/festival-planner:latest`

контейнер бд
```bash
docker run --name festival-db -e POSTGRES_DB=festival_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16-alpine
```
создание сети
```bash
docker network create festival-network
```
подключение к сети
```bash
docker network connect festival-network festival-db
```
```bash
docker run --rm --network festival-network -p 3000:3000 -e DB_HOST=festival-db -e DB_PORT=5432 -e DB_NAME=festival_db -e DB_USER=postgres -e DB_PASSWORD=postgres ghcr.io/solo-max/festival-planner:latest
```

Локально вместе с БД из репозитория сервера: `docker compose up --build`.

## CORS — обязательная настройка сервера
GitHub Pages и API находятся на разных адресах. В проекте сервера ЛР6 выполните:
```bash
npm install cors
```
В `src/app.js` до объявления маршрутов добавьте:
```js
const cors = require('cors');
app.use(cors());
```
Затем пересоберите и опубликуйте серверный Docker-образ.

## GitHub Pages
В Settings → Pages выберите Source: GitHub Actions. Workflow публикует содержимое `dist` при push в `main`.
Для репозитория `festival-planner-client` адрес будет:
`https://solo-max.github.io/festival-planner-client/`

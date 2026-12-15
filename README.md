# Study Tracker

React + Express + MongoDB, run with Docker Compose.

## Run the whole stack

1. `cp .env.example .env`
2. Set `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD` (letters and digits) and `HTTP_PORT` in `.env`
3. `docker compose up -d --build`
4. Seed: `docker compose exec api node seed.js`
5. Open http://localhost:8080

## Development without Docker

Needs a MongoDB on `localhost:27017`.

Server (port 3000):

    cd server
    cp .env.example .env
    npm install
    npm run seed
    npm run dev

Client (port 5173):

    cd client
    npm install
    npm run dev

The Vite proxy forwards `/api` to `http://localhost:3000`, so the client uses only relative URLs.

I load the env file with Node's `--env-file` option because it is built in and needs no extra dependency.
In containers, Compose provides the variables, so the image needs no `.env` file.

## File organization

| File | Responsibility |
| --- | --- |
| `server/app.js` | Builds the Express app: JSON parser, routers, not-found and error handler |
| `server/server.js` | Connects to MongoDB, then starts listening |
| `server/config.js` | Reads and checks environment variables once |
| `server/routes/courses.js` | Course CRUD, blocks deleting a course that has tasks |
| `server/routes/tasks.js` | Task CRUD, filters and pagination |
| `server/middleware/HttpError.js` | Error class with status, message and details |
| `server/middleware/notFound.js` | Turns unknown URLs into a 404 error |
| `server/middleware/errorHandler.js` | The only place that builds error responses |
| `server/models/` | Mongoose models and the shared `toJSON` |
| `client/src/api/` | All fetch calls |
| `client/src/hooks/useTasks.js` | Task list state shared by both pages |
| `client/nginx.conf` | Serves the build and proxies `/api/` |
# Study Tracker

React + Express + MongoDB, run with Docker Compose.

## Run the whole stack

1. `cp .env.example .env`
2. Set `MONGO_ROOT_USERNAME`, `MONGO_ROOT_PASSWORD` (letters and digits) and `HTTP_PORT` in `.env`
3. `docker compose up -d --build`
4. Seed: `docker compose exec api node seed.js`
5. Open http://localhost:8080

## Development without Docker

Needs a MongoDB on `localhost:27017`. One way to start it:

    docker run -d --name st-dev-mongo -p 127.0.0.1:27017:27017 mongo:8.0

Server (port 3000):

    cd server
    cp .env.example .env
    npm install
    npm run seed
    npm run dev

`server/.env.example` already contains `MONGODB_URI=mongodb://localhost:27017/studytracker`, which points to this database.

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

## Testing evidence

All commands were run in Git Bash with `B=http://localhost:8080/api`, `J="Content-Type: application/json"` and `ID=6b20a1931750ba120811d78c` (the id of the WEB101 course). Long JSON bodies are shortened with `...`.

### 1. Published ports

```
$ docker compose ps
NAME                    IMAGE                 COMMAND                  SERVICE   CREATED         STATUS                   PORTS
study-tracker-api-1     study-tracker-api     "docker-entrypoint.s…"   api       9 seconds ago   Up 2 seconds             3000/tcp
study-tracker-mongo-1   mongo:8.0             "docker-entrypoint.s…"   mongo     9 seconds ago   Up 8 seconds (healthy)   27017/tcp
study-tracker-nginx-1   study-tracker-nginx   "/docker-entrypoint.…"   nginx     9 seconds ago   Up 2 seconds             0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
```

Only nginx publishes a port (8080). The API and MongoDB are reachable only inside the Compose network.

### 2. Error responses

Every error has the same JSON shape: `{ "error": { "status", "message", "details" } }`.

Malformed JSON (400):

```
$ curl -i -X POST $B/courses -H "$J" -d '{bad'
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"status":400,"message":"Invalid JSON","details":[]}}
```

Malformed id (400):

```
$ curl -i $B/courses/abc
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"status":400,"message":"Invalid id","details":[]}}
```

Unknown id (404):

```
$ curl -i $B/courses/0123456789abcdef01234567
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":{"status":404,"message":"Course not found","details":[]}}
```

Validation failure (400):

```
$ curl -i -X POST $B/courses -H "$J" -d '{"name":"A"}'
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"status":400,"message":"Validation failed","details":[{"field":"code","message":"Code is required"},{"field":"name","message":"Name must have at least 2 characters"}]}}
```

Duplicate course code (409):

```
$ curl -i -X POST $B/courses -H "$J" -d '{"name":"Web again","code":"web101"}'
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"status":409,"message":"Duplicate value","details":[{"field":"code","message":"code already exists"}]}}
```

Deleting a course that still has tasks (409):

```
$ curl -i -X DELETE $B/courses/$ID
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"status":409,"message":"Course still has tasks. Delete its tasks first.","details":[]}}
```

Unknown URL (404):

```
$ curl -i $B/nope
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":{"status":404,"message":"Cannot GET /api/nope","details":[]}}
```

### 3. Task listing

Status filter (200):

```
$ curl -i "$B/tasks?status=todo"
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"items":[{"title":"Solve problem set 3","course":{"code":"MATH110","name":"Discrete Mathematics","id":"..."},"status":"todo", ... }, ... ],"page":1,"limit":10,"total":6}
```

Course filter (200), only tasks of WEB101 are returned:

```
$ curl -i "$B/tasks?course=$ID"
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"items":[{"title":"Persistence test","course":{"code":"WEB101","name":"Web Programming","id":"6b20a1931750ba120811d78c"},"status":"todo", ... },{"title":"Configure nginx", ... },{"title":"Write the Dockerfile", ... },{"title":"Read about Express routers", ... }],"page":1,"limit":10,"total":4}
```

Page two with `limit=2` (200):

```
$ curl -i "$B/tasks?page=2&limit=2"
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"items":[{"title":"Practise MongoDB queries", ... },{"title":"Configure nginx", ... }],"page":2,"limit":2,"total":6}
```

### 4. Persistence

Create a task:

```
$ curl -i -X POST $B/tasks -H "$J" -d "{\"title\":\"Persistence test\",\"course\":\"$ID\"}"
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"title":"Persistence test","course":{"code":"WEB101","name":"Web Programming","id":"6b20a1931750ba120811d78c"},"status":"todo","createdAt":"2026-12-15T02:11:28.491Z","updatedAt":"2026-12-15T02:11:28.491Z","id":"6b20a1d048ef934b3a85ebcd"}
```

Remove the containers and start them again (without `-v`):

```
$ docker compose down
 ✔ Container study-tracker-nginx-1 Removed
 ✔ Container study-tracker-api-1   Removed
 ✔ Container study-tracker-mongo-1 Removed
 ✔ Network study-tracker_default   Removed

$ docker compose up -d
 ✔ Network study-tracker_default   Created
 ✔ Container study-tracker-mongo-1 Healthy
 ✔ Container study-tracker-api-1   Started
 ✔ Container study-tracker-nginx-1 Started

$ curl -s "$B/tasks?limit=1"
{"items":[{"title":"Persistence test","course":{"code":"WEB101","name":"Web Programming","id":"6b20a1931750ba120811d78c"},"status":"todo", ... }],"page":1,"limit":1,"total":7}
```

The task is still there. `docker compose down -v` would also have deleted the `mongo-data` volume, so the task would have been lost.

### 5. Client refresh

![Refresh](docs/refresh.png)

Opening `/courses/6b20a1931750ba120811d78c` directly, or pressing F5 on it, in the Compose stack still shows the course page. nginx has no file with that path, so `try_files` returns `index.html` and React Router renders the page.

### 6. Deliberate failure

```
$ docker compose stop api
 ✔ Container study-tracker-api-1 Stopped

$ curl -i $B/tasks
HTTP/1.1 502 Bad Gateway
Server: nginx/1.30.9
Content-Type: text/html

<html>
<head><title>502 Bad Gateway</title></head>
...

$ docker compose start api
 ✔ Container study-tracker-mongo-1 Healthy
 ✔ Container study-tracker-api-1   Started
```

I received **502 Bad Gateway**. nginx is still running, but the API container behind it is stopped, so nginx cannot get an answer from the upstream and returns 502 itself (as an HTML page, not our JSON error). After starting the container again the API worked normally.

### 7. Database authentication

Without credentials the command is rejected:

```
$ docker compose exec mongo mongosh studytracker --quiet --eval "db.courses.find()"
MongoServerError: Command find requires authentication
```

With the root user and password (read from the container's environment) it works:

```
$ docker compose exec mongo sh -c 'mongosh studytracker --quiet -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --eval "db.courses.find()"'
[
  {
    _id: ObjectId('6b20a1931750ba120811d78c'),
    code: 'WEB101',
    ...
    name: 'Web Programming',
  },
  ...
]
```

## Reasoning questions

**1. Why are `app.js` and `server.js` separate files?**
`app.js` only builds the Express application: the JSON parser, the routers and the error handling. `server.js` connects to MongoDB and then starts listening on a port. Because of this split, the app can be imported without opening a port (for example in tests), and the server starts accepting requests only after the database connection succeeded.

**2. Why must the error-handling middleware be registered last? What would happen if it were registered before the routers?**
Express runs middleware in the order it is registered, and an error is only passed to error handlers that come after the place where it happened. If the handler were registered before the routers, errors thrown in the routes would never reach it. Express would use its default handler instead, which sends an HTML page and can even show a stack trace. That would break our single JSON error shape.

**3. Why does refreshing the browser on `/courses/:id` return `404` when the server only serves files, and how does `try_files` fix it?**
When the page is refreshed, the browser asks the server for the path `/courses/123`, but there is no file with that name, so a plain file server answers 404. React Router only works after `index.html` has been loaded. With `try_files $uri $uri/ /index.html`, nginx returns `index.html` when no file matches, and then React Router reads the URL and shows the correct page.

**4. Why does the API connect to `mongo:27017` inside Compose, and why would `localhost:27017` fail?**
Compose creates a network in which every service name is a DNS name, so `mongo` points to the MongoDB container. Inside the API container, `localhost` means the API container itself, and nothing listens on port 27017 there. The connection would be refused.

**5. Why must the database have no published port? Why is a firewall rule on the host not a reliable protection for a port that a container publishes?**
A published port opens the database to the host and to the outside network, but the API can already reach it through the Compose network, so publishing is unnecessary and only increases the risk. Docker adds its own iptables rules for published ports, and these are applied before the rules created by tools like `ufw`. Because of this, a `ufw` rule can be bypassed and the port may stay reachable even if the firewall seems to block it.

**6. Compare serving the React build from Express with serving it from nginx. For which kind of project would you choose each?**
Serving from Express is simple: there is one process and one image, and no extra proxy configuration is needed. But Node is not specialized for static files, and the frontend and the API cannot be deployed or scaled separately. nginx serves static files efficiently, can cache and compress them, and also works as a reverse proxy for the API. I would use Express for a small prototype or a local tool, and nginx for a production project or when the client and the API should be separate.

**7. What is the difference between `docker compose down` and `docker compose down -v`?**
`docker compose down` removes the containers and the network but keeps the named volumes, so the data in the database stays. `docker compose down -v` also deletes the volumes, so the data is lost and MongoDB starts again from scratch the next time. I saw this in practice: the old volume kept an old password, and `down -v` was needed to reset it.

## Self-study notes

**Waiting for MongoDB in Compose**
A `healthcheck` is a command that Compose runs inside the container again and again to see if the service is ready. For MongoDB I use `mongosh` to ping the database with the root user. With `depends_on` and `condition: service_healthy`, Compose starts the API only after MongoDB is healthy. This only controls the start order, so I also set `restart: unless-stopped`, and the server exits if it cannot connect to the database, which lets Docker restart it. I used the healthcheck approach, not a retry loop in the application.

**Pagination with Mongoose**
`sort` gives a stable order (newest first, with `_id` as a tie-breaker), `skip((page - 1) * limit)` jumps over the earlier pages, and `limit` sets the page size. `countDocuments(filter)` returns the total number of matching tasks, which the client needs to show the number of pages. `limit` needs a maximum (50 here), because otherwise a client could ask for a huge number and make the server load a whole collection at once.

**Compose environment handling**
`env_file` loads all variables from a file into the container. `environment` sets variables one by one directly in `compose.yaml`, and it overrides values from `env_file`. `${VARIABLE}` is interpolation: Compose itself replaces it while reading `compose.yaml`, using the shell environment or the `.env` file in the project root. The root `.env` is not copied into containers automatically, so a value reaches the container only if I use it in `environment`, which is what I do here.

## Challenges

- My first `npm run dev` failed with "Cannot find module server.js" because I had tried the server before creating all the files in the right folder.
- In PowerShell, `curl` is an alias of `Invoke-WebRequest`, so my `curl -i` command asked for a URI. I switched to Git Bash.
- I deleted the `client/src` folder by mistake and had to recreate its files.
- The browser showed 502 errors because the API server was not running while only Vite was started.
- MongoDB was `unhealthy` because the volume kept an older password. The logs showed `storedKey mismatch`, and `docker compose down -v` fixed it.
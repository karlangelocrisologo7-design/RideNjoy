# RideNJoy: Transportation Route and Vehicle Tracking System (API)

RideNJoy helps commuters **find transportation routes and track available vehicles** in real time. Passengers search routes and see where their jeepney is. Drivers' GPS devices send the vehicle's position. Transport administrators manage routes, stops, vehicles, drivers and notifications.

This repository is the **backend prototype** for the ITEC 116 Final Project. It implements the designs from Laboratory Activities 03–06: the system architecture, the database design, the REST API specification, and the authentication and security design.

## Tech stack

| Component | Technology |
|---|---|
| Backend framework | NestJS 11 (Node.js, TypeScript) |
| ORM | TypeORM 0.3 |
| Database | MySQL / MariaDB (tested on XAMPP MariaDB 10.4) |
| Authentication | JWT (HS256, 1 hour) with bcrypt password hashing |
| Security | Role-based access control, class-validator input validation, Helmet, rate limiting |
| API docs / testing | Swagger UI (`/api/docs`) and Postman (95 requests, 198 assertions) |

## Features

- **Auth**: login with JWT, profile (`/auth/me`), logout with a token deny-list, and a block after 5 failed logins per minute
- **Roles**: `Passenger`, `Driver` and `Admin`, with deny-by-default authorization and ownership checks
- **Routes and stops**: public route search by origin and destination, ordered stops for each route (a many-to-many link)
- **Vehicles and drivers**: vehicle registry, driver profiles, and driver availability status
- **Live tracking**: only the driver **assigned** to a vehicle can post its GPS position, and passengers read the latest position
- **Notifications**: arrival, delay and route-update messages (the SMS gateway is simulated)
- **31 REST endpoints** under `/api/v1`, using GET, POST, PUT, PATCH and DELETE. See [docs/API.md](docs/API.md)

## Project structure

```
backend/src
  auth/            login, JWT strategy, logout deny-list, failed-login limiter
  users/           User entity + endpoints #1-#5
  drivers/         Driver entity + endpoints #6-#9
  vehicles/        Vehicle + VehicleLocation entities + endpoints #10-#16
  routes/          Route + RouteStop entities + endpoints #17-#21, #24-#25
  stops/           Stop entity + endpoints #22-#23
  notifications/   Notification entity, SMS gateway + endpoints #26-#28
  common/          guards, decorators, enums, error filter, pagination
  database/        TypeORM config + seed script
postman/           Postman collection + environment
database/          ridenjoy.sql (export of the seeded database)
docs/              API reference
```

## Run locally

**Requirements:** Node.js 20+ and MySQL/MariaDB (for example XAMPP: start **MySQL** in the XAMPP Control Panel).

1. Create an empty database named `ridenjoy` in phpMyAdmin, or import `database/ridenjoy.sql` to get the tables and demo data immediately.
2. Install, configure, seed and start:

```bash
cd backend
npm install
cp .env.example .env          # Windows: copy .env.example .env
# edit .env: set DB_PASSWORD if your MySQL root user has one, and a long random JWT_SECRET
npm run seed                  # creates the tables and demo data (resets the database)
npm run start:dev             # API: http://localhost:3000/api/v1   Swagger: http://localhost:3000/api/docs
```

### Demo accounts (created by the seed, local development only)

| Role | Email | Password |
|---|---|---|
| Admin | admin@ridenjoy.test | Admin@1234 |
| Driver (assigned to NBC 1234) | ramon.villanueva@ridenjoy.test | Driver@1234 |
| Driver (assigned to DAA 5678) | jose.dizon@ridenjoy.test | Driver@1234 |
| Passenger | maria.santos@ridenjoy.test | Commute@2026 |
| Passenger | ana.reyes@ridenjoy.test | Commute@2026 |

## Testing with Postman

Import `postman/RideNJoy.postman_collection.json`. Run `npm run seed`, start the API, and run the collection from top to bottom. The login requests store their tokens in collection variables automatically. Folder **9** is the Create → Read → Update → Delete sequence used for the demo video.

From the command line:

```bash
npx newman run postman/RideNJoy.postman_collection.json
```

## Environment variables (`backend/.env`)

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 3000) |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` | MySQL connection |
| `DB_SYNC` | `true` lets TypeORM create or update the tables from the entities (development only) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing secret and lifetime |

`.env` is git-ignored. Never commit real passwords or secrets.

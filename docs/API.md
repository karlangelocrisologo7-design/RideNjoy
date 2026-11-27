# RideNJoy REST API Reference (v1)

Base URL: `http://localhost:3000/api/v1` · Swagger UI: `http://localhost:3000/api/docs`

All bodies are JSON with camelCase fields taken from the Laboratory 04 Data Dictionary. Routes that are not **Public** need `Authorization: Bearer <accessToken>` from `POST /api/v1/auth/login`.

The examples are **real responses** recorded by the automated Postman/Newman run on the seeded database (tokens shortened).

## Endpoint summary (31 endpoints)

| # | Method | Endpoint | Description | Success | Error codes | Access |
|---|---|---|---|---|---|---|
| A1 | `POST` | `/api/v1/auth/login` | Verify email and password, return a JWT | 200 | 400, 401, 429 | Public |
| A2 | `GET` | `/api/v1/auth/me` | Profile of the logged-in user | 200 | 401 | Authenticated |
| A3 | `POST` | `/api/v1/auth/logout` | Invalidate the current token (deny-list) | 204 | 401 | Authenticated |
| 1 | `GET` | `/api/v1/users` | Retrieve all user accounts (paginated, filter by role) | 200 | 401, 403 | Admin only |
| 2 | `GET` | `/api/v1/users/{id}` | Retrieve one user account | 200 | 403, 404 | Owner or Admin |
| 3 | `POST` | `/api/v1/users` | Register a new passenger account | 201 | 400, 409 | Public |
| 4 | `PATCH` | `/api/v1/users/{id}` | Update selected profile fields of a user | 200 | 400, 403, 404 | Owner or Admin |
| 5 | `DELETE` | `/api/v1/users/{id}` | Deactivate (remove) a user account | 204 | 403, 404 | Admin only |
| 6 | `GET` | `/api/v1/drivers` | Retrieve drivers, optionally filtered by status | 200 | 400, 401 | Authenticated |
| 7 | `GET` | `/api/v1/drivers/{id}` | Retrieve one driver | 200 | 401, 404 | Authenticated |
| 8 | `POST` | `/api/v1/drivers` | Register a driver profile for an existing user account | 201 | 400, 404, 409 | Admin only |
| 9 | `PATCH` | `/api/v1/drivers/{id}` | Update a driver's status or license details | 200 | 400, 403, 404 | Driver (own) or Admin |
| 10 | `GET` | `/api/v1/vehicles` | Retrieve vehicles, filtered by route, type or status | 200 | 400, 401 | Authenticated |
| 11 | `GET` | `/api/v1/vehicles/{id}` | Retrieve one vehicle with its status | 200 | 401, 404 | Authenticated |
| 12 | `POST` | `/api/v1/vehicles` | Register a new vehicle | 201 | 400, 404, 409 | Admin only |
| 13 | `PUT` | `/api/v1/vehicles/{id}` | Replace all editable details of a vehicle | 200 | 400, 404, 409 | Admin only |
| 14 | `DELETE` | `/api/v1/vehicles/{id}` | Remove a vehicle from the system | 204 | 404, 409 | Admin only |
| 15 | `POST` | `/api/v1/vehicles/{id}/locations` | Send the current GPS position of a vehicle | 201 | 400, 403, 404 | Driver (assigned vehicle) |
| 16 | `GET` | `/api/v1/vehicles/{id}/locations` | Retrieve the latest GPS positions of a vehicle (live tracking) | 200 | 401, 404 | Authenticated |
| 17 | `GET` | `/api/v1/routes` | Search routes by origin and/or destination | 200 | 400 | Public |
| 18 | `GET` | `/api/v1/routes/{id}` | Retrieve one route with its fare and distance | 200 | 404 | Public |
| 19 | `POST` | `/api/v1/routes` | Create a new route | 201 | 400, 409 | Admin only |
| 20 | `PATCH` | `/api/v1/routes/{id}` | Update selected fields of a route (e.g. fare) | 200 | 400, 404 | Admin only |
| 21 | `DELETE` | `/api/v1/routes/{id}` | Delete a route | 204 | 404, 409 | Admin only |
| 22 | `GET` | `/api/v1/stops` | Retrieve all stops and terminals | 200 | 400 | Public |
| 23 | `POST` | `/api/v1/stops` | Add a new stop | 201 | 400, 409 | Admin only |
| 24 | `GET` | `/api/v1/routes/{id}/stops` | Retrieve the stops of a route in order | 200 | 404 | Public |
| 25 | `POST` | `/api/v1/routes/{id}/stops` | Add a stop to a route at a given position | 201 | 400, 404, 409 | Admin only |
| 26 | `GET` | `/api/v1/users/{id}/notifications` | Retrieve the notifications of one user | 200 | 400, 403, 404 | Owner or Admin |
| 27 | `POST` | `/api/v1/notifications` | Send a notification to a user (also sent by SMS) | 201 | 400, 404 | Admin only |
| 28 | `PATCH` | `/api/v1/notifications/{id}` | Mark a notification as read | 200 | 403, 404 | Owner |

## Access Control Matrix (Lab 06, deny-by-default)

| # | Endpoint | Public | Passenger | Driver | Admin |
|---|---|---|---|---|---|
| A1 | `POST /api/v1/auth/login` | ✔ | ✔ | ✔ | ✔ |
| A2 | `GET /api/v1/auth/me` | ✖ | ✔ | ✔ | ✔ |
| A3 | `POST /api/v1/auth/logout` | ✖ | ✔ | ✔ | ✔ |
| 1 | `GET /api/v1/users` | ✖ | ✖ | ✖ | ✔ |
| 2 | `GET /api/v1/users/{id}` | ✖ | Own | Own | ✔ |
| 3 | `POST /api/v1/users` | ✔ | ✔ | ✔ | ✔ |
| 4 | `PATCH /api/v1/users/{id}` | ✖ | Own | Own | ✔ |
| 5 | `DELETE /api/v1/users/{id}` | ✖ | ✖ | ✖ | ✔ |
| 6 | `GET /api/v1/drivers` | ✖ | ✔ | ✔ | ✔ |
| 7 | `GET /api/v1/drivers/{id}` | ✖ | ✔ | ✔ | ✔ |
| 8 | `POST /api/v1/drivers` | ✖ | ✖ | ✖ | ✔ |
| 9 | `PATCH /api/v1/drivers/{id}` | ✖ | ✖ | Own | ✔ |
| 10 | `GET /api/v1/vehicles` | ✖ | ✔ | ✔ | ✔ |
| 11 | `GET /api/v1/vehicles/{id}` | ✖ | ✔ | ✔ | ✔ |
| 12 | `POST /api/v1/vehicles` | ✖ | ✖ | ✖ | ✔ |
| 13 | `PUT /api/v1/vehicles/{id}` | ✖ | ✖ | ✖ | ✔ |
| 14 | `DELETE /api/v1/vehicles/{id}` | ✖ | ✖ | ✖ | ✔ |
| 15 | `POST /api/v1/vehicles/{id}/locations` | ✖ | ✖ | Own | ✖ |
| 16 | `GET /api/v1/vehicles/{id}/locations` | ✖ | ✔ | ✔ | ✔ |
| 17 | `GET /api/v1/routes` | ✔ | ✔ | ✔ | ✔ |
| 18 | `GET /api/v1/routes/{id}` | ✔ | ✔ | ✔ | ✔ |
| 19 | `POST /api/v1/routes` | ✖ | ✖ | ✖ | ✔ |
| 20 | `PATCH /api/v1/routes/{id}` | ✖ | ✖ | ✖ | ✔ |
| 21 | `DELETE /api/v1/routes/{id}` | ✖ | ✖ | ✖ | ✔ |
| 22 | `GET /api/v1/stops` | ✔ | ✔ | ✔ | ✔ |
| 23 | `POST /api/v1/stops` | ✖ | ✖ | ✖ | ✔ |
| 24 | `GET /api/v1/routes/{id}/stops` | ✔ | ✔ | ✔ | ✔ |
| 25 | `POST /api/v1/routes/{id}/stops` | ✖ | ✖ | ✖ | ✔ |
| 26 | `GET /api/v1/users/{id}/notifications` | ✖ | Own | Own | ✔ |
| 27 | `POST /api/v1/notifications` | ✖ | ✖ | ✖ | ✔ |
| 28 | `PATCH /api/v1/notifications/{id}` | ✖ | Own | Own | ✖ |

**Own** = only the user's own record (e.g. a driver can send GPS positions only for the vehicle assigned to them).

## HTTP status codes

| Code | When |
|---|---|
| 200 OK | Successful GET, PUT, PATCH and login |
| 201 Created | A new resource was created (user, driver, vehicle, location, route, stop, route stop, notification) |
| 204 No Content | Successful DELETE and logout |
| 400 Bad Request | Validation failed: missing field, wrong type, out-of-range value or unknown field |
| 401 Unauthorized | No token, invalid / expired / logged-out token, or wrong email or password |
| 403 Forbidden | Logged in, but the role or ownership does not allow the action |
| 404 Not Found | The id in the URL (or a referenced id) does not exist |
| 409 Conflict | Duplicate email, phone, plate, license or route name; driver already assigned; delete blocked |
| 429 Too Many Requests | 5 failed logins per minute, 30 GPS updates per minute, or 300 requests per minute per IP |
| 500 Internal Server Error | Unexpected server failure (returned in the same error format) |

## Standard error response (Lab 05)

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Vehicle not found.",
  "errors": [
    "No vehicle exists with ID 50."
  ],
  "timestamp": "2026-11-27T07:45:00.000Z"
}
```

Collections return `{ "data": [...], "meta": { "page", "limit", "total" } }` and accept `page` (default 1) and `limit` (default 10, max 100).

## Health

### `GET /api/v1`

Health check. **Access:** Public. **Success:** 200 · **Errors:** -

Request: `GET /api/v1/`

Response: **200 OK**

```json
{
  "name": "RideNJoy API",
  "version": "v1",
  "status": "ok",
  "timestamp": "2026-11-27T07:50:30.123Z"
}
```

## Auth

### A1. `POST /api/v1/auth/login`

Verify email and password, return a JWT. **Access:** Public. **Success:** 200 · **Errors:** 400, 401, 429

Request: `POST /api/v1/auth/login`

```json
{
  "email": "maria.santos@ridenjoy.test",
  "password": "Commute@2026"
}
```

Response: **200 OK**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.<payload>.<signature>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "userId": 4,
    "firstName": "Maria",
    "role": "Passenger"
  }
}
```

### A2. `GET /api/v1/auth/me`

Profile of the logged-in user. **Access:** Authenticated. **Success:** 200 · **Errors:** 401

Request: `GET /api/v1/auth/me`

Response: **200 OK**

```json
{
  "userId": 4,
  "firstName": "Maria",
  "lastName": "Santos",
  "email": "maria.santos@ridenjoy.test",
  "phoneNumber": "+639171234567",
  "role": "Passenger",
  "isActive": true,
  "createdAt": "2026-10-28T07:50:13.234Z"
}
```

### A3. `POST /api/v1/auth/logout`

Invalidate the current token (deny-list). **Access:** Authenticated. **Success:** 204 · **Errors:** 401

Request: `POST /api/v1/auth/logout`

Response: **204 No Content**

## Users

### 1. `GET /api/v1/users`

Retrieve all user accounts (paginated, filter by role). **Access:** Admin only. **Success:** 200 · **Errors:** 401, 403

Request: `GET /api/v1/users?role=Passenger&page=1&limit=10`

Response: **200 OK**

```json
{
  "data": [
    {
      "userId": 4,
      "firstName": "Maria",
      "lastName": "Santos",
      "email": "maria.santos@ridenjoy.test",
      "phoneNumber": "+639171234567",
      "role": "Passenger",
      "isActive": true,
      "createdAt": "2026-10-28T07:50:13.234Z"
    },
    {
      "userId": 5,
      "firstName": "Ana",
      "lastName": "Reyes",
      "email": "ana.reyes@ridenjoy.test",
      "phoneNumber": "+639181112222",
      "role": "Passenger",
      "isActive": true,
      "createdAt": "2026-10-28T07:50:13.234Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 3
  }
}
```

### 2. `GET /api/v1/users/{id}`

Retrieve one user account. **Access:** Owner or Admin. **Success:** 200 · **Errors:** 403, 404

Request: `GET /api/v1/users/4`

Response: **200 OK**

```json
{
  "userId": 4,
  "firstName": "Maria",
  "lastName": "Santos",
  "email": "maria.santos@ridenjoy.test",
  "phoneNumber": "+639171234567",
  "role": "Passenger",
  "isActive": true,
  "createdAt": "2026-10-28T07:50:13.234Z"
}
```

### 3. `POST /api/v1/users`

Register a new passenger account. **Access:** Public. **Success:** 201 · **Errors:** 400, 409

Request: `POST /api/v1/users`

```json
{
  "firstName": "Carlo",
  "lastName": "Mendoza",
  "email": "carlo.65831725@email.com",
  "password": "Commute@2026",
  "phoneNumber": "+639965831725"
}
```

Response: **201 Created**

```json
{
  "userId": 6,
  "firstName": "Carlo",
  "lastName": "Mendoza",
  "email": "carlo.65831725@email.com",
  "phoneNumber": "+639965831725",
  "role": "Passenger",
  "isActive": true,
  "createdAt": "2026-11-27T07:50:31.822Z"
}
```

### 4. `PATCH /api/v1/users/{id}`

Update selected profile fields of a user. **Access:** Owner or Admin. **Success:** 200 · **Errors:** 400, 403, 404

Request: `PATCH /api/v1/users/4`

```json
{
  "phoneNumber": "+639179998888"
}
```

Response: **200 OK**

```json
{
  "userId": 4,
  "firstName": "Maria",
  "lastName": "Santos",
  "email": "maria.santos@ridenjoy.test",
  "phoneNumber": "+639179998888",
  "role": "Passenger",
  "isActive": true,
  "createdAt": "2026-10-28T07:50:13.234Z"
}
```

### 5. `DELETE /api/v1/users/{id}`

Deactivate (remove) a user account. **Access:** Admin only. **Success:** 204 · **Errors:** 403, 404

Request: `DELETE /api/v1/users/6`

Response: **204 No Content**

## Drivers

### 6. `GET /api/v1/drivers`

Retrieve drivers, optionally filtered by status. **Access:** Authenticated. **Success:** 200 · **Errors:** 400, 401

Request: `GET /api/v1/drivers?status=Available&page=1`

Response: **200 OK**

```json
{
  "data": [
    {
      "driverId": 1,
      "userId": 2,
      "licenseNumber": "N03-12-345678",
      "licenseExpiry": "2028-05-30",
      "driverStatus": "Available"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1
  }
}
```

### 7. `GET /api/v1/drivers/{id}`

Retrieve one driver. **Access:** Authenticated. **Success:** 200 · **Errors:** 401, 404

Request: `GET /api/v1/drivers/1`

Response: **200 OK**

```json
{
  "driverId": 1,
  "userId": 2,
  "licenseNumber": "N03-12-345678",
  "licenseExpiry": "2028-05-30",
  "driverStatus": "Available"
}
```

### 8. `POST /api/v1/drivers`

Register a driver profile for an existing user account. **Access:** Admin only. **Success:** 201 · **Errors:** 400, 404, 409

Request: `POST /api/v1/drivers`

```json
{
  "userId": 7,
  "licenseNumber": "N05-26-833504",
  "licenseExpiry": "2029-03-15"
}
```

Response: **201 Created**

```json
{
  "driverId": 3,
  "userId": 7,
  "licenseNumber": "N05-26-833504",
  "licenseExpiry": "2029-03-15",
  "driverStatus": "Offline"
}
```

### 9. `PATCH /api/v1/drivers/{id}`

Update a driver's status or license details. **Access:** Driver (own) or Admin. **Success:** 200 · **Errors:** 400, 403, 404

Request: `PATCH /api/v1/drivers/1`

```json
{
  "driverStatus": "OnTrip"
}
```

Response: **200 OK**

```json
{
  "driverId": 1,
  "userId": 2,
  "licenseNumber": "N03-12-345678",
  "licenseExpiry": "2028-05-30",
  "driverStatus": "OnTrip"
}
```

## Vehicles

### 10. `GET /api/v1/vehicles`

Retrieve vehicles, filtered by route, type or status. **Access:** Authenticated. **Success:** 200 · **Errors:** 400, 401

Request: `GET /api/v1/vehicles?routeId=1&status=Active`

Response: **200 OK**

```json
{
  "data": [
    {
      "vehicleId": 1,
      "plateNumber": "NBC 1234",
      "vehicleType": "Jeepney",
      "capacity": 22,
      "vehicleStatus": "Active",
      "driverId": 1,
      "routeId": 1
    },
    {
      "vehicleId": 2,
      "plateNumber": "DAA 5678",
      "vehicleType": "Jeepney",
      "capacity": 20,
      "vehicleStatus": "Active",
      "driverId": 2,
      "routeId": 1
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 2
  }
}
```

### 11. `GET /api/v1/vehicles/{id}`

Retrieve one vehicle with its status. **Access:** Authenticated. **Success:** 200 · **Errors:** 401, 404

Request: `GET /api/v1/vehicles/1`

Response: **200 OK**

```json
{
  "vehicleId": 1,
  "plateNumber": "NBC 1234",
  "vehicleType": "Jeepney",
  "capacity": 22,
  "vehicleStatus": "Active",
  "driverId": 1,
  "routeId": 1
}
```

### 12. `POST /api/v1/vehicles`

Register a new vehicle. **Access:** Admin only. **Success:** 201 · **Errors:** 400, 404, 409

Request: `POST /api/v1/vehicles`

```json
{
  "plateNumber": "TST 4503",
  "vehicleType": "UV Express",
  "capacity": 16,
  "routeId": 2
}
```

Response: **201 Created**

```json
{
  "vehicleId": 5,
  "plateNumber": "TST 4503",
  "vehicleType": "UV Express",
  "capacity": 16,
  "vehicleStatus": "Active",
  "driverId": null,
  "routeId": 2
}
```

### 13. `PUT /api/v1/vehicles/{id}`

Replace all editable details of a vehicle. **Access:** Admin only. **Success:** 200 · **Errors:** 400, 404, 409

Request: `PUT /api/v1/vehicles/5`

```json
{
  "plateNumber": "TST 4503",
  "vehicleType": "UV Express",
  "capacity": 18,
  "vehicleStatus": "Maintenance",
  "driverId": null,
  "routeId": 3
}
```

Response: **200 OK**

```json
{
  "vehicleId": 5,
  "plateNumber": "TST 4503",
  "vehicleType": "UV Express",
  "capacity": 18,
  "vehicleStatus": "Maintenance",
  "driverId": null,
  "routeId": 3
}
```

### 14. `DELETE /api/v1/vehicles/{id}`

Remove a vehicle from the system. **Access:** Admin only. **Success:** 204 · **Errors:** 404, 409

Request: `DELETE /api/v1/vehicles/5`

Response: **204 No Content**

### 15. `POST /api/v1/vehicles/{id}/locations`

Send the current GPS position of a vehicle. **Access:** Driver (assigned vehicle). **Success:** 201 · **Errors:** 400, 403, 404

Request: `POST /api/v1/vehicles/1/locations`

```json
{
  "latitude": 14.3352,
  "longitude": 120.9433,
  "speedKph": 27.5
}
```

Response: **201 Created**

```json
{
  "locationId": 6,
  "vehicleId": 1,
  "latitude": 14.3352,
  "longitude": 120.9433,
  "speedKph": 27.5,
  "recordedAt": "2026-11-27T07:50:35.345Z"
}
```

### 16. `GET /api/v1/vehicles/{id}/locations`

Retrieve the latest GPS positions of a vehicle (live tracking). **Access:** Authenticated. **Success:** 200 · **Errors:** 401, 404

Request: `GET /api/v1/vehicles/1/locations`

Response: **200 OK**

```json
{
  "data": [
    {
      "locationId": 6,
      "vehicleId": 1,
      "latitude": 14.3352,
      "longitude": 120.9433,
      "speedKph": 27.5,
      "recordedAt": "2026-11-27T07:50:35.345Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 1,
    "total": 4
  }
}
```

## Routes

### 17. `GET /api/v1/routes`

Search routes by origin and/or destination. **Access:** Public. **Success:** 200 · **Errors:** 400

Request: `GET /api/v1/routes?origin=Dasmari&destination=Alabang`

Response: **200 OK**

```json
{
  "data": [
    {
      "routeId": 1,
      "routeName": "Dasmariñas - Alabang",
      "origin": "Pala-pala Terminal, Dasmariñas",
      "destination": "Alabang Town Center",
      "distanceKm": 18.5,
      "baseFare": 45,
      "isActive": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1
  }
}
```

### 18. `GET /api/v1/routes/{id}`

Retrieve one route with its fare and distance. **Access:** Public. **Success:** 200 · **Errors:** 404

Request: `GET /api/v1/routes/1`

Response: **200 OK**

```json
{
  "routeId": 1,
  "routeName": "Dasmariñas - Alabang",
  "origin": "Pala-pala Terminal, Dasmariñas",
  "destination": "Alabang Town Center",
  "distanceKm": 18.5,
  "baseFare": 45,
  "isActive": true
}
```

### 19. `POST /api/v1/routes`

Create a new route. **Access:** Admin only. **Success:** 201 · **Errors:** 400, 409

Request: `POST /api/v1/routes`

```json
{
  "routeName": "Dasmariñas - Bacoor 836140",
  "origin": "Pala-pala Terminal, Dasmariñas",
  "destination": "SM Bacoor",
  "distanceKm": 14.8,
  "baseFare": 35
}
```

Response: **201 Created**

```json
{
  "routeId": 4,
  "routeName": "Dasmariñas - Bacoor 836140",
  "origin": "Pala-pala Terminal, Dasmariñas",
  "destination": "SM Bacoor",
  "distanceKm": 14.8,
  "baseFare": 35,
  "isActive": true
}
```

### 20. `PATCH /api/v1/routes/{id}`

Update selected fields of a route (e.g. fare). **Access:** Admin only. **Success:** 200 · **Errors:** 400, 404

Request: `PATCH /api/v1/routes/4`

```json
{
  "baseFare": 38.5
}
```

Response: **200 OK**

```json
{
  "routeId": 4,
  "routeName": "Dasmariñas - Bacoor 836140",
  "origin": "Pala-pala Terminal, Dasmariñas",
  "destination": "SM Bacoor",
  "distanceKm": 14.8,
  "baseFare": 38.5,
  "isActive": true
}
```

### 21. `DELETE /api/v1/routes/{id}`

Delete a route. **Access:** Admin only. **Success:** 204 · **Errors:** 404, 409

Request: `DELETE /api/v1/routes/4`

Response: **204 No Content**

## Stops

### 22. `GET /api/v1/stops`

Retrieve all stops and terminals. **Access:** Public. **Success:** 200 · **Errors:** 400

Request: `GET /api/v1/stops?name=Terminal`

Response: **200 OK**

```json
{
  "data": [
    {
      "stopId": 1,
      "stopName": "Pala-pala Terminal",
      "latitude": 14.3294,
      "longitude": 120.9367,
      "landmark": "Beside the public market"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1
  }
}
```

### 23. `POST /api/v1/stops`

Add a new stop. **Access:** Admin only. **Success:** 201 · **Errors:** 400, 409

Request: `POST /api/v1/stops`

```json
{
  "stopName": "SM Bacoor 836779",
  "latitude": 14.4447,
  "longitude": 120.951,
  "landmark": "Jeepney terminal, Aguinaldo Hwy"
}
```

Response: **201 Created**

```json
{
  "stopId": 7,
  "stopName": "SM Bacoor 836779",
  "latitude": 14.4447,
  "longitude": 120.951,
  "landmark": "Jeepney terminal, Aguinaldo Hwy"
}
```

### 24. `GET /api/v1/routes/{id}/stops`

Retrieve the stops of a route in order. **Access:** Public. **Success:** 200 · **Errors:** 404

Request: `GET /api/v1/routes/1/stops`

Response: **200 OK**

```json
{
  "routeId": 1,
  "stops": [
    {
      "stopOrder": 1,
      "stopId": 1,
      "stopName": "Pala-pala Terminal",
      "latitude": 14.3294,
      "longitude": 120.9367,
      "landmark": "Beside the public market"
    },
    {
      "stopOrder": 2,
      "stopId": 2,
      "stopName": "SM Dasmariñas",
      "latitude": 14.3006,
      "longitude": 120.9563,
      "landmark": "Main entrance, Aguinaldo Hwy"
    },
    {
      "stopOrder": 3,
      "stopId": 5,
      "stopName": "Zapote Junction",
      "latitude": 14.4614,
      "longitude": 120.9649,
      "landmark": "Below the Zapote flyover"
    },
    {
      "stopOrder": 4,
      "stopId": 4,
      "stopName": "Alabang Town Center",
      "latitude": 14.4245,
      "longitude": 121.029,
      "landmark": "Jeepney bay, Madrigal Ave"
    }
  ]
}
```

### 25. `POST /api/v1/routes/{id}/stops`

Add a stop to a route at a given position. **Access:** Admin only. **Success:** 201 · **Errors:** 400, 404, 409

Request: `POST /api/v1/routes/4/stops`

```json
{
  "stopId": 1,
  "stopOrder": 1
}
```

Response: **201 Created**

```json
{
  "routeStopId": 9,
  "routeId": 4,
  "stopId": 1,
  "stopOrder": 1
}
```

## Notifications

### 26. `GET /api/v1/users/{id}/notifications`

Retrieve the notifications of one user. **Access:** Owner or Admin. **Success:** 200 · **Errors:** 400, 403, 404

Request: `GET /api/v1/users/4/notifications`

Response: **200 OK**

```json
{
  "data": [
    {
      "notificationId": 1,
      "userId": 4,
      "title": "Jeepney arriving",
      "message": "NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal.",
      "notificationType": "Arrival",
      "isRead": false,
      "sentAt": "2026-11-27T07:47:13.224Z"
    },
    {
      "notificationId": 2,
      "userId": 4,
      "title": "Heavy traffic",
      "message": "Trips on Dasmariñas - Alabang are delayed by about 15 minutes near Zapote.",
      "notificationType": "Delay",
      "isRead": true,
      "sentAt": "2026-11-27T05:50:13.230Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 2
  }
}
```

### 27. `POST /api/v1/notifications`

Send a notification to a user (also sent by SMS). **Access:** Admin only. **Success:** 201 · **Errors:** 400, 404

Request: `POST /api/v1/notifications`

```json
{
  "userId": 4,
  "title": "Jeepney arriving",
  "message": "NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal.",
  "notificationType": "Arrival"
}
```

Response: **201 Created**

```json
{
  "notificationId": 4,
  "userId": 4,
  "title": "Jeepney arriving",
  "message": "NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal.",
  "notificationType": "Arrival",
  "isRead": false,
  "sentAt": "2026-11-27T07:50:37.997Z"
}
```

### 28. `PATCH /api/v1/notifications/{id}`

Mark a notification as read. **Access:** Owner. **Success:** 200 · **Errors:** 403, 404

Request: `PATCH /api/v1/notifications/4`

```json
{
  "isRead": true
}
```

Response: **200 OK**

```json
{
  "notificationId": 4,
  "userId": 4,
  "title": "Jeepney arriving",
  "message": "NBC 1234 (Dasmariñas - Alabang) is about 5 minutes away from Pala-pala Terminal.",
  "notificationType": "Arrival",
  "isRead": true,
  "sentAt": "2026-11-27T07:50:37.997Z"
}
```

## Error examples

### Me WITHOUT token (401)

`GET /api/v1/auth/me`

Response: **401 Unauthorized**

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Missing or invalid access token.",
  "errors": [
    "Send a valid token in the header: Authorization: Bearer <token>."
  ],
  "timestamp": "2026-11-27T07:50:31.258Z"
}
```

### #1 List users as Passenger (403)

`GET /api/v1/users`

Response: **403 Forbidden**

```json
{
  "success": false,
  "statusCode": 403,
  "message": "You are not allowed to access this resource.",
  "errors": [
    "This action is only for: Admin."
  ],
  "timestamp": "2026-11-27T07:50:32.195Z"
}
```

### #15 Other driver sends position (403)

`POST /api/v1/vehicles/1/locations`

```json
{
  "latitude": 14.3,
  "longitude": 120.9,
  "speedKph": 10
}
```

Response: **403 Forbidden**

```json
{
  "success": false,
  "statusCode": 403,
  "message": "You are not assigned to this vehicle.",
  "errors": [
    "Driver 2 cannot send locations for vehicle 1."
  ],
  "timestamp": "2026-11-27T07:50:35.434Z"
}
```

### #3 Register - invalid (400)

`POST /api/v1/users`

```json
{
  "firstName": "",
  "email": "bad",
  "password": "weak",
  "phoneNumber": "0917",
  "role": "Admin"
}
```

Response: **400 Bad Request**

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed.",
  "errors": [
    "property role should not exist",
    "firstName should not be empty",
    "lastName must be shorter than or equal to 50 characters",
    "lastName should not be empty",
    "lastName must be a string",
    "email must be a valid email address.",
    "password must be at least 8 characters with upper-case and lower-case letters, a number and a symbol.",
    "phoneNumber must follow the format +639XXXXXXXXX."
  ],
  "timestamp": "2026-11-27T07:50:31.912Z"
}
```

### #12 Duplicate plate (409)

`POST /api/v1/vehicles`

```json
{
  "plateNumber": "NBC 1234",
  "vehicleType": "Jeepney",
  "capacity": 22
}
```

Response: **409 Conflict**

```json
{
  "success": false,
  "statusCode": 409,
  "message": "Plate number is already registered.",
  "errors": [
    "A vehicle with plate number NBC 1234 already exists."
  ],
  "timestamp": "2026-11-27T07:50:34.629Z"
}
```

### #11 Unknown vehicle (404)

`GET /api/v1/vehicles/50`

Response: **404 Not Found**

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Vehicle not found.",
  "errors": [
    "No vehicle exists with ID 50."
  ],
  "timestamp": "2026-11-27T07:50:34.440Z"
}
```

# School Management API

A Node.js + Express.js + MySQL API to add schools and list schools sorted by proximity to a given location.

## Features
- Add a school: `POST /addSchool`
- List schools by distance: `GET /listSchools?latitude={lat}&longitude={lng}`
- Input validation with `express-validator`
- Haversine distance calculation
- Auto-creates MySQL `schools` table on startup
- Rate limiting, CORS, Helmet security headers

## Requirements
- Node.js >= 18
- MySQL >= 8 (or MariaDB equivalent)

## Quick Start

1. Install dependencies
```bash
npm install
```

2. Configure environment
Create a `.env` file in the project root:
```env
PORT=3000
NODE_ENV=development

# MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=school_management

# Optional: fail startup when DB is unreachable
FAIL_ON_DB_ERROR=false

# Rate limiting (optional)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

3. Create database (if not existing)
```sql
CREATE DATABASE IF NOT EXISTS school_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
The `schools` table will be created automatically on server start.

4. Start the server
```bash
npm run dev
# or
npm start
```

## API

### POST /addSchool
- Content-Type: `application/json`
- Body:
```json
{
  "name": "Springfield High",
  "address": "742 Evergreen Terrace, Springfield",
  "latitude": 40.7128,
  "longitude": -74.006
}
```
- Responses:
  - 201 Created
  - 400 Validation failed
  - 409 Duplicate entry

### GET /listSchools
- Query params:
  - `latitude`: number [-90, 90]
  - `longitude`: number [-180, 180]
- Example: `/listSchools?latitude=40.7128&longitude=-74.0060`
- Responses:
  - 200 OK (sorted by `distance_km` ascending)
  - 400 Validation failed

## SQL Schema (Reference)
```sql
CREATE TABLE IF NOT EXISTS schools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500) NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Postman Collection
A Postman collection file is included at `postman/SchoolManagement.postman_collection.json`.
- Import into Postman
- Set the `baseUrl` variable to your server origin (e.g., `http://localhost:3000`).

## Deployment
- Provision a MySQL database and set environment variables accordingly
- Recommended hosting: Render, Railway, Fly.io, or any VPS
- Ensure ports and firewall allow inbound traffic to your chosen `PORT`

## Notes
- If DB is not reachable at startup and `FAIL_ON_DB_ERROR=false`, the app will start but database calls will fail until DB is available.
- The project logs DB connectivity status on boot. 
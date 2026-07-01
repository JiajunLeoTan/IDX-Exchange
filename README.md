# IDX-Exchange

A Zillow/Redfin-style property search application backed by real MLS data. This repo contains the backend API and database setup for the IDX Exchange SDE Internship project (Weeks 1–3).

## Tech Stack

- **Frontend:** React (Create React App) — Weeks 5+
- **Backend:** Node.js + Express
- **Database:** MySQL 8 (Docker)
- **Testing:** Jest + Supertest

## Project Structure

```
IDX-Exchange/
├── docker-compose.yml       # MySQL 8 container (idx-mysql-local)
├── sql/                     # RETS data files (download from FTP)
├── backend/
│   ├── src/
│   │   ├── index.js         # Express entry point
│   │   ├── db/pool.js       # MySQL connection pool
│   │   ├── routes/          # API route handlers
│   │   ├── services/        # Business logic (query building)
│   │   └── utils/           # Validation helpers
│   ├── tests/               # Jest + Supertest tests
│   └── scripts/             # Database utilities
└── README.md
```

## Week 1: Database Setup

### Prerequisites

- Docker Desktop
- Node.js (LTS)
- Git

### 1. Download SQL files

See [sql/README.md](sql/README.md) for FTP download instructions. Place `rets_property.sql` and `rets_openhouse.sql` in the `sql/` folder.

### 2. Start MySQL

```bash
docker compose up -d
```

This starts a MySQL 8 container named `idx-mysql-local` on port 3306 with database `rets`. SQL files are auto-imported on first start.

### 3. Verify

```bash
docker ps
docker exec -it idx-mysql-local mysql -uroot -pidxlocaldev rets -e "SHOW TABLES;"
docker exec -it idx-mysql-local mysql -uroot -pidxlocaldev rets -e "SELECT COUNT(*) FROM rets_property;"
docker exec -it idx-mysql-local mysql -uroot -pidxlocaldev rets -e "SELECT COUNT(*) FROM rets_openhouse;"
docker exec -it idx-mysql-local mysql -uroot -pidxlocaldev rets -e "DESCRIBE rets_property;"
```

## Week 2: Backend Setup

### 1. Install dependencies

```bash
cd backend
cp .env.example .env
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

Server runs on http://localhost:5000

### 3. Health check

```bash
curl http://localhost:5000/api/health
```

Expected response (MySQL running):

```json
{ "status": "ok", "database": "connected" }
```

Stop the MySQL container and hit the endpoint again — you should get a `500` response without the server crashing.

## Week 3: Properties API

### Endpoint

```
GET /api/properties?city=Portland&minPrice=300000&beds=3&limit=20&offset=0
```

### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `city` | string | Filter by city (case-insensitive) |
| `zipcode` | string | Filter by ZIP code |
| `minPrice` | number | Minimum price (`L_SystemPrice`) |
| `maxPrice` | number | Maximum price (`L_SystemPrice`) |
| `beds` | number | Minimum bedrooms (`L_Keyword2`) |
| `baths` | number | Minimum bathrooms (`LM_Dec_3`) |
| `limit` | integer | Results per page (1–100, default 20) |
| `offset` | integer | Pagination offset (default 0) |

### Response

```json
{
  "total": 87,
  "limit": 20,
  "offset": 0,
  "results": [ /* property rows */ ]
}
```

### Database Column Mapping

| Filter | DB Column |
|--------|-----------|
| city | `L_City` |
| zipcode | `L_Zip` |
| price | `L_SystemPrice` |
| beds | `L_Keyword2` |
| baths | `LM_Dec_3` |

### Apply Indexes

After the database is populated:

```bash
cd backend
npm run db:indexes
```

Verify indexes:

```bash
docker exec -it idx-mysql-local mysql -uroot -pidxlocaldev rets -e "SHOW INDEXES FROM rets_property;"
```

### EXPLAIN: Before and After Indexes

Run this query in the MySQL shell to inspect query performance:

```sql
EXPLAIN SELECT * FROM rets_property
WHERE LOWER(TRIM(L_City)) = 'portland'
  AND L_SystemPrice >= 300000
  AND L_Keyword2 >= 3
LIMIT 20 OFFSET 0;
```

**Key EXPLAIN columns:**

| Column | Meaning |
|--------|---------|
| `type` | Join type — `ALL` is full table scan (slow), `ref`/`range` uses an index |
| `possible_keys` | Indexes MySQL considered |
| `key` | Index actually used — `NULL` means no index |
| `rows` | Estimated rows examined — lower is better |
| `Extra` | Additional info (e.g. `Using where`) |

**Before indexes:** `key` is `NULL`, `type` is `ALL`, `rows` equals full table size.

**After indexes:** `key` shows an index name (e.g. `idx_city_price`), `rows` is significantly lower.

## Testing

```bash
cd backend
npm test
```

Tests cover health check, property pagination, filtering, validation errors, and the minPrice + beds combined filter (debug challenge).

## API Reference

### GET /api/health

Returns server and database connection status.

**Response 200:**
```json
{ "status": "ok", "database": "connected" }
```

**Response 500:**
```json
{ "status": "error", "database": "disconnected", "message": "..." }
```

### GET /api/properties

Returns paginated, filterable property listings.

**Example:**
```bash
curl "http://localhost:5000/api/properties?city=Portland&minPrice=300000&beds=3&limit=10&offset=0"
```

**Response 400 (invalid input):**
```json
{ "error": "minPrice must be a valid positive number" }
```

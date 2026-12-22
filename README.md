# YAATRIZ

## Run
Needs Node 20+ and MongoDB (local or Atlas free tier).
    cp .env.example .env    # change JWT_SECRET and ADMIN_PASSWORD
    npm install
    npm run dev             # site: http://localhost:5173  admin: /admin
Log in with ADMIN_EMAIL to manage. Add a trip, then press Publish.

## Deploy
On a VPS or Node host: `npm install && npm run build && npm start`. Use HTTPS.
`uploads/` must be on persistent disk, and back it up with the database.

## Schemas
See server/models.js (User, Trip, Booking with payments, Enquiry).

## API (send `Authorization: Bearer <token>`)
| Route | Access |
|---|---|
| POST /api/register, /api/login, /api/enquiries | public |
| GET /api/trips, /api/trips/:id/pdf | public |
| GET, POST /api/bookings; GET /api/bookings/:id/invoice | logged in (own data) |
| GET /api/admin/trips; POST /api/trips; PUT, DELETE /api/trips/:id | admin |
| POST /api/bookings/:id/payments, /api/bookings/:id/cancel | admin |
| GET /api/enquiries; PUT /api/enquiries/:id; GET /api/stats | admin |

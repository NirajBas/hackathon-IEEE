# AI Emergency Response Backend

Node.js + Express backend for a hackathon emergency workflow:

1. Emergency detection/classification
2. Smart ambulance dispatch
3. Hospital notification with real-time dashboard updates

## Tech Stack

- Node.js + Express
- Firebase Firestore (`firebase-admin`)
- OpenAI API (with local fallback classifier)
- Plain HTML dashboard using Firebase JS SDK realtime listeners

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

3. Fill Firebase Admin values and (optionally) `OPENAI_API_KEY`.

4. Start server:

```bash
npm run dev
```

Server runs on `http://localhost:5000`.

## Seed Firestore

```bash
npm run seed
```

This writes:
- 3 hospitals
- 4 ambulances
- 1 sample user (`user_001`)

## API Endpoints

### Auth

- `POST /auth/register`
  - Body:
```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "phone": "+910000000002"
}
```
  - Response:
```json
{
  "message": "User registered",
  "user": {
    "id": "user_xxx",
    "name": "Alex",
    "email": "alex@example.com",
    "phone": "+910000000002",
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

- `POST /auth/login`
  - Body:
```json
{ "email": "alex@example.com" }
```
  - Response:
```json
{
  "message": "Login successful",
  "token": "mock-jwt-xxx",
  "expiresIn": "1h"
}
```

### Emergency

- `POST /emergency/create`
  - Body:
```json
{
  "userId": "user_001",
  "trigger": "road accident, person unconscious",
  "bloodGroup": "O+"
}
```
  - Response:
```json
{
  "emergencyId": "em_xxx",
  "severity": "high",
  "type": "trauma",
  "ambulance": { "id": "amb_001", "type": "govt" },
  "hospital": { "name": "City Trauma Center", "eta": "8 mins" },
  "status": "dispatched"
}
```

- `GET /emergency/:id`
  - Response:
```json
{
  "emergency": {
    "id": "em_xxx",
    "userId": "user_001",
    "trigger": "road accident, person unconscious",
    "severity": "high",
    "emergencyType": "trauma",
    "status": "dispatched"
  }
}
```

### Dispatch

- `POST /dispatch/assign`
  - Body:
```json
{ "emergencyId": "em_xxx" }
```

### Hospitals

- `GET /hospitals`
- `GET /hospitals/:id`

### Ambulances

- `GET /ambulances`
- `PATCH /ambulances/:id/status`
  - Body:
```json
{ "available": false }
```

## Demo Flow (`/emergency/create`)

When you post:

```json
{
  "userId": "user_001",
  "trigger": "road accident, person unconscious"
}
```

The backend:

1. Classifies with OpenAI (`high`, `trauma`) or fallback mock.
2. Finds first available ambulance, preferring `govt`.
3. Chooses best hospital by specialty + bed availability.
4. Saves emergency and assignment details to Firestore.
5. Writes notification doc in `notifications` collection.
6. Returns dispatch response and dashboard receives update instantly.

## Hospital Dashboard (Second Device)

File: `dashboard/hospital-dashboard.html`

1. Open file in browser.
2. Paste your Firebase Web config in the `firebaseConfig` object.
3. Ensure `projectId` matches the same Firebase project used by backend.
4. Keep page open; new `notifications` docs appear in realtime via `onSnapshot`.

Dashboard features:
- Dark UI with `INCOMING EMERGENCY` banner
- Severity color coding (`high` red, `medium` orange, `low` green)
- Flashing red border for high severity alerts
- Web Audio API alert tone on new notifications

## Notes

- All operations use async/await.
- Firestore writes are awaited.
- If `OPENAI_API_KEY` is missing, backend falls back to deterministic mock classification.

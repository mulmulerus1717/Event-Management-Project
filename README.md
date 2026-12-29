# Event Management Portal

Express + MySQL API with a React client. (The full README is completed in Phase 6.)

## Requirements

- Node.js 20.19 or newer
- MySQL 8, either through Docker or installed locally

## Setup

### Option A: with Docker

```bash
docker compose up -d --wait
npm run setup
npm run dev
```

### Option B: with your own MySQL 8

```bash
cp server/.env.example server/.env
```

Edit the `DB_*` values in `server/.env`, then:

```bash
npm run setup
npm run dev
```

### Which database values go in `server/.env`?

| Value | Docker | Local MySQL |
|---|---|---|
| `DB_PORT` | **3307** (the default) | normally **3306** |
| `DB_USER` | `root` | your MySQL user |
| `DB_PASSWORD` | `portal_root` | your MySQL password |

`npm run setup` creates `server/.env` when it is missing and creates the database when it is
missing. **It resets this app's tables** (`users`, `categories`, `events`, `event_media`) every
time. Other tables are not touched.

- Client: http://localhost:5273
- API: http://localhost:4000/api

## Demo logins

| Username | Password | Role | Time zone |
|---|---|---|---|
| admin | Admin@123 | admin | UTC |
| asha | User@123 | user | Asia/Kolkata |
| john | User@123 | user | America/New_York |

## Assumptions and limits

- The login rate limiter keeps its counts in memory, so they reset when the server restarts.
- The Safari login flow is tested with a simulated Safari User-Agent, not on a real Safari.
- `sequelize` 6 depends on an old `uuid`, so `npm audit` shows 2 moderate warnings. Do not run
  `npm audit fix --force`: it would downgrade Sequelize to version 3.

## Checking the single login by hand

With `npm run dev` running, open a second terminal and run `npm run check:login`. It logs in as
"Safari", connects a socket, logs in again as "Chrome" and prints the message Safari receives.
Then it repeats this the other way round.

`npm test` needs MySQL running, because the login flow is tested against the real database with a
temporary user that is removed afterwards.

## Notes on categories

- Names are compared by MySQL's default collation, which ignores upper/lower case and accents
  ("Café" and "cafe" count as the same name).
- Duplicates are checked in the service, just before the insert. Two admins adding the same name at
  the very same moment could therefore both succeed.

## Notes on events

- **Uploads** are held in memory until every check has passed (at most 5 photos of 5 MB per request),
  so a rejected request never leaves a file on disk. If saving to the database fails, the written
  files are removed again.
- **Photos are public** to anyone who knows their random URL, because `<img>` tags cannot send a
  token. This includes photos of temporarily deleted events.
- **Scheduled events** are hidden from `GET /events`, also for their owner. Admins can see them.
- **Local times that happen twice** (when clocks go back) use the first occurrence.

## Notes on the client

- The browser sends its own time zone with every request, so events are shown in the zone of the
  computer being used, not the zone saved with the account.
- The published list is read when the page opens. An event whose time has just come appears on the
  next page load or navigation, not while the page stays open.
- All tabs of one browser share one login.
- On Node 20, `npm install` may print `EBADENGINE` warnings for helper packages of ESLint. Lint,
  tests and build were run on Node 20.20 and work.

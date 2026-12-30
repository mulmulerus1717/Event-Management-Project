# Event Management Portal

Users publish events with photos at a chosen local time. Admins manage events and categories.
Each account can be logged in from only one browser at a time.

**Stack:** Node.js, Express, Sequelize, MySQL 8, React (Vite), Socket.IO.

## Quick start

You need **Node.js 20.19 or newer** and **MySQL 8** (or Docker, which runs MySQL for you).

### Option A: with Docker

```bash
docker compose up -d --wait
npm run setup
npm run dev
```

### Option B: with your own MySQL 8

```bash
node server/scripts/createEnv.js
```

This creates `server/.env` with a random `JWT_SECRET`. Edit its `DB_*` values (see the table), then:

```bash
npm run setup
npm run dev
```

Open **http://localhost:5273**. The API runs at http://localhost:4000/api.

The client uses 5273 because Vite's default port, 5173, is often taken by another Vite app. To change it,
edit both `port` in `client/vite.config.js` and `CLIENT_ORIGIN` in `server/.env`.

| Value in `server/.env` | Docker (default) | Local MySQL |
|---|---|---|
| `DB_PORT` | **3307** | normally **3306** |
| `DB_USER` | `root` | your MySQL user |
| `DB_PASSWORD` | `portal_root` | your MySQL password |
| `DB_NAME` | `event_portal` | any name; setup creates it |

> `npm run setup` installs packages, creates `server/.env` and the database if they are missing, and
> **resets this app's tables** (`users`, `categories`, `events`, `event_media`) to the demo data.

To use another database name with Docker, run `node server/scripts/createEnv.js` and edit `DB_NAME`
before `npm run setup`.

### Demo logins

| Username | Password | Role | Time zone |
|---|---|---|---|
| `admin` | `Admin@123` | admin | UTC |
| `asha` | `User@123` | user | Asia/Kolkata |
| `john` | `User@123` | user | America/New_York |

The demo data has 34 events: 30 published, 3 unpublished (more than a year ahead) and 1 temporarily
deleted. `server/scripts/sampleImage.js` draws the sample photos, so they need no licence.

### Import the dump instead of seeding

`database/dump.sql` has the tables and the same demo data. Import it into an **empty** database.
These commands replace `npm run setup`:

```bash
npm install
node server/scripts/createEnv.js
```

If you already ran `npm run setup`, `event_portal` exists and is not empty. Then use a new name, for
example `event_portal_dump`, in the commands below and as `DB_NAME` in `server/.env`.

With Docker (MySQL must be running: `docker compose up -d --wait`):

```bash
docker compose exec mysql mysql -uroot -pportal_root -e "CREATE DATABASE event_portal"
docker compose cp database/dump.sql mysql:/tmp/dump.sql
docker compose exec mysql mysql -uroot -pportal_root event_portal -e "source /tmp/dump.sql"
```

With your own MySQL (also edit `server/.env` as in option B):

```bash
mysql -u root -p -e "CREATE DATABASE event_portal"
mysql -u root -p event_portal -e "source database/dump.sql"
```

Then start the app with `npm run dev`.

### Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the tests (MySQL must be running; temporary rows are removed again) |
| `npm run lint` | Runs ESLint |
| `npm run check:login` | Demonstrates the single login in the terminal (the app must be running) |
| `npm run zip` | Builds the submission zip from the last Git commit |

## Screenshots

| | |
|---|---|
| Published events ![Published events](docs/screenshots/events.png) | Event details ![Event details](docs/screenshots/event-details.png) |
| Create event ![Create event](docs/screenshots/create-event.png) | Admin categories ![Admin categories](docs/screenshots/admin-categories.png) |
| Logged out by another browser ![Session replaced](docs/screenshots/session-replaced.png) | Admin events ![Admin events](docs/screenshots/admin-events.png) |
| Admin delete ![Admin delete](docs/screenshots/admin-delete.png) | Phone width ![Phone width](docs/screenshots/mobile-events.png) |

## API

All paths start with `/api`. Every route except login needs `Authorization: Bearer <token>`.

| Method and path | Who | Purpose |
|---|---|---|
| `POST /auth/login` | everyone | Log in with `username` and `password` |
| `POST /auth/logout` | logged in | End the current session |
| `GET /auth/me` | logged in | Current user |
| `GET /events?page=&limit=` | logged in | Published events, newest publish time first |
| `GET /events?after=&limit=` | logged in | The same list, but only the events after a given one |
| `POST /events` | logged in | Create an event (multipart, 1 to 5 `photos`) |
| `DELETE /events/:id` | owner or admin | Temporary delete |
| `GET /categories` | logged in | Nested category tree |
| `GET /admin/events?status=&page=&limit=` | admin | `all`, `published`, `unpublished` or `deleted` |
| `DELETE /admin/events/:id?mode=` | admin | `temporary` or `permanent` (required) |
| `POST /admin/categories` | admin | Add a category: `name`, optional `parentId` |

Success: `{ success: true, data, meta? }`. Error: `{ success: false, code, message, errors? }`, where
`errors` holds one message per field.

**`after`** is `<publishAtUtc>_<id>` of the last event you received, e.g. `2026-01-15T05:00:00.000Z_12`,
and `meta.total` then counts only the events still to come. It exists because page numbers shift when
someone deletes or publishes an event while you scroll, which would skip or repeat events.

**Postman:** import `postman/collection.json` and run it from top to bottom. Login saves the tokens.
For uploads, set Postman's working directory to this folder, or choose a photo yourself.

## Folder guide

```
server/src/
  config/       environment values, database connection, readable connection errors
  models/       Sequelize tables and their relations
  modules/      auth, categories, events: routes -> controller -> service -> repository
  middlewares/  login check, role check, validation, upload, rate limit, errors
  sockets/      tells a browser that its session was replaced
  utils/        small helpers (time, image type, browser name, AppError)
  container.js  creates and connects all classes
server/scripts/ setup, seed and the single-login demo
server/test/    tests (node:test)
client/src/     api, context (login state), hooks, components, pages, utils
database/       dump.sql        postman/  API collection
```

## Time zones

- The database stores **UTC only**. The user enters a local time and a zone; the server converts them.
- An event is published when `publishAt <= now`. The query checks this each time, so there is no cron
  job and no stored status (`events.repository.js`).
- Times are displayed in the zone from the `X-Timezone` header (the client sends the browser's zone),
  else the user's saved zone, else UTC.
- A local time skipped by daylight saving is rejected. A time that happens twice uses the first one.

**See another time zone in Chrome:** press `F12`, open the DevTools menu (three dots) >
**More tools** > **Sensors** > **Location**, choose for example *San Francisco*, then refresh the page
with DevTools open. The same event now shows that city's local time.

## Single login

1. Login creates a random `sessionId`, saves it in `users.currentSessionId` and puts it in the JWT.
2. Every request and socket connection compares the token's `sessionId` with the database.
3. A new login first saves the new id, then the auth service emits "session replaced".
4. The socket layer hears this, sends `session:replaced` with the browser name to the old session's
   room and disconnects it. The old browser clears its token and shows the message on the login page.
5. If the old browser missed the message, its next request gets `401 SESSION_REPLACED` and shows the
   same message without the browser name.

## SOLID and patterns

Paths are inside `server/src/`.

| Principle or pattern | Where |
|---|---|
| Single responsibility | `events.controller.js` (HTTP), `events.service.js` (rules), `events.repository.js` (queries) |
| Open/closed | `modules/events/deleteStrategies.js`: a new kind of delete is a new class; the service does not change |
| Liskov substitution | `TemporaryDelete` and `PermanentDelete` can replace each other: same `execute(event)` |
| Interface segregation | `middlewares/authenticate.js` and `sockets/sessionSocket.js` use only `verifySession` of the auth service |
| Dependency inversion | Services get repositories through the constructor; `test/authService.test.js` passes a fake one |
| Dependency Injection | `container.js` is the only place that creates these classes |
| Repository | `*.repository.js` in every module |
| Service Layer | `*.service.js` in every module |
| Strategy | `modules/events/deleteStrategies.js` |
| Observer | `auth.service.js` emits, `sockets/sessionSocket.js` listens |

## Assumptions

- Scheduled events are hidden from everyone except admins, including their owner.
- Admins can also create events and see the published list.
- An old token gets `SESSION_ENDED` when nobody is logged in any more, and `SESSION_REPLACED` when
  someone else is.
- All tabs of one browser share one login.
- Category names ignore upper/lower case and accents ("Café" equals "cafe").
- Categories cannot be edited or deleted, because the assignment does not ask for it.

## Tested on

| Environment | What was run |
|---|---|
| Windows 11, MySQL 8.4 in Docker | Setup, dump import, `lint`, `test`, `check:login`, the app in Chrome and Edge, the Postman collection (with Newman) |
| Linux (Debian 12), Node 20.20, MySQL 8.4 | `npm run setup`, `lint`, `test`, `check:login`, `npm run dev` and the client build; no browser |

Not tested: macOS, Firefox, real Safari, a physical phone, a screen reader, the Postman app, the Sensors steps,
and a MySQL installed directly on Windows.

## Known limits

- The login limiter counts in memory: a restart resets it, and several servers would not share it.
- Safari was only simulated with its User-Agent, not tested in the real browser.
- Photo URLs are random but public, because `<img>` cannot send a token. This includes photos of
  temporarily deleted events.
- Uploads are held in memory until validated (at most 25 MB per request).
- An open event list does not refresh by itself. An event published while you scroll appears if you have
  not passed its place yet, otherwise on the next refresh.
- Two admins adding the same category name at the very same moment could both succeed.
- `npm audit` shows 2 moderate warnings from `uuid`, used by Sequelize 6. Do not run
  `npm audit fix --force`: it would downgrade Sequelize to version 3.
- On Node 20, `npm install` may print `EBADENGINE` warnings for helper packages of ESLint.

## Manual checklist

- [ ] Log in as `asha`: event cards show a photo, category, short text and local time with zone.
- [ ] Scroll down: more events load by themselves until "You're all caught up" (30 events).
- [ ] Click a card: a dialog shows the full text and all photos. `Esc` closes it.
- [ ] Make the window narrow: the menu moves behind a "Menu" button.
- [ ] Refresh: still logged in. Open `/admin/events`: sent back to the event list.
- [ ] Log in as `asha` in a second browser: the first one goes to login at once and names the browser.
- [ ] Log in again in the first browser: now the second one is logged out.
- [ ] Enter a wrong password 6 times: the last answer says "Too many failed login attempts".
- [ ] Create an event without photos: the error is beside Photos and your values stay.
- [ ] Create an event with a past time: it is in the list immediately.
- [ ] Create one 2 minutes ahead: "Event scheduled..."; after 2 minutes, refresh the list to see it.
- [ ] Choose zone `America/New_York` and 8 March 2026, 02:30: "This time does not exist".
- [ ] Delete your own event. Events of others have no Delete button.
- [ ] Log in as `admin`: check the four counts, switch status tabs, change page, refresh, press Back.
- [ ] Delete an event as Temporary: find it under status "deleted". Delete it again as Permanent.
- [ ] Collapse and expand a category. Add a root category and a child. Add `sports` as a root:
      "already exists".

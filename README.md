# Sijil

A multi-user personal life management app called Sijil, built with React, Express, MongoDB, and Mongoose. Modules cover finance, savings goals, gold assets, health tracking, habit history, daily notes, account access, and personal JSON backups.

## Run locally

Requirements: Node.js 20+ and a MongoDB database.

1. Copy `.env.example` to `.env` and set `MONGODB_URI`.
2. Copy `client/.env.example` to `client/.env` if you want Google sign-in; set its Google web client ID.
3. Install packages with `npm install`, `npm --prefix server install`, and `npm --prefix client install`.
4. Run `npm run dev`, then open `http://localhost:5174`.

Email registration and password recovery need a verified sender and a Resend API key. Set `RESEND_API_KEY` and `MAIL_FROM` in the server environment. Google sign-in needs `GOOGLE_CLIENT_ID` on the server and the same value as `VITE_GOOGLE_CLIENT_ID` for the client. Google OAuth's authorized origin must match `CLIENT_ORIGIN`.

Gold asset prices and daily history come from [Gramaty's Egypt gold-price API](https://github.com/gramatyapp/egypt-gold-price-api), which requires no API key. The server caches live quotes for one minute, as requested by the provider. Prices are EGP per gram; asset values use the shop's sell price (what the shop pays you) and exclude making charges. When recording a purchase, the daily historical buy price is suggested, but you can enter the actual price per gram you paid. The purchase date and time are saved; the API has daily, not hourly, history, so the time is recorded for reference and does not change the suggested quote. Gain since purchase compares your recorded price with today's sell price. The interactive portfolio chart applies current holdings to historic prices, and daily movement compares with the previous close. These are estimated, unrealized price changes. Attribution is shown in the Assets and Finance views; the data is licensed under CC BY 4.0.

When email delivery is not configured outside production, signup, verification resend, and password recovery show their one-time action link in the app. When both `RESEND_API_KEY` and `MAIL_FROM` are set, these flows send through Resend in every environment and do not return the token link to the browser.

New verified accounts get their own `Transportation` and `Daily Food` categories. To seed the five blank prayer habits for one account, set `PRAYER_OWNER_EMAIL` to that account's email before verification or first Google sign-in. The seed creates no completion history.

Camp challenges are shared across accounts. Only verified accounts listed in the server's comma-separated `CAMP_ADMIN_EMAILS` setting can publish, edit, pause, or resume challenges. Members can join an active camp, check in once a day, and share success notes with other members of that camp.

## Security and ownership

The backend resolves the owner from a database-backed, HTTP-only session cookie. It does not accept an owner ID from the browser. Mutating authenticated requests also need the CSRF token cookie/header pair. Google ID tokens are checked against Google's signing keys, configured audience, issuer, expiry, and verified-email claim. Google accounts are not linked to an existing email account automatically.

Transactions, categories, savings goals, gold holdings, health profiles and logs, habits, habit entries, and daily notes are queried with the authenticated user's ID. Health progress photos are private to the account and are not included in JSON backups. Habit deletion archives the habit and leaves its history intact. An unrecorded habit day has no database entry.

For production, use HTTPS (`NODE_ENV=production` enables secure cookies), a strong session/database setup, a restrictive `CLIENT_ORIGIN`, and automated MongoDB backups. JSON personal backups are available in the app. Backups and Google sign-in are independent.

## Existing personal finance data

The original app used a string `PERSONAL_USER_ID`; the multi-user schema uses MongoDB user IDs. Existing records are left in the database and are not assigned to the first person who registers. To preserve and assign the old personal records, verify the intended account, stop the server, then run the one-time migration with `LEGACY_OWNER_ID` set to the old configured value and `TARGET_USER_EMAIL` set to that verified account's email:

```powershell
$env:LEGACY_OWNER_ID = 'local-personal-user'
$env:TARGET_USER_EMAIL = 'you@example.com'
npm --prefix server run migrate:legacy-owner
```

The script updates only transaction/category records whose owner is exactly the configured legacy string. It reports counts and does not overwrite records already owned by a user.

## Main API groups

- `/api/auth`: registration, verification, login, Google login, password recovery, logout, and current account.
- `/api/transactions`, `/api/categories`, `/api/finance`: finance history, categories, summaries, analytics, and savings goals.
- `/api/assets/gold`, `/api/assets/gold/performance`, `/api/assets/gold/purchase-price`, `/api/health`: owned gold holdings, Egyptian gold quotes/history, historical purchase quotes, and health logs; quotes are fetched server-side.
- `/api/habits`, `/api/notes`: owned habit records, explicit daily statuses, and private notes.
- `/api/camps`: shared challenges, membership, daily check-ins, and member-only success posts. Challenge management is restricted to `CAMP_ADMIN_EMAILS`.
- `/api/backup/export`, `/api/backup/import`: validated combined JSON backup.

## Loop habit history

On the Habits page, choose the extracted Loop export folder. Sijil reads only positions 001–005 (the five prayers) and 011 (Deutsch Lernen), maps them to the `Prayers` and `Learning` folders, and ignores other export folders. The preview reports imported, existing, conflicting, skipped, and invalid records before the user confirms. `YES_MANUAL` maps to completed, `NO` to missed, and `SKIP` maps to skipped. Unassigned days have no entry. Existing records are not overwritten; unrelated active habits are archived with their history preserved when the reviewed import is confirmed.

Only the account whose email matches `PRAYER_OWNER_EMAIL` can see or use the Loop import. The API checks the same owner before both preview and commit requests.

## Render and MongoDB Atlas deployment

Deploy the repository root as a single Render web service using the Node runtime. The service builds the React client and then Express serves `client/dist` and `/api` from the same origin.

**Build command**

```sh
npm ci && npm --prefix server ci && npm --prefix client ci && npm run build
```

**Start command**

```sh
npm start
```

Set these environment variables in Render:

| Variable | Required | Value |
| --- | --- | --- |
| `NODE_ENV` | Yes | `production` |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string, including the database name |
| `CLIENT_ORIGIN` | Yes | Exact public service origin, such as `https://your-service.onrender.com` |
| `VITE_API_URL` | Yes at build time | `/api` |
| `RESEND_API_KEY` | For email verification and password recovery | Resend API key |
| `MAIL_FROM` | For email verification and password recovery | Sender address verified with Resend |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth web client ID; also set the same value as `VITE_GOOGLE_CLIENT_ID` |
| `VITE_GOOGLE_CLIENT_ID` | For Google sign-in | Same Google OAuth web client ID, available during the client build |
| `PRAYER_OWNER_EMAIL` | Optional | Account email allowed to use Loop import and receive seeded prayer habits |
| `CAMP_ADMIN_EMAILS` | Optional | Comma-separated verified account emails allowed to manage Camps challenges |
| `PORT` | No | Render supplies this automatically |

Add the Render service origin to the Google OAuth client's authorized JavaScript origins. Configure MongoDB Atlas network access to accept connections from the deployed service. The app privacy policy is available at `/privacy`.

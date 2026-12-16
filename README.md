<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/0b707baf-1698-474d-851c-035f041db39d

## Run Locally

**Prerequisites:** Node.js 22.18 or newer (the LTS from nodejs.org is fine). Python 3 and g++/gcc are only needed for the Python/C/C++ runner in the IT workbench.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to your Gemini API key (get one at https://aistudio.google.com/apikey). The server reads `.env`.
3. Run the app: `npm run dev`, then open http://localhost:3000

Production mode (what a host runs): `npm run build`, then start with `NODE_ENV=production` and `npm start`.
On Windows PowerShell: `$env:NODE_ENV="production"; npm start`.

## Deploy to Render

New → Web Service → connect the GitHub repo, then:

- Runtime: Node · Build Command: `npm install && npm run build` · Start Command: `npm start`
- Environment: `NODE_ENV=production`, `GEMINI_API_KEY=<your key>` (Render sets `PORT` itself)

Accounts are stored as JSON files in `DATA_DIR` (default `./data`). Render's free plan and Cloud Run both wipe local files on redeploy or restart, so accounts there are not permanent: attach a persistent disk and point `DATA_DIR` at it, or move the account store to a database.

## What's new: languages, accounts, progress & settings

### Languages (English · Tiếng Việt · 中文)
- Switch language from the globe button in the header. The whole UI, the sample problems,
  the formula reference and the graph/compiler presets are translated.
- The AI tutor replies in the chosen language (or a fixed one, set in *Settings → Learning preferences*).
- Translations live in `src/i18n/en.ts`, `vi.ts`, `zh.ts` (TypeScript enforces that every key exists in all three)
  and `src/i18n/content.ts` for curated content.

### Accounts
- **Log in / Sign up** buttons open a two-panel dialog (`src/components/AuthModal.tsx`).
- Sign-up asks for full name, nickname, username (checked live for availability), optional email and password
  (with a strength meter). A one-time **recovery code** is shown afterwards; *Forgot password?* uses it to reset.
- Passwords and recovery codes are hashed with scrypt; login tokens are random and stored only as SHA-256 hashes.
  Repeated failed logins are rate-limited. Changing/resetting a password signs out other devices.
- Guest work is kept in the browser; when a guest signs up, their sessions are imported into the new account.
- Signed-in users get their study history and progress synced to the server.
- Optional Google sign-in: set `GOOGLE_CLIENT_ID`.
- Server code: `server/accountStore.ts` (storage, hashing) and `server/accountRoutes.ts` (REST API).
  Data is stored as JSON in `DATA_DIR` (default `./data`). **Use a persistent disk in production**
  — on hosts with an ephemeral filesystem, accounts are lost when the container restarts.

### Progress page (Khan Academy style)
- Energy points, levels, day streak, daily goal ring, activity heatmap, minutes-per-day chart.
- Course mastery per subject with skill levels (Mastered / Proficient / Familiar / Attempted / Not started).
- Activity log table, 12 badges, and "Up next" practice recommendations.
- Logic: `src/utils/progress.ts` (unit-tested in `progress.test.ts`).

### Settings (LeetCode style)
- *Basic info* with inline-editable rows (avatar, name, nickname, gender, birthday, location, bio, school, grade,
  goal, links), *Account* (username, email, password, recovery code, log out everywhere, delete account),
  *Learning preferences* (languages, defaults, daily goal) and *Data & privacy* (export JSON, import guest data, clear history).

### Tests
```
npx tsx --test src/utils/*.test.ts server/*.test.ts
```
If `npm install` ever reports a peer-dependency conflict, update the conflicting package instead of forcing it; `npm install --legacy-peer-deps` is a last resort
(this conflict exists in the original dependency list).

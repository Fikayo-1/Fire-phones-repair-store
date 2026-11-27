# Fire Phones — app architecture and local setup

## What the app contains

Fire Phones is a small repair-shop operations app. The public page introduces the repair studio; the employee workspace supports sign-in, repair notes, and team accounts.

```text
Browser (React, port 3000 in development)
  ├─ React Router: public page, sign-in, and protected workspace
  ├─ Redux Toolkit Query: /auth, /users, and /notes requests
  └─ CRA development proxy: forwards those requests to localhost:3500
                                      │
                                      ▼
Express API (port 3500)
  ├─ /auth   login, refresh, logout
  ├─ /users  team accounts (JWT required; manager/admin for changes)
  └─ /notes  repair notes (JWT required; employee notes are owner-scoped)
                                      │
                                      ▼
MongoDB (the URI in the server-only .env file)
  ├─ User: username, bcrypt password hash, roles, active flag
  └─ Note: repair title/text, employee reference, status, timestamps
```

The browser never connects to MongoDB. `src/app/api/apiSlice.js` uses relative URLs, and the `proxy` setting in `package.json` sends them from the React development server to Express. The API reads `DATABASE_URI` in `config/dbConn.js`. In production, Express serves the React build after `npm run build`.

## Connect a MongoDB database you own

Choose one of these two options. Both keep the React app and API on your computer; the difference is where MongoDB runs.

### Option A: MongoDB on this computer

1. Install MongoDB Community Server **8.x** for Windows from the [official download page](https://www.mongodb.com/try/download/community). Follow MongoDB’s [Windows installation guide](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/). This project uses Mongoose 8, whose compatibility table lists MongoDB Server 8.x; MongoDB Compass is optional and gives you a visual database browser.
2. Start the MongoDB Windows service created by the installer. The server should listen on port `27017`.
3. If the project does not have a `.env` file yet, copy `.env.example` to `.env`. In your private `.env`, set:

   ```env
   DATABASE_URI=mongodb://127.0.0.1:27017/firephones
   ```

   Mongoose connects through `mongoose.connect(DATABASE_URI)`. The `127.0.0.1` address targets the local machine directly.
### Option B: your own MongoDB Atlas project

1. Sign in to **your** MongoDB Atlas account and create a project and MongoDB 8.x cluster. Mongoose’s [version compatibility table](https://mongoosejs.com/docs/8.x/docs/compatibility.html) lists the server versions supported by the Mongoose version in this project.
2. Create a **database user** with access to the `firephones` database. Atlas account sign-in and database-user credentials are separate things.
3. Add your computer’s current public IP to the Atlas project’s IP access list. Avoid allowing access from every IP for a normal development setup.
4. In the Atlas cluster’s **Connect** flow, choose the driver connection string. Put that URI in `.env` as `DATABASE_URI`, replacing the placeholders with your own database user, password, and cluster address. Use `/firephones` as the database name.
5. If the username or password contains characters such as `$ : / ? # [ ] @`, percent-encode those characters in the URI. MongoDB documents the [connection-string rules](https://www.mongodb.com/docs/manual/reference/connection-string-options/).
6. Keep this URI in `.env` only. Do not put it in React files, commit it, or paste it into a public issue. `.gitignore` excludes `.env`; `.env.example` contains placeholders only.

Atlas requires an allowed network address and a database user for driver access; see MongoDB’s [Atlas driver connection guide](https://www.mongodb.com/docs/atlas/driver-connection/). This project does not need a separate MongoDB endpoint in the frontend. The API is the only part that uses the connection string.

For either database option, use your own `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`. Run the command below twice and paste each output into a different secret line in `.env`:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Do not reuse the old project’s token secrets.

## Create the first employee login

`POST /auth` is the **sign-in** endpoint; it does not create accounts. User creation uses `POST /users`, which is restricted to a signed-in Manager or Admin. To prevent an open endpoint from granting somebody Admin access, this project bootstraps the first Admin once from the terminal:

1. Set `DATABASE_URI` to the database you intend to use. The bootstrap command writes to exactly that database, so double-check the URI before running it.
2. Temporarily add these three values to your ignored `.env` file. Use a 3–20 letter username and a password of at least 12 characters (maximum 72 UTF-8 bytes, the bcrypt input limit). The ownership line is a deliberate confirmation before the script can connect:

   ```env
   FIREPHONES_ADMIN_USERNAME=YourAdminName
   FIREPHONES_ADMIN_PASSWORD="your-long-private-password"
   FIREPHONES_BOOTSTRAP_CONFIRM=I_OWN_THIS_DATABASE
   ```

3. From the project root, run:

   ```powershell
   npm run create-admin
   ```

4. After it reports success, remove all three temporary `FIREPHONES_*` lines from `.env`. The account remains in MongoDB; the script hashes its password and refuses to run unless you explicitly confirm database ownership or if the selected database already contains any user.
5. Start the app and sign in at `http://localhost:3000/login`. The Admin can then add employee accounts from **Team members**.

If the selected database already has a user, sign in with an existing Manager/Admin to create the next account. Do not make `/users` public to work around a missing login.

## Run the app

From the project root, after choosing and configuring your database:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000` for the frontend. The local Express API runs on port 3500; opening `http://localhost:3500` in development returns a small JSON status message, while API routes are available under `/auth`, `/users`, and `/notes`. Express starts listening only after Mongoose connects successfully. Stop both development processes with Ctrl+C.

For a production-style local run, build first and set `NODE_ENV=production` before `npm start`; configure the production cookie settings and a database URI you own. The development server uses an HTTP-friendly refresh cookie, while production marks it Secure.

## What changed for the portfolio version

- Replaced the placeholder repair-shop copy and `techNotes` branding with **Fire Phones**.
- Reworked the public page, sign-in page, workspace home, navigation, tables, and forms with a responsive type/color/layout system. The phone artwork is CSS, so no logo or image asset is required.
- Connected the frontend to the local API through the CRA proxy and added the missing `/auth` route earlier in the local setup.
- Added JWT checks to user and note APIs, Manager/Admin checks for team changes, and employee ownership checks for repair notes.
- Made refresh cookies work in local HTTP development while keeping Secure cookies in production.
- Added `npm run create-admin` for the first account and kept MongoDB access exclusively on the backend.

## Troubleshooting

- **API never says “Connected to MongoDB”:** confirm the MongoDB service is running for Option A, or check the Atlas IP access list, database user, password encoding, and URI for Option B.
- **`ECONNREFUSED 127.0.0.1:27017`:** the local MongoDB service is not listening at that address/port.
- **Authentication failed:** check the MongoDB database username/password in `DATABASE_URI`; these are not the Atlas website login.
- **The page opens but API requests fail:** keep both `npm run dev` processes running and confirm the frontend is on port 3000 and API on port 3500.
- **Sign-in says Unauthorized:** create the initial Admin in the database selected by `DATABASE_URI`, then sign in with that account.

## References

- [MongoDB Community Server download](https://www.mongodb.com/try/download/community)
- [MongoDB Community Server on Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/)
- [Mongoose 8 and MongoDB Server compatibility](https://mongoosejs.com/docs/8.x/docs/compatibility.html)
- [Atlas driver connections](https://www.mongodb.com/docs/atlas/driver-connection/)
- [MongoDB connection-string options](https://www.mongodb.com/docs/manual/reference/connection-string-options/)
- [Mongoose connections](https://mongoosejs.com/docs/connections.html)

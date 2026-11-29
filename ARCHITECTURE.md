# Fire Phones architecture and local setup

Fire Phones is a full-stack phone-repair studio demo. Customers can request and track a repair, review an estimate, and leave feedback. Team members manage the repair queue. Managers maintain services, appointments, inventory, reviews, invoices, team accounts, and public business details.

## Local architecture

```text
Customer / team browser
  React 18 + React Router + Redux Toolkit Query (localhost:3000)
                 │ same-origin / proxy requests
                 ▼
  Create React App development proxy → Express API (localhost:3500)
                                          │ Mongoose
                                          ▼
                                      MongoDB
```

`src/app/api/apiSlice.js` uses relative API paths. The CRA `proxy` setting in `package.json` forwards them to Express. In development the browser talks to its own origin, so Express CORS is enabled only for production cross-origin clients. Express reads the MongoDB URI from the server-only `.env` file and does not expose it to React.

## Main data models

- **Repair** stores customer contact details, device, issue, requested and confirmed appointment, status, assigned technician, quote decision, private tracking-code hash, and a customer-visible update timeline.
- **Service** stores the public service catalogue, estimate range, and typical turnaround.
- **Part** tracks stock, compatible device, cost, and reorder threshold.
- **Invoice** is created when a customer accepts a quote. It records line items and payment status; this demo does not process real card payments.
- **Review** stores feedback for a completed repair. A manager approves it before it appears publicly.
- **Notification** stores staff in-app updates.
- **BusinessProfile** stores public contact, service area, and opening-hour details.
- **User** stores staff login, hashed password, role, and active status. Existing **Note** records remain available for technician handoffs.

## Customer and staff flows

1. A customer chooses a service, describes the device issue, and optionally requests an available appointment slot.
2. The API creates a repair ticket and returns a high-entropy tracking code. Only its SHA-256 hash is stored; the code is shown once to the customer.
3. A team member reviews the job. A manager may assign a technician, confirm an appointment, and send a quote.
4. The customer uses the private tracking page to approve or decline. Approval creates an invoice and moves the repair into work; the staff board records status changes.
5. Staff mark payment as recorded in the demo invoice screen. When the repair is complete, the customer can submit one review using the tracking code. A manager approves or hides it.

The tracking page returns only repair information and public timeline updates. It never returns the customer’s email or phone number. Employees see only repairs assigned to their account; Managers and Admins can view and manage all repairs. Manager/Admin access is required for catalogue, inventory changes, invoice records, review moderation, business settings, and team management.

## API map

| Route | Access | Purpose |
| --- | --- | --- |
| `GET /public/business`, `GET /public/services`, `GET /public/reviews` | Public | Public site content |
| `GET /public/availability?date=YYYY-MM-DD` | Public | Appointment slots (currently 09:00–17:00, Monday–Saturday, up to three requests per hour) |
| `POST /public/repairs` | Public, rate-limited | Create a repair request |
| `GET /public/repairs/:trackingCode` | Tracking-code holder | View repair status, quote, and public timeline |
| `POST /public/repairs/:trackingCode/quote` | Tracking-code holder | Approve or decline a pending quote |
| `POST /public/reviews` | Completed-repair tracking-code holder, rate-limited | Submit feedback for moderation |
| `/repairs` | Signed-in team | List scoped repairs and update assigned work |
| `/dashboard` | Signed-in team | Repair, appointment, inventory, and revenue summary |
| `/services`, `/inventory`, `/reviews`, `/invoices`, `/settings/business` | Manager/Admin | Operations and business management |
| `/notifications` | Signed-in team | Read staff in-app updates |
| `/auth`, `/users`, `/notes` | Signed-in flow / role checks | Authentication, team accounts, and handoff notes |

## Run locally

### Choose your MongoDB connection

- **MongoDB on your computer:** install MongoDB Community Server, start its Windows service, and use `mongodb://127.0.0.1:27017/firephones` as `DATABASE_URI`.
- **Your own MongoDB Atlas cluster:** create a cluster in your Atlas project, add a database user and your computer’s IP to the access list, then copy the driver URI and replace its placeholders. Add `/firephones` before any query options, for example `mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/firephones`. Atlas sign-in and database-user credentials are separate. Keep the real URI in `.env` only.

1. Install the project dependencies once with `npm install`.
2. Configure `.env` with your own MongoDB URI and two different random JWT secrets. Keep `.env` private; it is ignored by Git. `.env.example` documents the variable names. `PORT` belongs to React (`3000`); `API_PORT` belongs to Express (`3500`).
3. For a database with no users, temporarily add `FIREPHONES_ADMIN_USERNAME`, `FIREPHONES_ADMIN_PASSWORD`, and `FIREPHONES_BOOTSTRAP_CONFIRM=I_OWN_THIS_DATABASE` to `.env`. Use a 3–20 letter username and a password of at least 12 characters. Run `npm run create-admin`, then remove those three temporary values. The script hashes the password and refuses to create an Admin if the database already has users. For a database that already has a Manager or Admin, sign in and create additional accounts under **Team**.
4. Run `npm run seed-demo` to add clearly marked sample services, parts, repairs, invoices, reviews, notes, notifications, a demo business profile, and a read-only `PortfolioDemo` account. It adds missing sample records without overwriting normal records. The demo login password and sample tracking codes print in the terminal. Run `npm run clear-demo` to remove only records tagged `isDemo: true` plus that Demo-role account.
5. Run both local servers with `npm run dev`. Open `http://localhost:3000`; `http://localhost:3500` returns a JSON API status message. Stop both with Ctrl+C.

### Optional customer notifications

Repair tracking and staff in-app notifications work without any provider credentials. To send real customer email updates, configure `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, and `APP_BASE_URL`. To send SMS updates, configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER`. These integrations are opt-in and require accounts and credentials owned by the project operator. Do not put provider secrets in React code or commit them.

## Notes for a real client deployment

- Configure actual business contact details, service hours, prices, and appointment capacity in **Business** and **Services**. The appointment picker currently uses a fixed Monday–Saturday 09:00–17:00 schedule and three requests per hour.
- Add a real payment provider before accepting online payment. The invoice screen currently records payment status for demo purposes only.
- Set `APP_BASE_URL` to the deployed public site when enabling customer email or SMS.
- Configure a production MongoDB URI, strong JWT secrets, HTTPS, CORS allow-list, cookie settings, backups, and deployment environment before going live.
# Portfolio demo access

`npm run seed-demo` creates or refreshes the `PortfolioDemo` account with a randomly generated password. The account has only the `Demo` role; each seed run rotates the password and prints the new value once to the terminal. The database stores a bcrypt hash, not the password. If the password is lost, run the seed command again and use the newly printed password.

Demo role API reads are filtered to records tagged `isDemo: true`, and write routes reject the Demo role. The dashboard exposes the sample repairs, service catalogue, stock, reviews, invoices, and notifications as read-only pages. Demo records use clearly marked identifiers and are removable with `npm run clear-demo`, which also removes the seeded demo account. These commands need a reachable MongoDB connection in `DATABASE_URI`; they were not run as part of this code change.


## Carlcare-informed customer self-service

The public site takes inspiration from customer journeys visible on [Carlcare Nigeria](https://www.carlcare.com/ng/phone-repair/): online repair reservations, repair-status lookup, warranty guidance, service-centre discovery, spare-parts pricing, and direct support. Fire Phones uses its own layout and branding.

The public **Repair help** section keeps these actions visible: service estimates linked to a preselected repair request, manager-published part estimate prices, a studio directions link, phone/WhatsApp/email shortcuts when configured, warranty guidance, a repair tracker shortcut, and always-visible FAQs. The public parts endpoint returns only active part names, compatible device names, and explicitly published customer estimates; it never returns internal unit costs or inventory quantities. Warranty messaging is guidance only because Fire Phones does not have access to manufacturer warranty records.

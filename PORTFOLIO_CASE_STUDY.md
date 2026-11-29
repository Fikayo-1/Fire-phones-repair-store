# Fire Phones · portfolio case study

## Project brief

Fire Phones is a phone-repair studio concept that needed one joined-up experience for customers and workshop staff. The public site explains services and gives customers a clear way to request help. The internal workspace turns those requests into trackable jobs with estimates, assignments, parts, invoices, and handoffs.

## Product goals

- Make it easy to understand the repair process, request a visit, and check progress.
- Give staff one place to manage the queue, appointments, quotes, and repair history.
- Give managers practical tools for service pricing, stock, customer reviews, invoices, team access, and shop details.
- Keep the customer-facing experience readable and useful on small screens.

## Key journeys

### Customer

1. Explore repair services and estimate ranges.
2. Submit contact, device, and issue details with an optional appointment request.
3. Save a private tracking code and view the live status timeline.
4. Review and approve or decline the quote.
5. Follow the repair through pickup and leave a review after completion.

### Workshop team

1. Review incoming requests and filter by customer, device, status, or appointment date.
2. Assign a technician and progress the repair through diagnosis, approval, parts, repair, pickup, and completion.
3. Send an estimate for customer approval; approval generates an invoice record.
4. Record payment status, monitor low stock, and leave repair notes for the next handoff.
5. Managers maintain public services, business contact details, team roles, and reviewed testimonials.

## Implementation

- **Frontend:** React 18, React Router, Redux Toolkit Query, responsive CSS, Font Awesome.
- **Backend:** Node.js, Express, JWT authentication, role checks, request validation, rate limits on public submissions.
- **Data:** MongoDB with Mongoose models for repairs, services, parts, invoices, reviews, staff notifications, business profile, users, and notes.
- **Customer privacy:** The API stores only a hash of the high-entropy tracking code. Tracking responses omit email and phone. Employee repair access is scoped to assigned jobs.
- **Notifications:** Status history is visible on the tracking page and team updates are stored in-app. Resend email and Twilio SMS delivery are optional environment-configured integrations.
- **Payments:** Invoices and payment status are present for workflow demonstration. The app does not accept or process real payments.

## Data and demo setup

Use a MongoDB database you control. Run `npm run create-admin` once for an empty database, then run `npm run seed-demo` to add demo services, parts, repairs, invoices, reviews, notes, notifications, business details, and the read-only `PortfolioDemo` account. Business records carry `isDemo: true`; `npm run clear-demo` removes those records and the demo account. The seed command does not overwrite normal records or staff accounts.

## Product decisions and future client configuration

- Appointment availability is currently 09:00–17:00 Monday–Saturday with three request slots per hour. A real shop may need different hours, staff calendars, time zones, and capacity rules.
- Service estimates use NGN seed values and are guidance; the final quote is created by staff after diagnosis.
- Real online payments, production email/SMS credentials, legal policies, analytics consent, and deployment settings are intentionally left to the shop operator.
- Before a live launch, replace the sample business details and prices, configure the public URL and HTTPS, review access rules, and choose a payment provider.

## Suggested portfolio walkthrough

1. Show the public landing page and service catalogue.
2. Submit a sample repair request and copy its tracking code.
3. Sign into the staff workspace, assign the ticket, progress it, and send a quote.
4. Open the customer tracking page, approve the quote, and show the generated invoice.
5. Mark the sample invoice as paid, complete the repair, submit a review, and approve it in the manager workspace.
6. Show the responsive layout, role-based access, low-stock alert, and architecture notes.
# Reviewer demo account

For a portfolio walkthrough, run `npm run seed-demo` after configuring and connecting the intended database. The command creates sample records and prints a generated password for the `PortfolioDemo` read-only account. Use those terminal credentials on the team sign-in page. Running `npm run seed-demo` again rotates the password; run `npm run clear-demo` to remove only demo-tagged records and the Demo-role account.


## Self-service customer experience

The home page now presents service-price estimates, optional customer-facing parts estimates, studio directions, configured contact shortcuts, warranty guidance, repair tracking, and FAQs in a visible Repair Help section. Manager inventory records have a separate optional customer estimate; the public API deliberately omits supplier cost and stock counts. This flow is inspired by common features on Carlcare Nigeria’s repair site, with Fire Phones copy, styling, and limits.

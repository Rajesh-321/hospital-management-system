# Meridian — Hospital Management System

A full-stack hospital management system: patient registration, doctor
directory, appointment scheduling, and email/SMS notifications, secured
with JWT authentication.

```
hospital-management-system/
├── backend/     Spring Boot 3 REST API (Java 25, JWT, Spring Security, JPA)
└── frontend/    React 18 + Vite single-page app
```

## Backend — Spring Boot

**Stack:** Spring Boot 3.3, Spring Security + JWT (jjwt), Spring Data JPA,
H2 (dev) / MySQL (prod), Spring Mail, async SMS-provider stub (Twilio-ready).

### Run it

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. An H2 console is available at
`/h2-console` (JDBC URL `jdbc:h2:mem:hmsdb`) for inspecting data during
development.

### Configuration

All settings live in `src/main/resources/application.properties`:

- `jwt.secret` / `jwt.expiration-ms` — **change the secret before deploying**
- `spring.mail.*` — SMTP credentials for outgoing email (Gmail app-password works for testing)
- `twilio.*` and `hms.sms.enabled` — set to `true` and add the Twilio SDK dependency to send real SMS; until then, reminders are logged instead of sent
- `hms.cors.allowed-origins` — origins allowed to call the API (defaults to the Vite dev server)

For production, switch the datasource block to MySQL:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hms
spring.datasource.username=hms_user
spring.datasource.password=your-password
spring.jpa.hibernate.ddl-auto=validate
```

### API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/doctors` | authenticated |
| GET | `/api/doctors/{id}` | authenticated |
| PUT | `/api/doctors/{id}/availability?available=` | ADMIN, DOCTOR |
| GET | `/api/patients` | ADMIN, DOCTOR, RECEPTIONIST |
| GET/PUT | `/api/patients/{id}` | authenticated |
| POST | `/api/appointments` | authenticated |
| GET | `/api/appointments` | ADMIN, RECEPTIONIST |
| GET | `/api/appointments/patient/{id}` | authenticated |
| GET | `/api/appointments/doctor/{id}` | authenticated |
| PUT | `/api/appointments/{id}/cancel` | authenticated |
| PUT | `/api/appointments/{id}/status?status=` | ADMIN, DOCTOR, RECEPTIONIST |

Every request except `/api/auth/**` requires an `Authorization: Bearer <token>`
header, obtained from the login/register response.

Roles: `ADMIN`, `DOCTOR`, `RECEPTIONIST`, `PATIENT`. Registering as `PATIENT`
automatically creates a linked patient profile; doctor profiles (specialization,
department, fee, etc.) are a separate `Doctor` entity an admin should attach
after a `DOCTOR` user registers — wire that up in `DoctorController` as your
workflow needs (e.g. an admin-only "create doctor profile" endpoint).

### Notifications

`EmailService` sends a welcome email on signup and a confirmation/cancellation
email whenever an appointment is booked or cancelled. `SmsService` follows the
same pattern for reminder texts — it's a thin, provider-agnostic wrapper;
plug in Twilio (or any other gateway) by adding its SDK and uncommenting the
client call.

## Frontend — React + Vite

**Stack:** React 18, React Router, Axios, plain CSS design system (no UI
framework) themed as a clinical chart rather than a generic dashboard.

### Run it

```bash
cd frontend
npm install
npm run dev
```

Opens on `http://localhost:3000` and proxies `/api` calls to the backend on
port 8080 (see `vite.config.js`).

### What's included

- JWT auth flow (`AuthContext`) with token persisted to `localStorage` and
  attached to every request via an Axios interceptor; a 401 response logs
  the user out automatically.
- Role-aware navigation and route guards (`ProtectedRoute`) — patients,
  doctors, receptionists, and admins see different sections.
- Pages: sign in / register, dashboard, doctor directory, patient records
  (staff only), and appointment booking + management.

## Running both together

```bash
# terminal 1
cd backend && mvn spring-boot:run

# terminal 2
cd frontend && npm install && npm run dev
```

Then visit `http://localhost:3000`, register an account, and go from there.

## Where to take it next

- Add a dedicated "create doctor profile" flow for admins instead of doctors
  self-registering with no specialization/department set.
- Add refresh tokens (the `jwt.refresh-expiration-ms` property is already
  there, unused) so sessions can outlive the access token.
- Add pagination and search/filtering to the doctor and patient endpoints.
- Wire in a real SMS provider by uncommenting the Twilio block in `SmsService`.
- Add integration tests around `AuthController` and `AppointmentService`.

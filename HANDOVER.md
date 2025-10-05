# Zuri Health HMS - Developer Handover Document

## Project Overview

Zuri Health Hospital Management System (HMS) is a comprehensive backend API for managing hospital operations including patient care, appointments, medical records, billing, laboratory, pharmacy, and chronic care programs.

**Current Status:** Functionally complete, requires security hardening before production  
**Tech Stack:** Node.js, Express, PostgreSQL, Sequelize ORM  
**Deployment:** Render (production), supports EC2  
**Documentation:** Docusaurus at `/docs`, Swagger at `/api-docs`

---

## Critical Information

### 1. Security Issues Requiring Immediate Attention

**CRITICAL - Must Fix Before Production:**
1. **Exposed GCP Credentials** in `.env.example` - Rotate immediately
2. **No Rate Limiting** on authentication endpoints - Vulnerable to brute force
3. **Missing Authorization Checks** - Many routes have commented out `authorize()` calls
4. **No Payment Idempotency** - Duplicate payment requests charge twice
5. **SQL Injection Risk** in triage stats endpoint

**See:** `docs/docs/security/audit-report.md` for complete list

### 2. Environment Variables

**Required:**
```bash
# Database
DATABASE_URL=postgres://user:pass@host:5432/dbname?sslmode=require

# Authentication
JWT_SECRET=<minimum 32 characters>
JWT_EXPIRE=24h

# Email
EMAIL_USERNAME=your_email@gmail.com
EMAIL_PASSWORD=<app-specific password>
EMAIL_FROM="Zuri Health <your_email@gmail.com>"

# URLs
FRONTEND_URL=https://your-frontend.com
BACKEND_URL=https://your-backend.com

# GCP (for receipts)
GCP_PROJECT_ID=your-project-id
GCP_CLIENT_EMAIL=service-account@project.iam.gserviceaccount.com
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
GCP_BUCKET_NAME=your-bucket-name

# Payments
PAYSTACK_SECRET_KEY=sk_test_...

# WhatsApp (optional)
WHATSAPP_API_KEY=...
```

**⚠️ NEVER commit actual credentials to git**

### 3. Database Setup

```bash
# Install dependencies
npm install

# Run migrations (if using Sequelize CLI)
npx sequelize-cli db:migrate

# Seed demo data (development only)
npx sequelize-cli db:seed:all
```

**Important:** Models use `sync({ alter: false })` - migrations must be run manually

### 4. Starting the Application

```bash
# Development
npm run dev

# Production
npm start

# With documentation
npm run dev:with-docs
```

**Default Credentials (Development):**
- Admin: admin@zurihealth.com / Admin@123
- Doctor: doctor@zurihealth.com / Doctor@123

---

## Architecture

### Directory Structure

```
src/
├── config/          # Database, Swagger, GCP config
├── controllers/     # Request handlers (35+ controllers)
├── middleware/      # Auth, error handling, validation
├── models/          # Sequelize models (42+ models)
├── routes/          # API route definitions
│   └── v1/         # Version 1 routes
├── services/       # Business logic (WhatsApp, billing, etc.)
├── utils/          # Helper functions
└── app.js          # Express app setup
```

### Key Models

**Core:**
- `User` - Staff members (doctors, nurses, admin, etc.)
- `Patient` - Patient records with CCP enrollment
- `Department` - Hospital departments

**Clinical:**
- `Triage` - Emergency assessments with priority scoring
- `Appointment` - In-person and video consultations
- `MedicalRecord` - Patient medical history
- `Examination` - Physical examinations
- `ProgressNote` - Clinical notes

**Laboratory:**
- `LabTest` - Lab test orders with batch support
- `LabTestTemplate` - Reusable test templates
- `Laboratory` - Lab facility management

**Pharmacy:**
- `Medication` - Drug inventory (pack/unit tracking)
- `Prescription` - Doctor prescriptions
- `MedicationDispense` - Dispensing records
- `PharmacyBill` - Pharmacy billing

**Billing:**
- `Billing` - Main billing with package support
- Insurance coverage tracking (hardcoded 100K limit)

**CCP (Chronic Care):**
- `CCP` - Monthly followup tracking
- Automated scheduling, compliance tracking

**Queue:**
- `ConsultationQueue` - Patient flow management
- `DepartmentQueue` - Department-specific queues

### Authentication Flow

1. User logs in → Receives temp token
2. OTP sent via WhatsApp (primary) or Email (fallback)
3. User verifies OTP → Receives full JWT token
4. Token includes role & permissions
5. Token expires in 24h (configurable)

**Roles:**
- ADMIN, DOCTOR, NURSE, RECEPTIONIST
- LAB_TECHNICIAN, PHARMACIST, RADIOLOGIST
- PHYSIOTHERAPIST, CARDIOLOGIST, NEUROLOGIST
- PEDIATRICIAN, PSYCHIATRIST, SURGEON
- ANESTHESIOLOGIST, EMERGENCY_PHYSICIAN
- WARD_MANAGER, BILLING_STAFF

### Authorization

**Pattern:**
```javascript
router.post('/endpoint',
  authenticate,  // Verify JWT token
  authorize(['ADMIN', 'DOCTOR']),  // Check role
  controller.method
);
```

**⚠️ Many routes have authorization commented out - must enable before production**

---

## API Endpoints

### Base URL
```
Production: https://zuri-8f5l.onrender.com/api/v1
Development: http://localhost:10000/api/v1
```

### Main Routes

**Authentication:** `/api/v1/auth`
- POST `/staff-login` - Staff login (2FA)
- POST `/verify-staff-login` - Verify OTP
- POST `/register` - Register staff
- POST `/registerPatient` - Register patient
- POST `/register-admin` - Register admin
- POST `/forgot-password` - Request password reset
- GET `/reset-password-form` - Password reset form
- POST `/process-password-reset` - Process reset

**Patients:** `/api/v1/patient`
- GET `/all` - List all patients (paginated)
- GET `/search?searchTerm={term}` - Search patients
- GET `/details/:identifier` - Get patient details
- PATCH `/:id` - Update patient
- PATCH `/:id/ccp-enrollment` - Toggle CCP enrollment
- GET `/ccp/patients` - List CCP patients
- GET `/registrations` - Registration reports

**Triage:** `/api/v1/triage`
- POST `/` - Create triage assessment
- GET `/active` - Active triage cases
- GET `/:id` - Get triage by ID
- PUT `/:id` - Update triage
- POST `/:id/reassess` - Reassess patient
- PATCH `/:id/status` - Update status
- GET `/stats` - Triage statistics
- GET `/reports` - Triage reports
- GET `/waiting-count` - Waiting count

**Billing:** `/api/v1/billing`
- GET `/packages` - Available packages
- GET `/items` - Available items
- POST `/add-items` - Add billing items
- GET `/patient/:patientId/current` - Current bill
- POST `/patient/:patientId/finalize` - Finalize payment
- GET `/receipt/:billingId` - Get receipt
- GET `/history` - Billing history
- GET `/report` - Billing reports

**Queue:** `/api/v1/queue`
- POST `/add` - Add to queue
- GET `/department/:deptId` - Department queue
- PATCH `/:id/status` - Update queue status
- GET `/patient/:patientId` - Patient queue status

**Lab:** `/api/v1/lab-test`
- POST `/` - Create lab test
- GET `/patient/:patientId` - Patient tests
- PATCH `/:id/status` - Update test status
- POST `/:id/results` - Add results
- POST `/batch` - Batch test creation

**Pharmacy:** `/api/v1/pharmacy`
- GET `/medications` - List medications
- POST `/dispense` - Dispense medication
- GET `/inventory` - Inventory status
- POST `/stock-movement` - Record stock movement

**CCP:** `/api/v1/ccp`
- POST `/followup` - Create followup
- GET `/patient/:patientId` - Patient followups
- PATCH `/:id/complete` - Complete followup
- GET `/due` - Due followups
- GET `/overdue` - Overdue followups

**Departments:** `/api/v1/departments`
- GET `/` - List departments
- POST `/` - Create department
- GET `/:id` - Get department
- PATCH `/:id` - Update department

**Appointments:** `/api/v1/appointments`
- POST `/` - Create appointment
- GET `/patient/:patientId` - Patient appointments
- GET `/doctor/:doctorId` - Doctor appointments
- PATCH `/:id/status` - Update status

**Prescriptions:** `/api/v1/prescriptions`
- POST `/` - Create prescription
- GET `/patient/:patientId` - Patient prescriptions
- GET `/:id` - Get prescription

**Medical Records:** `/api/v1/medical-records`
- POST `/` - Create record
- GET `/patient/:patientId` - Patient records
- GET `/:id` - Get record

**Users:** `/api/v1/users`
- GET `/` - List users
- GET `/:id` - Get user
- PATCH `/:id` - Update user
- POST `/signature` - Upload signature

---

## Business Logic

### Patient Registration
1. Validates required fields (surname, otherNames, DOB, sex, phone, etc.)
2. Generates unique patient number (ZH000001 format)
3. Normalizes phone to E.164 format (+254...)
4. Optional email/password for patient portal
5. Tracks payment scheme (CASH/INSURANCE)
6. CCP enrollment with date tracking

**⚠️ Race condition:** Sequential number generation not atomic

### Triage Priority Scoring
```
Score = Vital Signs (max 10) + Consciousness (max 10) + 
        Pain (max 3) + Critical Symptoms (max 9) + Risk Factors (max 4)

Category:
- Score ≥15: RED (Immediate)
- Score ≥10: YELLOW (Urgent)
- Score ≥5: GREEN (Non-urgent)
```

**⚠️ Client can manipulate scores - needs server-side validation**

### Billing Flow
1. Add items to bill (packages or individual items)
2. Calculate total (no discount currently)
3. Track insurance coverage (hardcoded 100K limit)
4. Finalize payment (CASH/MPESA/CARD/INSURANCE)
5. Generate PDF receipt
6. Send via WhatsApp (if phone available)

**⚠️ No idempotency - duplicate requests charge twice**

### Medication Dispensing
1. Check stock availability
2. Deduct from inventory (pack or unit level)
3. Record dispensing
4. Update patient medication history
5. Check for low stock alerts

**⚠️ Stock deduction not atomic - race condition possible**

### CCP Followup
1. Schedule monthly followups
2. Track completion status
3. Record vital signs, compliance
4. Generate action items
5. Schedule next followup

---

## Database

### Connection
```javascript
// src/config/database.js
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: {
    ssl: { require: true, rejectUnauthorized: false }
  },
  logging: process.env.NODE_ENV === 'development' ? console.log : false
});
```

**⚠️ No connection pooling configured - add for production:**
```javascript
pool: {
  max: 20,
  min: 5,
  acquire: 30000,
  idle: 10000
}
```

### Migrations
Located in `src/temp-migrations/` (should be in `migrations/`)

**To run:**
```bash
npx sequelize-cli db:migrate
```

### Seeders
Located in `src/seeders/`

**Demo data:**
- Users (admin, doctors, nurses)
- Departments
- Doctor profiles
- Patient data

### Indexes
Most models have basic indexes, but missing:
- Patient.telephone1
- Billing.paymentStatus + createdAt
- LabTest.status + createdAt
- CCP.nextFollowupDate

---

## External Integrations

### WhatsApp
**Service:** `src/services/whatsapp.service.js`

**Functions:**
- `sendVerificationCode(phone, code)` - Send OTP
- `sendPasswordResetOTP(phone, otp)` - Password reset
- `sendDocumentLink(phone, url)` - Send receipt
- `sendPasswordChangeConfirmation(phone, name)` - Confirmation

**Phone Format:** E.164 (+254...)

### Email
**Service:** Nodemailer

**Templates:** Inline HTML in controllers (should be moved to files)

**Functions:**
- Account verification
- Password reset
- 2FA codes
- Appointment confirmations

### Paystack
**Controller:** `src/controllers/paystack.controller.js`

**Functions:**
- `initializePaystack` - Start payment
- `verifyPaystack` - Verify payment
- `paystackWebhook` - Handle webhook

**⚠️ Webhook has no signature verification**

### Google Cloud Platform
**Config:** `src/config/gcp.js`

**Usage:** Receipt storage (not fully implemented)

**⚠️ Credentials exposed in .env.example**

---

## Testing

### Current State
- No automated tests
- Manual testing only
- No CI/CD pipeline

### Recommended Testing
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

### Test Accounts (Development)
```
Admin:
  Email: admin@zurihealth.com
  Password: Admin@123

Doctor:
  Email: doctor@zurihealth.com
  Password: Doctor@123

Receptionist:
  Email: receptionist@zurihealth.com
  Password: Receptionist@123
```

---

## Deployment

### Render (Current)
1. Connected to GitHub
2. Auto-deploys on push to main
3. Environment variables in dashboard
4. Keep-alive ping every 14 minutes

**Build Command:** `npm install`  
**Start Command:** `npm start`

### EC2 (Alternative)
See `docs/docs/deployment/ec2-deployment.md`

**Steps:**
1. Launch EC2 instance
2. Install Node.js, PostgreSQL
3. Clone repository
4. Set environment variables
5. Run migrations
6. Start with PM2
7. Configure Nginx reverse proxy
8. Set up SSL with Let's Encrypt

---

## Monitoring & Logging

### Current State
- Console.log throughout codebase
- No structured logging
- No error tracking
- No performance monitoring

### Recommendations
1. **Logging:** Winston or Bunyan
2. **Error Tracking:** Sentry
3. **Performance:** New Relic or DataDog
4. **Uptime:** UptimeRobot
5. **Logs:** CloudWatch or Papertrail

---

## Known Issues & Limitations

### Critical
1. No payment idempotency
2. Race conditions in number generation
3. SQL injection in triage stats
4. No rate limiting
5. Authorization checks commented out

### High
1. Hardcoded insurance limit (100K)
2. No transaction wrapping
3. No input validation on many endpoints
4. Weak password policy enforcement
5. No CSRF protection

### Medium
1. N+1 query problems
2. No caching layer
3. Synchronous file operations
4. No background job processing
5. Missing database indexes

### Low
1. Hardcoded billing packages
2. Email templates in code
3. No API versioning strategy
4. Unused dependencies

**See:** `docs/docs/security/audit-report.md` for complete list

---

## Immediate Next Steps

### Week 1
1. ✅ Rotate GCP credentials
2. ✅ Remove credentials from .env.example
3. ✅ Add rate limiting to auth endpoints
4. ✅ Enable all authorization checks
5. ✅ Add JWT secret validation

### Week 2
1. ✅ Implement input validation
2. ✅ Add CSRF protection
3. ✅ Implement payment idempotency
4. ✅ Add database transactions
5. ✅ Fix SQL injection

### Week 3
1. ✅ Add connection pooling
2. ✅ Fix N+1 queries
3. ✅ Add missing indexes
4. ✅ Implement structured logging
5. ✅ Add error tracking

### Week 4
1. ✅ Implement Redis caching
2. ✅ Set up background jobs
3. ✅ Move hardcoded values to DB
4. ✅ Add comprehensive tests
5. ✅ Set up CI/CD

---

## Documentation

### Available Documentation
1. **API Docs:** https://zuri-8f5l.onrender.com/api-docs (Swagger)
2. **Full Docs:** https://zuri-8f5l.onrender.com/docs (Docusaurus)
3. **Security Audit:** `docs/docs/security/audit-report.md`
4. **Deployment:** `docs/docs/deployment/ec2-deployment.md`
5. **This File:** `HANDOVER.md`

### Building Documentation
```bash
# Install docs dependencies
npm run docs:install

# Build docs
npm run docs:build

# Serve docs locally
npm run docs:serve

# Development mode
npm run docs:dev
```

---

## Support & Contacts

### Team
- **Isaac Wambiri** - Backend Developer - [LinkedIn](https://www.linkedin.com/in/isaac-wambiri-8277a3237/)
- **Elizabeth Odhiambo** - Frontend Developer - [LinkedIn](https://www.linkedin.com/in/elizabethodhiambo/)
- **Brian Mugo** - UI/UX Designer - [LinkedIn](https://www.linkedin.com/in/briansmugo/)

### Resources
- **Repository:** [GitHub URL]
- **Production:** https://zuri-8f5l.onrender.com
- **Frontend:** https://hms.zuri.health
- **Support:** support@zurihealth.com

---

## Final Notes

This system is **functionally complete** but requires **significant security hardening** before production use. The most critical issues are:

1. Exposed credentials
2. Missing rate limiting
3. No payment idempotency
4. Commented out authorization
5. SQL injection risks

**Do not deploy to production until these are fixed.**

The codebase is well-structured and follows good patterns, but security was not prioritized during initial development. With the fixes outlined in the security audit, this will be a robust, production-ready hospital management system.

Good luck! 🚀

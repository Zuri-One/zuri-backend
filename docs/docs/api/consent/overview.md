# Consent Management API

Complete documentation for patient consent and medical records access management.

## Base URL
`/api/v1/consent` and `/api/v1/medical-records/consent`

## Endpoints

### 1. Create Consent
**POST** `/`

Creates a new consent record for medical procedures or data sharing.

**Authorization:** Required (DOCTOR, NURSE)

**Request Body:**
```json
{
  "medicalRecordId": "uuid",
  "patientId": "uuid",
  "consentType": "TREATMENT",
  "description": "Consent for cardiac catheterization procedure",
  "consentGivenBy": "PATIENT",
  "consentorDetails": {
    "name": "John Doe",
    "relationship": "SELF",
    "idNumber": "12345678"
  },
  "validUntil": "2024-12-31T23:59:59Z",
  "signature": "base64_encoded_signature"
}
```

**Consent Types:**
- `TREATMENT` - General treatment consent
- `PROCEDURE` - Specific procedure consent
- `DATA_SHARING` - Medical records sharing
- `RESEARCH` - Research participation
- `PHOTOGRAPHY` - Medical photography
- `TEACHING` - Use for teaching purposes
- `RECORDS_ACCESS` - Doctor access to records

**Response (201):**
```json
{
  "success": true,
  "consent": {
    "id": "uuid",
    "consentType": "TREATMENT",
    "status": "ACTIVE",
    "witnessId": "uuid",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

**Issues:**
- ❌ **P1 - No Signature Verification:** Accepts any base64 string
- ❌ **P2 - No Medical Record Validation:** Only checks if record exists
- ⚠️ **P2 - No Expiry Validation:** Doesn't validate validUntil is future date

---

### 2. Get All Consents
**GET** `/`

**Authorization:** Required (DOCTOR, NURSE, PATIENT)

**Query Parameters:**
- `patientId` - Filter by patient
- `status` - ACTIVE, WITHDRAWN, EXPIRED
- `type` - Consent type

**Response (200):**
```json
{
  "success": true,
  "consents": []
}
```

**Issues:**
- ❌ **P1 - No Authorization Filter:** Patients can see all consents
- ⚠️ **P2 - No Pagination:** Returns all matching consents

---

### 3. Withdraw Consent
**POST** `/:id/withdraw`

**Authorization:** Required (DOCTOR, NURSE, PATIENT)

**Request Body:**
```json
{
  "reason": "Patient changed mind"
}
```

**Issues:**
- ⚠️ **P2 - No Notification:** Doesn't notify relevant parties
- ⚠️ **P2 - No Impact Check:** Doesn't check if procedure started

---

### 4. Request Records Access
**POST** `/request-access`

Doctor requests access to patient's medical records.

**Authorization:** Required (DOCTOR)

**Request Body:**
```json
{
  "patientId": "uuid"
}
```

**Issues:**
- ⚠️ **P2 - 24hr Expiry:** Hardcoded expiry time
- ⚠️ **P2 - No Reason Required:** Doctor doesn't provide reason

---

### 5. Get Pending Requests
**GET** `/pending-requests`

**Authorization:** Required (PATIENT)

**Issues:**
- ⚠️ **P2 - Complex Query:** JSONB query may not work correctly

---

### 6. Handle Access Response
**POST** `/:id/response`

**Authorization:** Required (PATIENT)

**Request Body:**
```json
{
  "action": "APPROVE"
}
```

**Issues:**
- ⚠️ **P2 - No Duration:** Approved access has no expiry
- ⚠️ **P2 - No Scope:** Can't limit what records doctor can access

---

## Security Issues Summary

### High (P1)
1. Missing authorization checks
2. No signature verification
3. Privacy violations

### Medium (P2)
1. No input validation
2. Complex JSONB queries
3. No pagination
4. No access scope

### Recommendations
1. Add proper authorization
2. Implement signature verification
3. Add pagination
4. Implement access scope

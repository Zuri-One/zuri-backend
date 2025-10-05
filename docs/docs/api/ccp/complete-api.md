# CCP (Chronic Care Program) API

Complete API documentation for the Chronic Care Program management system.

## Base URL
```
/api/v1/ccp
```

## Authentication
- **External API**: CCP Token Authentication
- **Internal API**: JWT Bearer Token

---

## External API Endpoints

### Get CCP Patients (Paginated)
```http
GET /api/patients
```

**Authentication:** CCP Token

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | integer | No | Page number (default: 1) |
| limit | integer | No | Items per page (default: 10) |
| search | string | No | Search by name, phone, patient number |
| insuranceProvider | string | No | Filter by insurance provider |

**Request Example:**
```http
GET /api/v1/ccp/api/patients?page=1&limit=20&insuranceProvider=NHIF
Authorization: Bearer {ccp_token}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "patients": [
      {
        "id": "uuid",
        "patientNumber": "ZH000001",
        "surname": "Doe",
        "otherNames": "John",
        "telephone1": "+254712345678",
        "isCCPEnrolled": true,
        "ccpEnrollmentDate": "2024-01-15",
        "insuranceProvider": "NHIF"
      }
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 20,
      "pages": 8
    }
  }
}
```

**Issues:**
- ⚠️ No rate limiting on external API
- ⚠️ CCP token validation not documented
- ⚠️ No token expiration handling

---

### Get Specific CCP Patient
```http
GET /api/patients/:id
```

**Authentication:** CCP Token

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | UUID | Yes | Patient ID |

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "patientNumber": "ZH000001",
    "surname": "Doe",
    "otherNames": "John",
    "sex": "MALE",
    "dateOfBirth": "1980-05-15",
    "telephone1": "+254712345678",
    "isCCPEnrolled": true,
    "ccpEnrollmentDate": "2024-01-15",
    "paymentScheme": {
      "type": "INSURANCE",
      "provider": "NHIF"
    }
  }
}
```

**Response 404:**
```json
{
  "success": false,
  "message": "Patient not found"
}
```

---

### Update CCP Patient
```http
PUT /api/patients/:id
```

**Authentication:** CCP Token

**Request Body:**
```json
{
  "telephone1": "+254712345678",
  "telephone2": "+254723456789",
  "residence": "Nairobi",
  "town": "Nairobi"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Patient updated successfully",
  "data": {}
}
```

**Issues:**
- ⚠️ No validation on which fields can be updated
- ⚠️ No audit trail of changes

---

### Get CCP Followups
```http
GET /api/followups
```

**Authentication:** CCP Token

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| patientId | UUID | No | Filter by patient |
| month | integer | No | Filter by month (1-12) |
| year | integer | No | Filter by year |
| status | string | No | SCHEDULED, COMPLETED, CANCELLED |
| isCompleted | boolean | No | Filter by completion status |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "patientId": "uuid",
      "followupMonth": 1,
      "followupYear": 2025,
      "nextFollowupDate": "2025-02-15",
      "isFollowupCompleted": false,
      "status": "SCHEDULED",
      "followupType": "ROUTINE"
    }
  ]
}
```

---

### Update CCP Followup
```http
PUT /api/followups/:id
```

**Authentication:** CCP Token

**Request Body:**
```json
{
  "isFollowupCompleted": true,
  "actualFollowupDate": "2025-01-15",
  "followupFeedback": "Patient stable, medication compliance good",
  "vitalSigns": {
    "bloodPressure": "120/80",
    "weight": 70,
    "bloodSugar": 95
  },
  "medicationCompliance": "GOOD"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Followup updated successfully"
}
```

**Issues:**
- ⚠️ No validation of vital signs ranges
- ⚠️ No automatic next followup scheduling

---

### Create CCP Followup
```http
POST /api/followups
```

**Authentication:** CCP Token

**Request Body:**
```json
{
  "patientId": "uuid",
  "followupMonth": 2,
  "followupYear": 2025,
  "nextFollowupDate": "2025-02-15",
  "followupType": "ROUTINE",
  "followupMode": "IN_PERSON",
  "priority": "NORMAL"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Followup created successfully",
  "data": {
    "id": "uuid"
  }
}
```

**Issues:**
- ⚠️ No check for duplicate followups (same patient, month, year)
- ⚠️ No validation of followup date

---

### Get Insurer Summary
```http
GET /api/summary/insurers
```

**Authentication:** CCP Token

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| startDate | date | No | Start date (YYYY-MM-DD) |
| endDate | date | No | End date (YYYY-MM-DD) |

**Response 200:**
```json
{
  "success": true,
  "data": {
    "NHIF": {
      "totalPatients": 150,
      "completedFollowups": 120,
      "pendingFollowups": 30
    },
    "AAR": {
      "totalPatients": 80,
      "completedFollowups": 65,
      "pendingFollowups": 15
    }
  }
}
```

---

### Get Doctor Summary
```http
GET /api/summary/doctors
```

**Authentication:** CCP Token

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "doctorId": "uuid",
      "doctorName": "Dr. Smith",
      "totalPatients": 50,
      "completedFollowups": 40,
      "pendingFollowups": 10
    }
  ]
}
```

---

### Get Monthly Summary
```http
GET /api/summary/monthly
```

**Authentication:** CCP Token

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| month | integer | Yes | Month (1-12) |
| year | integer | Yes | Year |

**Response 200:**
```json
{
  "success": true,
  "data": {
    "month": 1,
    "year": 2025,
    "totalFollowups": 200,
    "completed": 150,
    "pending": 50,
    "completionRate": 75
  }
}
```

---

## Internal API Endpoints

### Get CCP Patients List
```http
GET /patients
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

**Response 200:**
```json
{
  "success": true,
  "data": []
}
```

---

### Get CCP Patient Profile
```http
GET /patient/:patientId/profile
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

**Response 200:**
```json
{
  "success": true,
  "data": {
    "patient": {},
    "followups": [],
    "vitalTrends": [],
    "medications": [],
    "labHistory": []
  }
}
```

---

### Create CCP Followup (Internal)
```http
POST /patient/:patientId/followups
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

**Request Body:**
```json
{
  "followupMonth": 2,
  "followupYear": 2025,
  "nextFollowupDate": "2025-02-15",
  "followupType": "ROUTINE",
  "notes": "Schedule routine checkup"
}
```

---

### Get Patient Followups
```http
GET /patient/:patientId/followups
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Update Followup (Internal)
```http
PUT /followups/:followupId
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Complete Followup
```http
POST /followups/:followupId/complete
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

**Request Body:**
```json
{
  "followupFeedback": "Patient stable",
  "vitalSigns": {},
  "medicationCompliance": "GOOD",
  "actionItems": [],
  "labTestsOrdered": []
}
```

---

### Get Followup Dashboard
```http
GET /followups/dashboard
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalPatients": 200,
    "dueThisMonth": 50,
    "overdue": 10,
    "completedThisMonth": 40
  }
}
```

---

### Get Overdue Followups
```http
GET /followups/overdue
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Get Patient Vital Trends
```http
GET /patient/:patientId/vital-trends
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Get Patient Follow-up Schedule
```http
GET /patient/:patientId/follow-up
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Get Patient Medical History
```http
GET /patient/:patientId/medical-history
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Get Patient Lab History
```http
GET /patient/:patientId/lab-history
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Get Patient Medications
```http
GET /patient/:patientId/medications
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Get Patient Billing
```http
GET /patient/:patientId/billing
Authorization: Bearer {jwt_token}
```

**Required Roles:** DOCTOR, NURSE, ADMIN, CCP_COORDINATOR

---

### Import CCP Data
```http
POST /import
Authorization: Bearer {jwt_token}
```

**Request Body:** Multipart form data with Excel file

**Issues:**
- ⚠️ No file size validation
- ⚠️ No file type validation
- ⚠️ No transaction wrapping

---

## Data Models

### CCP Followup
```typescript
{
  id: UUID
  patientId: UUID
  nextFollowupDate: Date
  dueFollowupDate: Date
  followupFrequency: '1_MONTH' | '2_MONTHS' | '3_MONTHS' | '6_MONTHS' | '12_MONTHS'
  isFollowupCompleted: Boolean
  followupMonth: Integer (1-12)
  followupYear: Integer
  followupFeedback: Text
  consultationFeedback: Text
  followupType: 'ROUTINE' | 'URGENT' | 'MEDICATION_REVIEW' | 'LAB_FOLLOWUP'
  followupMode: 'IN_PERSON' | 'PHONE_CALL' | 'VIDEO_CALL' | 'SMS' | 'HOME_VISIT'
  vitalSigns: JSONB
  symptomsAssessment: JSONB
  medicationCompliance: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR'
  actionItems: JSONB[]
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
}
```

---

## Known Issues

### Critical
1. No rate limiting on external API
2. CCP token validation not documented
3. No duplicate followup prevention
4. No file validation on import

### High
1. No audit trail for patient updates
2. No automatic next followup scheduling
3. No vital signs validation
4. No transaction wrapping on import

### Medium
1. No pagination on some endpoints
2. No caching for summary endpoints
3. No background job for followup reminders

---

## Recommendations

### Immediate
1. Add rate limiting to external API
2. Document CCP token generation/validation
3. Add duplicate followup check
4. Validate file uploads

### Short Term
1. Implement audit logging
2. Auto-schedule next followups
3. Validate vital signs ranges
4. Add transaction wrapping

### Long Term
1. Implement followup reminder system
2. Add analytics dashboard
3. Integrate with insurance APIs
4. Add mobile app support

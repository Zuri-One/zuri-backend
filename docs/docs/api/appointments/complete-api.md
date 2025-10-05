# Appointments API

Complete API documentation for appointment scheduling and management.

## Base URL
```
/api/v1/appointments
```

## Authentication
All endpoints require JWT Bearer token authentication.

---

## Endpoints

### Create Appointment
```http
POST /
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "doctorId": "uuid",
  "dateTime": "2025-01-20T09:00:00Z",
  "type": "in-person",
  "reason": "Annual checkup",
  "symptoms": ["headache", "fever"],
  "notes": "Patient prefers morning appointments"
}
```

**Validation:**
- doctorId: Required, must be valid UUID
- dateTime: Required, must be future date
- type: Required, must be 'in-person' or 'video'
- reason: Required, min 10 characters

**Response 201:**
```json
{
  "success": true,
  "message": "Appointment created successfully",
  "appointment": {
    "id": "uuid",
    "patientId": "uuid",
    "doctorId": "uuid",
    "dateTime": "2025-01-20T09:00:00Z",
    "type": "in-person",
    "status": "pending",
    "reason": "Annual checkup",
    "symptoms": ["headache", "fever"],
    "duration": 30,
    "paymentStatus": "pending"
  }
}
```

**Response 400:**
```json
{
  "success": false,
  "message": "Time slot not available"
}
```

**Issues:**
- ⚠️ No double-booking prevention
- ⚠️ No payment verification before booking
- ⚠️ No cancellation policy enforcement
- ⚠️ No reminder scheduling

---

### Get All Appointments
```http
GET /
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| type | string | No | 'in-person' or 'video' |
| status | string | No | 'pending', 'confirmed', 'completed', 'cancelled' |
| timeframe | string | No | 'upcoming', 'today', 'past' |
| page | integer | No | Page number (default: 1) |
| limit | integer | No | Items per page (default: 10) |

**Request Example:**
```http
GET /api/v1/appointments?type=video&status=confirmed&timeframe=upcoming
```

**Response 200:**
```json
{
  "success": true,
  "appointments": [
    {
      "id": "uuid",
      "patient": {
        "id": "uuid",
        "name": "John Doe"
      },
      "doctor": {
        "id": "uuid",
        "name": "Dr. Smith",
        "specialization": "Cardiology"
      },
      "dateTime": "2025-01-20T09:00:00Z",
      "type": "video",
      "status": "confirmed",
      "reason": "Follow-up",
      "meetingLink": "https://zoom.us/j/123456789",
      "duration": 30
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

**Issues:**
- ⚠️ No role-based filtering (patients see all appointments)
- ⚠️ No caching

---

### Handle Appointment Request
```http
POST /:id/handle-request/:action
Authorization: Bearer {token}
```

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | UUID | Yes | Appointment ID |
| action | string | Yes | 'accept' or 'reject' |

**Request Body (accept video):**
```json
{
  "platform": "zoom"
}
```

**Request Body (reject):**
```json
{
  "reason": "Not available"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Appointment accepted",
  "data": {
    "appointmentId": "uuid",
    "status": "confirmed",
    "meetingLink": "https://zoom.us/j/123456789",
    "meetingPassword": "123456"
  }
}
```

**Issues:**
- ⚠️ No notification to patient
- ⚠️ Video meeting creation not in transaction
- ⚠️ No calendar sync

---

### Get Appointment by ID
```http
GET /:id
Authorization: Bearer {token}
```

**Response 200:**
```json
{
  "success": true,
  "appointment": {
    "id": "uuid",
    "patient": {},
    "doctor": {},
    "dateTime": "2025-01-20T09:00:00Z",
    "type": "in-person",
    "status": "confirmed",
    "reason": "Annual checkup",
    "symptoms": [],
    "notes": "",
    "diagnosis": null,
    "prescription": null,
    "duration": 30,
    "paymentStatus": "pending",
    "paymentAmount": 2000
  }
}
```

**Response 404:**
```json
{
  "success": false,
  "message": "Appointment not found"
}
```

---

### Update Appointment Status
```http
PATCH /:id/status
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "status": "completed",
  "reason": "Optional cancellation reason"
}
```

**Valid Status Transitions:**
- pending → confirmed
- pending → cancelled
- confirmed → in-progress
- confirmed → cancelled
- in-progress → completed
- in-progress → no-show

**Response 200:**
```json
{
  "success": true,
  "message": "Appointment status updated",
  "appointment": {}
}
```

**Response 400:**
```json
{
  "success": false,
  "message": "Invalid status transition"
}
```

**Issues:**
- ⚠️ No validation of status transitions
- ⚠️ No refund processing for cancellations
- ⚠️ No notification on status change

---

### Reschedule Appointment
```http
PATCH /:id/reschedule
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "newDateTime": "2025-01-22T10:00:00Z"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Appointment rescheduled successfully",
  "appointment": {
    "id": "uuid",
    "dateTime": "2025-01-22T10:00:00Z",
    "status": "confirmed"
  }
}
```

**Response 400:**
```json
{
  "success": false,
  "message": "New time slot not available"
}
```

**Issues:**
- ⚠️ No rescheduling limit
- ⚠️ No rescheduling fee
- ⚠️ No notification to doctor
- ⚠️ No check for minimum notice period

---

### Add Appointment Notes
```http
PATCH /:id/notes
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Request Body:**
```json
{
  "notes": "Patient presented with...",
  "diagnosis": "Hypertension",
  "prescription": {
    "medications": [
      {
        "name": "Amlodipine",
        "dosage": "5mg",
        "frequency": "Once daily",
        "duration": "30 days"
      }
    ]
  }
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Notes added successfully"
}
```

**Response 403:**
```json
{
  "success": false,
  "message": "Only doctors can add notes"
}
```

**Issues:**
- ⚠️ No validation that appointment is completed
- ⚠️ Notes can be overwritten
- ⚠️ No audit trail

---

## Data Models

### Appointment
```typescript
{
  id: UUID
  patientId: UUID
  doctorId: UUID
  dateTime: Date
  type: 'in-person' | 'video'
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'upcoming' | 'no-show'
  reason: String
  symptoms: JSONB[]
  notes: Text
  diagnosis: Text
  prescription: JSONB
  meetingLink: Text
  startUrl: Text
  meetingId: String
  meetingPassword: String
  platform: String
  duration: Integer (default: 30)
  cancelledById: UUID
  cancelReason: Text
  paymentStatus: 'pending' | 'completed' | 'refunded'
  paymentAmount: Decimal(10,2)
  reminder: Boolean
  reminderSentAt: Date
  feedback: JSONB
  rating: Integer (1-5)
}
```

---

## Business Logic

### Appointment Creation
```javascript
1. Validate patient is authenticated
2. Check doctor exists and is active
3. Validate dateTime is in future
4. Check doctor availability for that slot
5. Check for double booking
6. Create appointment with status 'pending'
7. If auto-confirm enabled, set status to 'confirmed'
8. Send notification to doctor
9. Schedule reminder (24h before)
```

### Status Transitions
```
pending → confirmed (doctor accepts)
pending → cancelled (patient/doctor cancels)
confirmed → in-progress (doctor starts consultation)
confirmed → cancelled (patient/doctor cancels)
in-progress → completed (doctor completes)
in-progress → no-show (patient doesn't show up)
```

### Cancellation Policy
- More than 24h before: Full refund
- Less than 24h: 50% refund
- Less than 2h: No refund
- **⚠️ NOT IMPLEMENTED**

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Time slot not available | Slot already booked |
| 400 | Invalid status transition | Invalid status change |
| 400 | Past date not allowed | DateTime in past |
| 403 | Only doctors can add notes | Non-doctor trying to add notes |
| 404 | Appointment not found | Invalid appointment ID |
| 404 | Doctor not found | Invalid doctor ID |

---

## Known Issues

### Critical
1. No double-booking prevention
2. No payment verification before booking
3. No transaction wrapping for video meeting creation

### High
1. No cancellation policy enforcement
2. No refund processing
3. No reminder scheduling
4. No notification system
5. No role-based filtering

### Medium
1. No rescheduling limits
2. No minimum notice period
3. No audit trail for notes
4. No calendar sync
5. No caching

### Low
1. No feedback collection
2. No rating system
3. No appointment history
4. No recurring appointments

---

## Recommendations

### Immediate
1. Implement double-booking check
2. Add payment verification
3. Wrap video meeting in transaction
4. Add role-based filtering

### Short Term
1. Implement cancellation policy
2. Add refund processing
3. Set up reminder system
4. Add notification system
5. Implement audit logging

### Long Term
1. Add calendar sync (Google, Outlook)
2. Implement recurring appointments
3. Add feedback/rating system
4. Integrate with telemedicine platforms
5. Add AI-based scheduling optimization

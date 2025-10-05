# Doctors API

Complete API documentation for doctor management, availability, and scheduling.

## Base URL
```
/api/v1/doctor
```

## Authentication
All endpoints require JWT Bearer token authentication.

---

## Endpoints

### Get Current Availability
```http
GET /availability/current
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Response 200:**
```json
{
  "success": true,
  "data": {
    "weeklySchedule": {
      "monday": [
        {
          "startTime": "09:00",
          "endTime": "17:00",
          "isAvailable": true,
          "slotDuration": 30
        }
      ],
      "tuesday": [],
      "wednesday": [],
      "thursday": [],
      "friday": [],
      "saturday": [],
      "sunday": []
    },
    "exceptions": [
      {
        "date": "2025-01-20",
        "isAvailable": false,
        "reason": "Conference"
      }
    ],
    "defaultSlotDuration": 30,
    "bufferTime": 5,
    "maxDailyAppointments": 20,
    "isAcceptingAppointments": true
  }
}
```

**Response 404:**
```json
{
  "success": false,
  "message": "Availability settings not found"
}
```

**Issues:**
- ⚠️ No validation of time slots overlap
- ⚠️ No timezone handling

---

### Update Availability
```http
PUT /availability/update
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Request Body:**
```json
{
  "weeklySchedule": {
    "monday": [
      {
        "startTime": "09:00",
        "endTime": "17:00",
        "isAvailable": true,
        "slotDuration": 30
      }
    ]
  },
  "exceptions": [
    {
      "date": "2025-01-20",
      "isAvailable": false,
      "reason": "Conference"
    }
  ],
  "defaultSlotDuration": 30,
  "bufferTime": 5,
  "maxDailyAppointments": 20,
  "isAcceptingAppointments": true
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Availability updated successfully",
  "data": {}
}
```

**Issues:**
- ⚠️ No validation of time format
- ⚠️ No check for existing appointments in removed slots
- ⚠️ No notification to patients with affected appointments

---

### Get Available Doctors
```http
GET /available
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| specialization | string | No | Filter by specialization |
| date | date | No | Check availability for specific date |

**Request Example:**
```http
GET /api/v1/doctor/available?specialization=Cardiology&date=2025-01-20
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Dr. John Smith",
      "specialization": "Cardiology",
      "qualifications": ["MBBS", "MD"],
      "experience": 10,
      "consultationFee": 2000,
      "rating": 4.5,
      "totalReviews": 150,
      "isAvailableForVideo": true,
      "availableSlots": [
        "09:00",
        "09:30",
        "10:00"
      ]
    }
  ]
}
```

**Issues:**
- ⚠️ No pagination
- ⚠️ Slot calculation not cached
- ⚠️ No distance/location filtering

---

### Get Department Doctors
```http
GET /departments/:departmentId/doctors
Authorization: Bearer {token}
```

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| departmentId | UUID | Yes | Department ID |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Dr. Jane Doe",
      "specialization": "General Medicine",
      "isActive": true,
      "isAcceptingAppointments": true
    }
  ]
}
```

---

### Get Doctor Statistics
```http
GET /stats
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalAppointments": 500,
    "newAppointments": 5,
    "cancelledAppointments": 10,
    "appointmentsToday": 8,
    "totalPatients": 350,
    "averageRating": 4.5,
    "completionRate": 95
  }
}
```

**Issues:**
- ⚠️ No date range filtering
- ⚠️ Not cached (expensive query)

---

### Get Calendar Data
```http
GET /calendar
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| month | integer | No | Month (1-12, default: current) |
| year | integer | No | Year (default: current) |

**Request Example:**
```http
GET /api/v1/doctor/calendar?month=1&year=2025
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "month": 1,
    "year": 2025,
    "appointments": [
      {
        "id": "uuid",
        "date": "2025-01-15",
        "time": "09:00",
        "patientName": "John Doe",
        "type": "in-person",
        "status": "confirmed"
      }
    ],
    "busyDays": [15, 16, 20, 22],
    "totalAppointments": 45
  }
}
```

**Issues:**
- ⚠️ No caching
- ⚠️ Returns all appointments (no pagination)

---

### Get Doctor Profile
```http
GET /profile
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "specialization": "Cardiology",
    "licenseNumber": "MD12345",
    "qualifications": ["MBBS", "MD", "FACC"],
    "experience": 10,
    "consultationFee": 2000,
    "bio": "Experienced cardiologist...",
    "languagesSpoken": ["English", "Swahili"],
    "rating": 4.5,
    "totalReviews": 150,
    "isAvailableForVideo": true
  }
}
```

---

### Update Doctor Profile
```http
PUT /profile
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Request Body:**
```json
{
  "specialization": "Cardiology",
  "qualifications": ["MBBS", "MD", "FACC"],
  "experience": 11,
  "consultationFee": 2500,
  "bio": "Updated bio...",
  "languagesSpoken": ["English", "Swahili", "French"],
  "isAvailableForVideo": true
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {}
}
```

**Issues:**
- ⚠️ No validation on consultationFee range
- ⚠️ No audit trail
- ⚠️ License number cannot be updated (should it be?)

---

### Get Appointment Requests
```http
GET /appointment-requests
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "patientId": "uuid",
      "patientName": "John Doe",
      "dateTime": "2025-01-20T09:00:00Z",
      "type": "video",
      "reason": "Follow-up consultation",
      "status": "pending",
      "requestedAt": "2025-01-15T10:30:00Z"
    }
  ]
}
```

**Issues:**
- ⚠️ No pagination
- ⚠️ No filtering by date range
- ⚠️ No sorting options

---

### Handle Appointment Request
```http
POST /appointment-requests/:id/:action
Authorization: Bearer {token}
```

**Required Role:** DOCTOR

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | UUID | Yes | Appointment request ID |
| action | string | Yes | 'accept' or 'reject' |

**Request Body (for accept with video):**
```json
{
  "platform": "zoom"
}
```

**Request Body (for reject):**
```json
{
  "reason": "Not available at that time"
}
```

**Response 200:**
```json
{
  "success": true,
  "message": "Appointment request accepted",
  "data": {
    "appointmentId": "uuid",
    "meetingLink": "https://zoom.us/j/123456789"
  }
}
```

**Response 400:**
```json
{
  "success": false,
  "message": "Invalid action. Must be 'accept' or 'reject'"
}
```

**Issues:**
- ⚠️ No notification to patient
- ⚠️ No calendar integration
- ⚠️ Video meeting creation not in transaction

---

### Get Doctor Availability by ID
```http
GET /:id/availability
Authorization: Bearer {token}
```

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | UUID | Yes | Doctor ID |

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| date | date | Yes | Date to check (YYYY-MM-DD) |

**Request Example:**
```http
GET /api/v1/doctor/uuid-here/availability?date=2025-01-20
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "doctorId": "uuid",
    "doctorName": "Dr. John Smith",
    "date": "2025-01-20",
    "isAvailable": true,
    "availableSlots": [
      {
        "time": "09:00",
        "duration": 30,
        "isBooked": false
      },
      {
        "time": "09:30",
        "duration": 30,
        "isBooked": false
      }
    ],
    "bookedSlots": [
      {
        "time": "10:00",
        "duration": 30,
        "patientName": "Confidential"
      }
    ]
  }
}
```

**Issues:**
- ⚠️ Expensive calculation (not cached)
- ⚠️ Shows patient names (privacy issue)
- ⚠️ No timezone conversion

---

## Data Models

### DoctorProfile
```typescript
{
  id: UUID
  userId: UUID
  specialization: String
  licenseNumber: String (unique)
  qualifications: JSONB[]
  experience: Integer
  consultationFee: Decimal(10,2)
  bio: Text
  languagesSpoken: JSONB[]
  rating: Decimal(3,2)
  totalReviews: Integer
  isAvailableForVideo: Boolean
}
```

### DoctorAvailability
```typescript
{
  id: UUID
  userId: UUID
  weeklySchedule: JSONB
  exceptions: JSONB[]
  defaultSlotDuration: Integer (default: 30)
  bufferTime: Integer (default: 5)
  maxDailyAppointments: Integer (default: 20)
  isAcceptingAppointments: Boolean (default: true)
}
```

---

## Business Logic

### Slot Calculation
```javascript
// For each day in weekly schedule:
1. Get time slots from schedule (e.g., 09:00-17:00)
2. Divide into slots based on slotDuration (e.g., 30 min)
3. Add bufferTime between slots (e.g., 5 min)
4. Check exceptions for that date
5. Remove booked slots
6. Return available slots
```

### Appointment Acceptance
```javascript
1. Validate appointment request exists
2. Check doctor availability for that slot
3. If video appointment:
   - Create meeting link (Zoom/Whereby)
   - Store meeting details
4. Update appointment status to 'confirmed'
5. Send notification to patient
6. Add to doctor's calendar
```

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Invalid action | Action not 'accept' or 'reject' |
| 400 | Time slot not available | Slot already booked |
| 400 | Invalid time format | Time not in HH:MM format |
| 404 | Doctor not found | Invalid doctor ID |
| 404 | Availability not found | Doctor hasn't set availability |
| 404 | Appointment request not found | Invalid request ID |

---

## Known Issues

### Critical
1. No timezone handling
2. Patient names exposed in availability check
3. No transaction for video meeting creation

### High
1. No validation of time slot overlaps
2. No notification to patients
3. Expensive slot calculations not cached
4. No check for existing appointments when updating availability

### Medium
1. No pagination on appointment requests
2. No date range filtering on stats
3. No distance/location filtering
4. No calendar integration (Google Calendar, etc.)

### Low
1. No consultation fee validation
2. No audit trail for profile updates
3. License number cannot be updated

---

## Recommendations

### Immediate
1. Add timezone support
2. Hide patient names in availability
3. Wrap video meeting creation in transaction
4. Validate time slot overlaps

### Short Term
1. Implement notification system
2. Cache slot calculations (Redis)
3. Add pagination to all list endpoints
4. Check existing appointments before availability update

### Long Term
1. Integrate with Google Calendar
2. Add location-based doctor search
3. Implement smart scheduling (AI-based)
4. Add video consultation history
5. Implement doctor rating system
6. Add consultation notes templates

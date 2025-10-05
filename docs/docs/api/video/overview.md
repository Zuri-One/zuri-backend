# Video Consultation API

Video conferencing integration for telemedicine consultations.

## Base URL
`/api/v1/video` and `/api/v1/meetings`

## Endpoints

### 1. Create Video Room
**POST** `/video/create-room`

Creates a Whereby video consultation room.

**Authorization:** Required

**Request Body:**
```json
{
  "endDate": "2024-01-15T11:00:00Z",
  "appointmentId": "uuid"
}
```

**Response (200):**
```json
{
  "roomUrl": "https://whereby.com/consultation-uuid",
  "hostRoomUrl": "https://whereby.com/consultation-uuid?roomKey=...",
  "meetingId": "uuid"
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Any authenticated user can create rooms
- ❌ **P2 - No Appointment Validation:** Doesn't verify appointment exists
- ❌ **P2 - No Participant Validation:** Doesn't verify user is part of appointment
- ⚠️ **P2 - Hardcoded isLocked:** Room always locked
- ⚠️ **P2 - No Error Handling:** Generic error message
- ⚠️ **P3 - No Room Tracking:** Doesn't save room to database

---

### 2. Get Video Meetings
**GET** `/meetings`

Retrieves video meetings for the authenticated user.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "meetings": [
    {
      "id": "uuid",
      "appointmentId": "uuid",
      "roomUrl": "https://whereby.com/...",
      "startTime": "2024-01-15T10:00:00Z",
      "endTime": "2024-01-15T11:00:00Z"
    }
  ]
}
```

**Issues:**
- ⚠️ **P2 - No Filtering:** Can't filter by date, status
- ⚠️ **P2 - No Pagination:** Returns all meetings
- ⚠️ **P3 - No Sorting:** Not sorted by date

---

### 3. Get Meeting by ID
**GET** `/meetings/:id`

Retrieves specific video meeting details.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "meeting": {
    "id": "uuid",
    "roomUrl": "https://whereby.com/...",
    "hostRoomUrl": "https://whereby.com/...?roomKey=..."
  }
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Any user can view any meeting
- ⚠️ **P2 - Exposes Host URL:** Returns host URL to non-hosts
- ⚠️ **P3 - No Participant List:** Doesn't show who's in meeting

---

## Security Issues Summary

### Critical (P0)
None

### High (P1)
1. **Missing Authorization:** No checks on who can create/view rooms
2. **No Participant Validation:** Anyone can create room for any appointment
3. **Privacy Violation:** Any user can view any meeting

### Medium (P2)
1. **No Appointment Validation:** Doesn't verify appointment exists
2. **No Error Handling:** Generic error messages
3. **No Room Tracking:** Rooms not saved to database
4. **Exposes Host URLs:** Non-hosts can see host URLs
5. **No Pagination:** All meetings returned

### Low (P3)
1. **No Room Tracking:** Can't track room usage
2. **No Participant Management:** Can't see who's in meeting
3. **Hardcoded Settings:** Room settings not configurable

---

## Recommendations

### Immediate (Week 1)
1. ✅ Add authorization checks (only appointment participants)
2. ✅ Validate appointment exists and user is participant
3. ✅ Don't expose host URLs to non-hosts
4. ✅ Save room details to database

### Short-term (Week 2-3)
1. ✅ Implement pagination and filtering
2. ✅ Add proper error handling
3. ✅ Add participant management
4. ✅ Add room settings configuration

### Long-term (Month 2)
1. ✅ Add recording functionality
2. ✅ Add meeting analytics
3. ✅ Add waiting room feature
4. ✅ Implement multiple video providers (Zoom, Google Meet)

---

## Business Logic

### Whereby Integration
- Creates temporary video rooms
- Rooms locked by default
- Host URL has special permissions
- Rooms expire after endDate

### Video Consultation Workflow
1. Appointment scheduled with video type
2. System creates video room
3. Patient receives room URL
4. Doctor receives host URL
5. Both join at appointment time
6. Meeting ends automatically at endDate

### Room Naming Pattern
`/consultation-{appointmentId}`

### Security Considerations
- Rooms should be locked
- Only appointment participants should have access
- Host URL should only go to doctor
- Rooms should expire after appointment
- No recording without consent

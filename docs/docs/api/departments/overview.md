# Departments API

Complete documentation for department management endpoints.

## Base URL
`/api/v1/departments`

## Endpoints

### 1. Create Department
**POST** `/`

Creates a new hospital department.

**Authorization:** Required (ADMIN)

**Request Body:**
```json
{
  "name": "Cardiology",
  "code": "CARD",
  "type": "CLINICAL",
  "description": "Heart and cardiovascular care",
  "location": "Building A, Floor 3",
  "operatingHours": {
    "monday": { "open": "08:00", "close": "17:00" },
    "tuesday": { "open": "08:00", "close": "17:00" }
  },
  "capacity": 50,
  "headOfDepartmentId": "uuid",
  "contactExtension": "3001",
  "emergencyContact": "+254712345678",
  "resources": ["ECG Machine", "Ultrasound"]
}
```

**Response (201):**
```json
{
  "success": true,
  "department": {
    "id": "uuid",
    "name": "Cardiology",
    "code": "CARD",
    "isActive": true
  }
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Authorization commented out
- ❌ **P2 - No Input Validation:** Missing validation middleware
- ❌ **P3 - No Duplicate Check:** Only checks code, not name

---

### 2. Get All Departments
**GET** `/`

Retrieves all departments with head of department details.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "departments": [
    {
      "id": "uuid",
      "name": "Cardiology",
      "code": "CARD",
      "type": "CLINICAL",
      "headOfDepartment": {
        "id": "uuid",
        "fullName": "Dr. John Doe",
        "email": "john@hospital.com"
      }
    }
  ]
}
```

**Issues:**
- ⚠️ **P2 - No Pagination:** Returns all departments
- ⚠️ **P3 - N+1 Query:** Includes association without optimization

---

### 3. Get Department by ID
**GET** `/:id`

Retrieves specific department with staff details.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "department": {
    "id": "uuid",
    "name": "Cardiology",
    "staff": [
      {
        "id": "uuid",
        "name": "Dr. Jane Smith",
        "role": "DOCTOR"
      }
    ]
  }
}
```

**Issues:**
- ⚠️ **P2 - No Pagination:** Staff list not paginated
- ⚠️ **P3 - Performance:** Loads all active staff

---

### 4. Update Department
**PUT** `/:id`

Updates department information.

**Authorization:** Required (ADMIN)

**Request Body:**
```json
{
  "name": "Updated Cardiology",
  "capacity": 60,
  "headOfDepartmentId": "new-uuid"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Department updated successfully",
  "department": {}
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Authorization commented out
- ❌ **P2 - No Validation:** Accepts any fields
- ⚠️ **P2 - Logic Issue:** Updates user's department when head changes

---

### 5. Toggle Department Status
**PATCH** `/:id/status`

Activates or deactivates a department.

**Authorization:** Required (ADMIN)

**Request Body:**
```json
{
  "isActive": false
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Department deactivated successfully",
  "department": {}
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Authorization commented out
- ❌ **P1 - No Impact Check:** Doesn't check if staff/patients affected
- ⚠️ **P2 - No Cascade:** Doesn't update related records

---

### 6. Get Department Statistics
**GET** `/:id/stats`

Retrieves department statistics.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "stats": {
    "totalStaff": 15,
    "staffDistribution": {
      "DOCTOR": 5,
      "NURSE": 10
    },
    "operatingHours": {},
    "capacity": 50,
    "resourceCount": 3
  }
}
```

**Issues:**
- ⚠️ **P2 - Limited Stats:** Missing patient count, queue length
- ⚠️ **P3 - No Caching:** Recalculates every time

---

### 7. Assign Staff to Department
**POST** `/:departmentId/staff`

Assigns multiple staff members to a department.

**Authorization:** Required (ADMIN)

**Request Body:**
```json
{
  "staffIds": ["uuid1", "uuid2", "uuid3"]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Staff assigned successfully"
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Authorization commented out
- ❌ **P2 - No Validation:** Doesn't verify staff exist
- ⚠️ **P2 - No Notification:** Staff not notified of assignment

---

### 8. Get Doctors by Department
**GET** `/:departmentId/doctors`

Retrieves all doctors in a specific department.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "doctors": [
    {
      "id": "uuid",
      "fullName": "Dr. John Doe",
      "specialization": "Cardiologist",
      "isAvailable": true,
      "schedule": {}
    }
  ]
}
```

**Issues:**
- ⚠️ **P2 - Missing Model:** References DoctorAvailability not imported
- ⚠️ **P3 - No Pagination:** Returns all doctors

---

### 9. Update Department Resources
**PATCH** `/:id/resources`

Updates department resources/equipment.

**Authorization:** Required (ADMIN)

**Request Body:**
```json
{
  "resources": ["ECG Machine", "Ultrasound", "X-Ray"]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Department resources updated successfully",
  "department": {}
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Authorization commented out
- ❌ **P2 - No Validation:** Doesn't validate resource format
- ⚠️ **P3 - No Audit:** No tracking of resource changes

---

## Security Issues Summary

### Critical (P0)
None

### High (P1)
1. **Missing Authorization:** Most endpoints have authorization commented out
2. **No Impact Validation:** Deactivating department doesn't check dependencies
3. **No Staff Verification:** Staff assignment doesn't verify users exist

### Medium (P2)
1. **No Input Validation:** Missing validation middleware on all endpoints
2. **No Pagination:** All list endpoints return full datasets
3. **N+1 Queries:** Multiple association loads without optimization
4. **No Notifications:** Staff not notified of assignments/changes

### Low (P3)
1. **No Caching:** Statistics recalculated on every request
2. **No Audit Trail:** Resource changes not tracked
3. **Limited Statistics:** Missing important metrics

---

## Recommendations

### Immediate (Week 1)
1. ✅ Enable all authorization checks
2. ✅ Add input validation middleware
3. ✅ Add staff existence verification
4. ✅ Add department deactivation impact check

### Short-term (Week 2-3)
1. ✅ Implement pagination on all list endpoints
2. ✅ Optimize queries with proper includes
3. ✅ Add notification system for staff assignments
4. ✅ Implement resource validation

### Long-term (Month 2)
1. ✅ Add Redis caching for statistics
2. ✅ Implement audit trail for all changes
3. ✅ Add comprehensive department analytics
4. ✅ Implement resource inventory tracking

---

## Business Logic

### Department Types
- CLINICAL: Patient care departments
- ADMINISTRATIVE: Admin/support departments
- DIAGNOSTIC: Lab, radiology, etc.
- SUPPORT: Pharmacy, maintenance, etc.

### Operating Hours
- Stored as JSON object with day-wise schedules
- Used for appointment scheduling
- Emergency departments typically 24/7

### Capacity Management
- Defines maximum concurrent patients
- Used for queue management
- Affects wait time calculations

### Resource Tracking
- Simple array of resource names
- No quantity or availability tracking
- Needs enhancement for proper inventory management

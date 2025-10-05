# Triage API

Emergency triage and patient assessment system with automated priority scoring and category assignment.

## Base URL
```
/api/v1/triage
```

## Authentication
All endpoints require Bearer token authentication.

---

## Endpoints

### Create Triage Assessment
```http
POST /
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "patientId": "uuid",
  "chiefComplaint": "Chest pain and difficulty breathing",
  "vitalSigns": {
    "bloodPressure": {
      "systolic": 180,
      "diastolic": 110,
      "isAbnormal": true
    },
    "temperature": {
      "value": 38.5,
      "unit": "C",
      "isAbnormal": true
    },
    "heartRate": {
      "value": 120,
      "isAbnormal": true
    },
    "respiratoryRate": {
      "value": 28,
      "isAbnormal": true
    },
    "oxygenSaturation": {
      "value": 88,
      "isAbnormal": true
    },
    "painScore": {
      "value": 9,
      "location": "chest"
    }
  },
  "consciousness": "ALERT|VERBAL|PAIN|UNRESPONSIVE"
}
```

**Response:**
```json
{
  "success": true,
  "triage": {
    "id": "uuid",
    "patientId": "uuid",
    "assessedBy": "uuid",
    "assessmentDateTime": "2025-01-15T10:30:00Z",
    "category": "RED",
    "priorityScore": 18,
    "recommendedAction": "IMMEDIATE_TREATMENT",
    "status": "IN_PROGRESS"
  }
}
```

**Priority Calculation:**
- Vital signs abnormalities: +1 to +2 each
- Consciousness: ALERT=0, VERBAL=4, PAIN=7, UNRESPONSIVE=10
- Pain score: 8-10=+3, 5-7=+2, 3-4=+1
- Critical symptoms: +3 each
- Risk factors: +1 each

**Category Assignment:**
- Score 15 or above: RED (Immediate)
- Score 10 or above: YELLOW (Urgent)
- Score 5 or above: GREEN (Non-urgent)
- Score below 5: GREEN

**Security Issues:**
- ⚠️ No validation that assessedBy matches authenticated user
- ⚠️ Priority score can be manipulated via input

### Get Active Triages
```http
GET /active
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "triages": [
    {
      "id": "uuid",
      "patient": {
        "id": "uuid",
        "name": "John Doe",
        "gender": "MALE"
      },
      "category": "RED",
      "priorityScore": 18,
      "assessmentDateTime": "2025-01-15T10:30:00Z",
      "waitingTime": 15,
      "status": "IN_PROGRESS"
    }
  ]
}
```

**Logic:**
- Excludes patients already in consultation queue
- Calculates waiting time in minutes
- Sorted by category (RED first) then assessment time

### Get Triage by ID
```http
GET /:id
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "triage": {
    "id": "uuid",
    "patient": {},
    "nurse": {},
    "referredDepartment": {},
    "vitalSigns": {},
    "symptoms": [],
    "medicalHistory": {},
    "physicalAssessment": {},
    "alerts": []
  }
}
```

### Update Triage Assessment
```http
PUT /:id
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "vitalSigns": {},
  "symptoms": [],
  "physicalAssessment": {},
  "notes": "Updated assessment"
}
```

**Response:**
```json
{
  "success": true,
  "triage": {}
}
```

**Logic:**
- Recalculates priority score if vital signs updated
- Updates category if score changes
- Adds alert if category changes

### Reassess Patient
```http
POST /:id/reassess
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "vitalSigns": {
    "bloodPressure": {
      "systolic": 140,
      "diastolic": 90,
      "isAbnormal": false
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Patient reassessed successfully",
  "triage": {}
}
```

**Logic:**
- Merges new vital signs with existing
- Recalculates priority and category
- Logs category changes in alerts array

### Update Triage Status
```http
PATCH /:id/status
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "status": "COMPLETED|REASSESSED|TRANSFERRED",
  "notes": "Patient transferred to ICU"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Triage status updated successfully",
  "triage": {}
}
```

### Get Triage Statistics
```http
GET /stats
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "RED": 5,
    "YELLOW": 12,
    "GREEN": 30,
    "BLACK": 0,
    "vitalAlerts": 8
  }
}
```

**Security Issue:**
- ⚠️ Uses raw SQL: `sequelize.literal("vitalSigns"->>'isAbnormal' = 'true')`
- Potential SQL injection if user input reaches this query

### Get Waiting Count
```http
GET /waiting-count
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "count": 15
}
```

**Logic:**
- Counts IN_PROGRESS triages from last 24 hours

### Get Triage Reports
```http
GET /reports?startDate={date}&endDate={date}&category={cat}&departmentId={uuid}&status={status}
Authorization: Bearer {token}
```

**Query Parameters:**
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `category` (optional): RED|YELLOW|GREEN|BLACK
- `departmentId` (optional): Filter by department
- `status` (optional): Filter by status

**Response:**
```json
{
  "success": true,
  "summary": {
    "totalTriages": 150,
    "categoryBreakdown": {
      "RED": 20,
      "YELLOW": 45,
      "GREEN": 80,
      "BLACK": 5
    },
    "statusBreakdown": {
      "IN_PROGRESS": 10,
      "COMPLETED": 130,
      "REASSESSED": 5,
      "TRANSFERRED": 5
    },
    "averageWaitingTime": 25,
    "criticalCases": 25
  },
  "departmentDistribution": {
    "Emergency": 50,
    "ICU": 20,
    "General Ward": 80
  },
  "detailedRecords": []
}
```

### Get Patient Examinations
```http
GET /patient/:patientId/examinations
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "examinationDateTime": "2025-01-15T10:30:00Z",
      "examiner": {
        "id": "uuid",
        "name": "Dr. Smith"
      },
      "generalExamination": {},
      "systemicExaminations": [],
      "proceduresPerformed": [],
      "nursingNotes": "Patient stable",
      "triage": {
        "category": "YELLOW",
        "priorityScore": 12
      }
    }
  ]
}
```

---

## Data Models

### Triage
```typescript
{
  id: UUID
  patientId: UUID
  assessedBy: UUID
  assessmentDateTime: Date
  category: 'RED' | 'YELLOW' | 'GREEN' | 'BLACK'
  chiefComplaint: String
  vitalSigns: VitalSigns
  consciousness: 'ALERT' | 'VERBAL' | 'PAIN' | 'UNRESPONSIVE'
  symptoms: Array<Symptom>
  medicalHistory: MedicalHistory
  physicalAssessment: JSONB
  priorityScore: Integer
  recommendedAction: 'IMMEDIATE_TREATMENT' | 'URGENT_CARE' | 'STANDARD_CARE' | 'REFERRAL' | 'DISCHARGE'
  referredToDepartment: UUID
  notes: String
  alerts: Array<Alert>
  reassessmentRequired: Boolean
  reassessmentInterval: Integer (minutes)
  status: 'IN_PROGRESS' | 'COMPLETED' | 'REASSESSED' | 'TRANSFERRED'
}
```

### VitalSigns
```typescript
{
  bloodPressure: {
    systolic: Number
    diastolic: Number
    isAbnormal: Boolean
  }
  temperature: {
    value: Number
    unit: String
    isAbnormal: Boolean
  }
  heartRate: {
    value: Number
    isAbnormal: Boolean
  }
  respiratoryRate: {
    value: Number
    isAbnormal: Boolean
  }
  oxygenSaturation: {
    value: Number
    isAbnormal: Boolean
  }
  painScore: {
    value: Number (0-10)
    location: String
  }
}
```

---

## Business Logic

### Priority Score Calculation
```javascript
score = 0

// Vital signs (max +10)
if (bloodPressure.isAbnormal) score += 2
if (temperature.isAbnormal) score += 1
if (heartRate.isAbnormal) score += 2
if (respiratoryRate.isAbnormal) score += 2
if (oxygenSaturation.isAbnormal) score += 2

// Consciousness (max +10)
switch (consciousness) {
  case 'UNRESPONSIVE': score += 10
  case 'PAIN': score += 7
  case 'VERBAL': score += 4
  case 'ALERT': score += 0
}

// Pain score (max +3)
if (painScore is 8 or above) score += 3
else if (painScore is 5 or above) score += 2
else if (painScore is 3 or above) score += 1

// Critical symptoms (max +9 for 3 symptoms)
criticalSymptoms = ['chest_pain', 'difficulty_breathing', 'severe_bleeding', 
                    'stroke_symptoms', 'loss_of_consciousness']
symptoms.forEach(symptom => {
  if (criticalSymptoms.includes(symptom.name)) score += 3
})

// Risk factors (max +4)
riskFactors = ['diabetes', 'hypertension', 'heart_disease', 'immunocompromised']
medicalHistory.conditions.forEach(condition => {
  if (riskFactors.includes(condition)) score += 1
})

return score
```

### Reassessment Logic
- RED: Reassess every 10 minutes
- YELLOW: Reassess every 30 minutes
- GREEN: Reassess every 60 minutes

### Category Change Alerts
When category changes during reassessment:
```javascript
alerts.push({
  type: 'CATEGORY_CHANGE',
  timestamp: new Date(),
  from: oldCategory,
  to: newCategory,
  reason: 'Vital signs change'
})
```

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 404 | Triage record not found | Invalid triage ID |
| 400 | Invalid vital signs | Missing required vital signs |
| 400 | Invalid consciousness level | Invalid enum value |

---

## Known Issues

### Critical
1. **Priority score manipulation** - Client can send pre-calculated scores
2. **No validation of assessedBy** - Any authenticated user can assess

### High
1. **SQL injection risk** - Raw SQL in stats endpoint
2. **Race condition** - Concurrent updates can corrupt data
3. **No audit trail** - Cannot track who modified assessments

### Medium
1. **Hardcoded thresholds** - Score thresholds (15, 10, 5) not configurable
2. **No automatic reassessment** - System doesn't trigger reassessments
3. **Missing validation** - Vital signs ranges not validated

### Low
1. **No vital signs history** - Cannot track changes over time
2. **Limited symptom tracking** - No structured symptom data
3. **No escalation alerts** - No notifications for critical cases

---

## Recommendations

### Immediate
1. Server-side priority calculation only
2. Validate assessedBy matches authenticated user
3. Replace raw SQL with Sequelize operators
4. Add vital signs range validation

### Short Term
1. Move thresholds to configuration table
2. Add audit logging for all changes
3. Implement automatic reassessment scheduling
4. Add escalation notifications

### Long Term
1. Implement vital signs trending
2. Add ML-based priority prediction
3. Integrate with early warning scores (NEWS, MEWS)
4. Add real-time monitoring dashboard

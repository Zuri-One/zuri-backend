# Examinations API

Complete documentation for physical examination endpoints.

## Base URL
`/api/v1/examinations`

## Endpoints

### 1. Create Examination
**POST** `/`

Creates a new physical examination record with body composition analysis.

**Authorization:** Required (NURSE, DOCTOR)

**Request Body:**
```json
{
  "patientId": "uuid",
  "triageId": "uuid",
  "generalExamination": {
    "weight": 70.5,
    "height": 175,
    "bmi": 23.02,
    "temperature": 37.2,
    "bloodPressure": {
      "systolic": 120,
      "diastolic": 80
    },
    "pulse": 72,
    "respiratoryRate": 16,
    "oxygenSaturation": 98,
    "waistHipRatio": 0.85,
    "bodyFat": 22.5,
    "fatFreeBodyWeight": 54.5,
    "subcutaneousFat": 18.2,
    "visceralFat": 4.3,
    "bodyWater": 55.0,
    "skeletalMuscle": 42.0,
    "muscleMass": 52.0,
    "boneMass": 3.2,
    "protein": 18.5,
    "basicMetabolicRate": 1650,
    "metabolicAge": 28,
    "generalAppearance": "Well nourished, no acute distress",
    "consciousness": "Alert and oriented x3",
    "hydration": "Well hydrated",
    "pallor": false,
    "jaundice": false,
    "cyanosis": false,
    "clubbing": false,
    "edema": false,
    "lymphadenopathy": false
  },
  "systemicExaminations": {
    "cardiovascular": {
      "heartSounds": "S1 S2 normal, no murmurs",
      "peripheralPulses": "All pulses palpable and equal",
      "jvp": "Not elevated",
      "findings": []
    },
    "respiratory": {
      "chestExpansion": "Symmetrical",
      "breathSounds": "Clear bilaterally",
      "findings": []
    },
    "gastrointestinal": {
      "abdomen": "Soft, non-tender",
      "bowelSounds": "Normal",
      "organomegaly": "None",
      "findings": []
    },
    "neurological": {
      "consciousness": "GCS 15/15",
      "cranialNerves": "Intact",
      "motorFunction": "5/5 all extremities",
      "sensoryFunction": "Intact",
      "reflexes": "Normal",
      "findings": []
    },
    "musculoskeletal": {
      "gait": "Normal",
      "rangeOfMotion": "Full",
      "deformities": "None",
      "findings": []
    }
  },
  "proceduresPerformed": [
    {
      "name": "Blood Pressure Measurement",
      "time": "2024-01-15T10:30:00Z",
      "result": "120/80 mmHg"
    }
  ],
  "nursingNotes": "Patient cooperative during examination. All vital signs stable."
}
```

**Response (201):**
```json
{
  "success": true,
  "examination": {
    "id": "uuid",
    "patientId": "uuid",
    "triageId": "uuid",
    "performedBy": "uuid",
    "generalExamination": {},
    "systemicExaminations": {},
    "proceduresPerformed": [],
    "nursingNotes": "",
    "examinationDateTime": "2024-01-15T10:30:00Z"
  }
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Authorization commented out
- ❌ **P2 - No Input Validation:** Missing validation for vital signs ranges
- ⚠️ **P2 - BMI Calculation:** Calculated on server but client can override
- ⚠️ **P3 - No Abnormal Alerts:** Doesn't flag abnormal values

---

### 2. Update Examination
**PUT** `/:id`

Updates an existing examination record.

**Authorization:** Required (NURSE, DOCTOR, ADMIN, HEAD_NURSE)

**Request Body:**
```json
{
  "generalExamination": {
    "weight": 71.0,
    "height": 175,
    "temperature": 37.0
  },
  "systemicExaminations": {},
  "proceduresPerformed": [],
  "nursingNotes": "Updated notes"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Examination updated successfully",
  "examination": {
    "id": "uuid",
    "lastUpdatedBy": "uuid",
    "lastUpdatedAt": "2024-01-15T11:00:00Z"
  }
}
```

**Issues:**
- ✅ **Good:** Permission check for creator or supervisor
- ⚠️ **P2 - No Audit Trail:** Doesn't track what changed
- ⚠️ **P2 - Partial Updates:** Allows partial updates without validation
- ⚠️ **P3 - No Version Control:** No history of changes

---

### 3. Get Examination by ID
**GET** `/:id`

Retrieves a specific examination record.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "examination": {
    "id": "uuid",
    "patientId": "uuid",
    "generalExamination": {},
    "systemicExaminations": {},
    "examiner": {
      "id": "uuid",
      "surname": "Doe",
      "otherNames": "John",
      "role": "NURSE"
    }
  }
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Any authenticated user can view
- ⚠️ **P2 - No Patient Privacy:** Doesn't check if user has access to patient

---

### 4. Get Patient Examinations
**GET** `/patient/:patientId`

Retrieves all examinations for a specific patient.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "examinations": [
    {
      "id": "uuid",
      "examinationDateTime": "2024-01-15T10:30:00Z",
      "examiner": {
        "surname": "Doe",
        "otherNames": "John",
        "role": "NURSE"
      }
    }
  ]
}
```

**Issues:**
- ❌ **P1 - No Authorization Check:** Any user can view any patient's exams
- ⚠️ **P2 - No Pagination:** Returns all examinations
- ⚠️ **P3 - No Filtering:** Can't filter by date range or examiner

---

### 5. Get Available Procedures
**GET** `/procedures`

Retrieves list of available examination procedures.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "procedures": [
    {
      "id": "BP_MEASUREMENT",
      "name": "Blood Pressure Measurement",
      "category": "VITAL_SIGNS"
    }
  ]
}
```

**Issues:**
- ⚠️ **P3 - Hardcoded:** Procedures from constants file
- ⚠️ **P3 - No Management:** Can't add/edit procedures dynamically

---

### 6. Get Body Systems
**GET** `/body-systems`

Retrieves list of body systems for examination.

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "bodySystems": [
    {
      "id": "CARDIOVASCULAR",
      "name": "Cardiovascular System",
      "fields": []
    }
  ]
}
```

**Issues:**
- ⚠️ **P3 - Hardcoded:** Systems from constants file
- ⚠️ **P3 - No Customization:** Can't customize per department

---

## Body Composition Analysis

### Supported Metrics
1. **Basic Measurements**
   - Weight (kg)
   - Height (cm)
   - BMI (calculated)
   - Waist-Hip Ratio

2. **Body Composition**
   - Body Fat Percentage
   - Fat-Free Body Weight
   - Subcutaneous Fat
   - Visceral Fat
   - Body Water Percentage

3. **Muscle & Bone**
   - Skeletal Muscle Percentage
   - Muscle Mass
   - Bone Mass
   - Protein Percentage

4. **Metabolic**
   - Basic Metabolic Rate (BMR)
   - Metabolic Age

### BMI Calculation
```javascript
BMI = weight (kg) / (height (m))²
```

**Categories:**
- Underweight: below 18.5
- Normal: 18.5 - 24.9
- Overweight: 25.0 - 29.9
- Obese: 30.0 and above

---

## Security Issues Summary

### Critical (P0)
None

### High (P1)
1. **Missing Authorization:** Most endpoints have no authorization checks
2. **No Patient Privacy:** Any user can view any patient's examinations
3. **No Access Control:** No verification of patient-doctor relationship

### Medium (P2)
1. **No Input Validation:** Vital signs not validated for normal ranges
2. **No Audit Trail:** Changes not tracked
3. **BMI Override:** Client can send incorrect BMI
4. **No Pagination:** All examinations returned at once
5. **Partial Updates:** No validation on partial updates

### Low (P3)
1. **No Abnormal Alerts:** System doesn't flag abnormal vital signs
2. **No Version Control:** No examination history
3. **Hardcoded Data:** Procedures and body systems not manageable
4. **No Filtering:** Can't filter examinations by criteria

---

## Recommendations

### Immediate (Week 1)
1. ✅ Add authorization checks to all endpoints
2. ✅ Implement patient-provider relationship verification
3. ✅ Add vital signs validation (normal ranges)
4. ✅ Remove BMI from request body (calculate server-side only)

### Short-term (Week 2-3)
1. ✅ Implement pagination for patient examinations
2. ✅ Add audit trail for examination updates
3. ✅ Add abnormal value flagging system
4. ✅ Add date range filtering

### Long-term (Month 2)
1. ✅ Implement examination version control
2. ✅ Create dynamic procedure management
3. ✅ Add customizable body system templates
4. ✅ Implement automated alerts for critical values
5. ✅ Add examination comparison/trending

---

## Business Logic

### Vital Signs Normal Ranges

**Blood Pressure:**
- Normal: 90-120 / 60-80 mmHg
- Elevated: 120-129 / less than 80 mmHg
- Hypertension Stage 1: 130-139 / 80-89 mmHg
- Hypertension Stage 2: 140+ / 90+ mmHg

**Temperature:**
- Normal: 36.1-37.2°C (97-99°F)
- Fever: above 37.5°C (above 99.5°F)
- High Fever: above 39°C (above 102.2°F)

**Pulse:**
- Normal Adult: 60-100 bpm
- Bradycardia: below 60 bpm
- Tachycardia: above 100 bpm

**Respiratory Rate:**
- Normal Adult: 12-20 breaths/min
- Bradypnea: below 12 breaths/min
- Tachypnea: above 20 breaths/min

**Oxygen Saturation:**
- Normal: 95-100%
- Mild Hypoxemia: 90-94%
- Moderate Hypoxemia: 85-89%
- Severe Hypoxemia: below 85%

### Examination Workflow
1. Patient arrives from triage
2. Nurse performs general examination
3. Vital signs recorded
4. Body composition analysis (if equipment available)
5. Systemic examination based on chief complaint
6. Procedures performed as needed
7. Nursing notes documented
8. Patient proceeds to doctor consultation

### Permission Levels
- **NURSE:** Can create and update own examinations
- **DOCTOR:** Can view and update all examinations
- **HEAD_NURSE:** Can update any examination
- **ADMIN:** Full access to all examinations

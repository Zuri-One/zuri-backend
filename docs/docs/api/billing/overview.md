# Billing API

Complete billing and payment management system with package-based billing, insurance support, and receipt generation.

## Base URL
```
/api/v1/billing
```

## Authentication
All endpoints require Bearer token authentication except webhooks and public package listings.

---

## Endpoints

### Get Available Packages
```http
GET /packages?type={TRIAGE|LAB}
```

**Query Parameters:**
- `type` (optional): Filter by package type

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "BASIC_TRIAGE",
      "name": "Basic Triage Package",
      "basePrice": 500,
      "items": ["Vital Signs Check", "Basic Assessment"]
    }
  ]
}
```

### Get Available Items
```http
GET /items
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "CONSULTATION",
      "name": "Doctor Consultation",
      "basePrice": 1000,
      "category": "CONSULTATION"
    }
  ]
}
```

### Add Billing Items
```http
POST /add-items
Authorization: Bearer {token}
```

**Required Role:** NURSE, LAB_TECHNICIAN, PHARMACIST

**Request Body:**
```json
{
  "patientId": "uuid",
  "type": "TRIAGE|LAB|PHARMACY",
  "departmentId": "uuid",
  "items": [
    {
      "id": "BASIC_TRIAGE",
      "type": "PACKAGE",
      "quantity": 1
    },
    {
      "id": "medication-uuid",
      "type": "ITEM",
      "quantity": 2
    }
  ],
  "notes": "Optional notes"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Billing items added successfully",
  "data": {
    "id": "billing-uuid",
    "totalAmount": 1500.00,
    "items": []
  }
}
```

**Security Issues:**
- ⚠️ No validation on departmentId format
- ⚠️ No transaction wrapping for atomic updates
- ⚠️ Race condition possible on concurrent updates

### Get Current Bill
```http
GET /patient/:patientId/current
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentBill": {
      "id": "uuid",
      "totalAmount": 5000.00,
      "items": [],
      "paymentStatus": "PENDING"
    },
    "insuranceCoverage": {
      "limit": 100000,
      "used": 5000,
      "remaining": 95000
    },
    "insuranceDetails": {
      "provider": "NHIF",
      "policyNumber": "12345",
      "memberNumber": "67890"
    },
    "paymentType": "INSURANCE"
  }
}
```

**Hardcoded Values:**
- Insurance limit: 100000 KES (should be configurable)

### Finalize Payment
```http
POST /patient/:patientId/finalize
Authorization: Bearer {token}
```

**Required Role:** RECEPTIONIST

**Request Body:**
```json
{
  "paymentMethod": "CASH|MPESA|CARD|INSURANCE",
  "paymentReference": "TXN123456",
  "sendReceipt": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment processed successfully",
  "data": {
    "billing": {},
    "receiptUrl": "https://..."
  }
}
```

**Security Issues:**
- ⚠️ No idempotency - duplicate requests charge twice
- ⚠️ No payment verification before marking as paid
- ⚠️ Receipt generation blocks request

**Logic Issues:**
- Receipt sent via WhatsApp without delivery confirmation
- No retry mechanism for failed WhatsApp sends

### Get Receipt
```http
GET /receipt/:billingId?regenerate=false&sendWhatsApp=false
Authorization: Bearer {token}
```

**Required Role:** RECEPTIONIST, ADMIN

**Query Parameters:**
- `regenerate` (boolean): Force regenerate receipt
- `sendWhatsApp` (boolean): Send via WhatsApp

**Response:**
```json
{
  "success": true,
  "data": {
    "receiptUrl": "https://...",
    "billing": {}
  }
}
```

### Get Billing History
```http
GET /history?patientId={uuid}&startDate={date}&endDate={date}&status={status}&page=1&limit=10
Authorization: Bearer {token}
```

**Query Parameters:**
- `patientId` (optional): Filter by patient
- `startDate` (optional): Start date (YYYY-MM-DD)
- `endDate` (optional): End date (YYYY-MM-DD)
- `status` (optional): Filter by status
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "count": 100,
  "pages": 10,
  "currentPage": 1,
  "data": []
}
```

### Get Billing Details
```http
GET /details/:id
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "patient": {},
    "items": [],
    "totalAmount": 5000.00,
    "paymentStatus": "PAID",
    "paidAt": "2025-01-15T10:30:00Z"
  }
}
```

### Generate Billing Report
```http
GET /report?startDate={date}&endDate={date}&department={uuid}&billType={type}
Authorization: Bearer {token}
```

**Required Role:** ADMIN, FINANCE

**Query Parameters:**
- `startDate` (required): Start date
- `endDate` (required): End date
- `department` (optional): Filter by department
- `billType` (optional): Filter by type

**Response:**
```json
{
  "success": true,
  "summary": {
    "totalBillings": 150,
    "totalRevenue": 750000.00,
    "byDepartment": {},
    "byPaymentMethod": {},
    "byBillType": {}
  },
  "billings": []
}
```

### Paystack Integration

#### Initialize Payment
```http
POST /initialize-paystack
Authorization: Bearer {token}
```

**Required Role:** RECEPTIONIST

**Request Body:**
```json
{
  "billingId": "uuid",
  "email": "patient@example.com",
  "amount": 5000.00
}
```

#### Verify Payment
```http
GET /verify-paystack/:reference
Authorization: Bearer {token}
```

**Required Role:** RECEPTIONIST

#### Webhook
```http
POST /paystack-webhook
```

**No authentication required** - validates via Paystack signature

---

## Data Models

### Billing
```typescript
{
  id: UUID
  patientId: UUID
  departmentId: UUID
  billType: 'CONSULTATION' | 'TRIAGE' | 'LAB' | 'PHARMACY' | 'NURSING'
  items: Array<BillingItem>
  subtotal: Decimal
  tax: Decimal
  discount: Decimal
  totalAmount: Decimal
  paymentMethod: String
  paymentStatus: 'PENDING' | 'PAID' | 'CANCELLED'
  currency: String (default: 'KES')
  reference: String (unique)
  paymentReference: String
  paidAt: Date
  metadata: JSONB
  createdBy: UUID
  updatedBy: UUID
}
```

### BillingItem
```typescript
{
  description: String
  amount: Decimal
  quantity: Integer
  total: Decimal
  type: 'PACKAGE' | 'INDIVIDUAL' | 'MEDICATION'
  category: String
  discount: Decimal
}
```

---

## Business Logic

### Package Pricing
- Packages have predefined items and base price
- No discount currently applied (insurance vs cash same price)
- Package total = basePrice × quantity

### Item Pricing
- Individual items priced separately
- Medications use `individualUnitPrice` from inventory
- Item total = unitPrice × quantity

### Insurance Coverage
- Hardcoded limit: 100,000 KES
- Tracks used amount per patient
- No per-visit limit enforcement
- No claim submission to insurance provider

### Receipt Generation
1. Generate PDF using PDFKit
2. Save to local filesystem
3. Upload to GCP (not implemented)
4. Send via WhatsApp if phone available
5. Return URL for download

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Items array is required | Missing items in request |
| 400 | Department ID is required | Missing departmentId |
| 400 | Invalid department ID format | Invalid UUID |
| 404 | Patient not found | Invalid patientId |
| 404 | No pending bill found | No active bill for patient |
| 500 | Failed to generate receipt | PDF generation error |

---

## Known Issues

### Critical
1. **No payment idempotency** - Duplicate requests charge twice
2. **No transaction wrapping** - Partial failures leave inconsistent state
3. **Race conditions** - Concurrent bill updates can corrupt data

### High
1. **Hardcoded insurance limit** - Cannot configure per patient/policy
2. **No payment verification** - Marks as paid without confirming
3. **Blocking receipt generation** - Slows down payment finalization

### Medium
1. **No retry for WhatsApp** - Failed sends not retried
2. **No audit trail** - Cannot track who modified bills
3. **No refund support** - Cannot reverse payments

### Low
1. **No tax calculation** - Tax field exists but not used
2. **No discount support** - Discount field exists but not used
3. **Sequential reference numbers** - Predictable billing references

---

## Recommendations

### Immediate
1. Implement idempotency keys for payment operations
2. Wrap billing operations in database transactions
3. Add payment verification before marking as paid
4. Move receipt generation to background job

### Short Term
1. Move insurance limits to database configuration
2. Add audit logging for all billing changes
3. Implement retry mechanism for WhatsApp
4. Add refund/reversal support

### Long Term
1. Integrate with insurance provider APIs
2. Implement dynamic pricing rules
3. Add tax calculation engine
4. Support multiple currencies
5. Add invoice generation
6. Implement payment plans

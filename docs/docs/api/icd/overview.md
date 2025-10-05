# ICD-11 API

WHO ICD-11 integration for disease classification and diagnosis coding.

## Base URL
`/api/v1/icd`

## Endpoints

### 1. Search ICD Codes
**GET** `/search`

Search ICD-11 codes by disease name or code.

**Authorization:** Required

**Query Parameters:**
- `q` (required) - Search query
- `page` (default: 1) - Page number
- `pageSize` (default: 20) - Results per page
- `language` (default: en) - Language code
- `format` (default: detailed) - simple or detailed

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "entity-id",
      "code": "BA00",
      "title": "Cholera",
      "uri": "https://id.who.int/icd/entity/...",
      "chapter": "01",
      "isLeaf": true
    }
  ],
  "meta": {
    "source": "cache",
    "query": "cholera",
    "page": 1,
    "pageSize": 20
  }
}
```

**Issues:**
- ❌ **P0 - Credentials in Code:** ICD_CLIENT_ID and ICD_CLIENT_SECRET in env
- ⚠️ **P2 - No Rate Limiting:** Can overwhelm WHO API
- ⚠️ **P2 - Cache TTL:** 10 min cache may be too short
- ⚠️ **P3 - No Error Retry:** Doesn't retry failed API calls

---

### 2. Get ICD Entity
**GET** `/entity/:codeOrUri`

Get detailed information about specific ICD code.

**Authorization:** Required

**Query Parameters:**
- `language` (default: en) - Language code
- `format` (default: detailed) - simple or detailed

**Response (200):**
```json
{
  "success": true,
  "data": {
    "code": "BA00",
    "title": "Cholera",
    "definition": "An acute diarrhoeal infection...",
    "inclusion": ["Cholera due to Vibrio cholerae"],
    "exclusion": ["Food poisoning"],
    "parents": [],
    "children": []
  },
  "meta": {
    "source": "api",
    "codeOrUri": "BA00"
  }
}
```

**Issues:**
- ⚠️ **P2 - 1hr Cache:** May serve stale data
- ⚠️ **P3 - HTML Tags:** removeHtmlTags function may miss some tags

---

### 3. Clear Cache
**POST** `/cache/clear`

Clear ICD API cache.

**Authorization:** Required

**Query Parameters:**
- `type` - token, search, entity (optional, clears all if not specified)

**Response (200):**
```json
{
  "success": true,
  "message": "All ICD API cache cleared"
}
```

**Issues:**
- ❌ **P1 - No Authorization:** Anyone can clear cache
- ⚠️ **P2 - No Audit:** Cache clearing not logged

---

### 4. Debug ICD
**GET** `/debug`

Debug endpoint (development only).

**Authorization:** Required

**Response (200):**
```json
{
  "success": true,
  "cacheStats": {},
  "cacheKeys": {
    "total": 50,
    "token": 1,
    "search": 30,
    "entity": 19
  },
  "config": {}
}
```

**Issues:**
- ✅ **Good:** Only available in development
- ⚠️ **P3 - Exposes Config:** Shows API configuration

---

## Security Issues Summary

### Critical (P0)
1. **Exposed Credentials:** ICD API credentials in environment variables

### High (P1)
1. **No Authorization on Cache Clear:** Anyone can clear cache
2. **No Rate Limiting:** Can overwhelm WHO API

### Medium (P2)
1. **No Audit Trail:** API usage not logged
2. **Cache Strategy:** May serve stale data
3. **No Error Handling:** Doesn't retry failed calls

### Low (P3)
1. **HTML Sanitization:** May miss some HTML tags
2. **No Request Queuing:** Parallel requests not managed

---

## Recommendations

### Immediate (Week 1)
1. ✅ Add authorization to cache clear endpoint
2. ✅ Implement rate limiting
3. ✅ Add audit logging for all ICD API calls
4. ✅ Secure credential storage (use secrets manager)

### Short-term (Week 2-3)
1. ✅ Implement retry logic with exponential backoff
2. ✅ Add request queuing
3. ✅ Optimize cache strategy
4. ✅ Add comprehensive error handling

### Long-term (Month 2)
1. ✅ Implement local ICD database for offline access
2. ✅ Add usage analytics
3. ✅ Implement smart caching based on usage patterns

---

## Business Logic

### WHO ICD-11 API
- Official WHO API for disease classification
- Requires OAuth2 client credentials
- Token expires after 1 hour
- Rate limits apply (check WHO documentation)

### Caching Strategy
- **Token:** Cached for 3500 seconds (~58 minutes)
- **Search Results:** Cached for 600 seconds (10 minutes)
- **Entity Details:** Cached for 3600 seconds (1 hour)

### Use Cases
1. **Diagnosis Coding:** Doctors select ICD codes for diagnoses
2. **Medical Records:** ICD codes stored with medical records
3. **Billing:** ICD codes used for insurance claims
4. **Statistics:** ICD codes for health statistics
5. **Research:** Disease classification for research

### ICD-11 Structure
- **Chapters:** 26 chapters (01-26)
- **Blocks:** Groups of related categories
- **Categories:** Specific diseases/conditions
- **Codes:** Alphanumeric codes (e.g., BA00)
- **Linearization:** MMS (Mortality and Morbidity Statistics)

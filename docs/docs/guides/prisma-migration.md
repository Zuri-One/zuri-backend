# Prisma Migration Guide

## Overview

This guide covers migrating from Sequelize ORM to Prisma for improved type safety, better performance, and enhanced developer experience.

## Why Migrate to Prisma?

### Current Issues with Sequelize
- Complex association syntax prone to errors
- No compile-time type safety
- Difficult to prevent SQL injection
- Poor TypeScript support
- Manual migration management
- N+1 query problems hard to detect
- Inconsistent model initialization patterns

### Prisma Benefits
- ✅ Type-safe database access
- ✅ Auto-generated TypeScript types
- ✅ Built-in migration system
- ✅ Query optimization warnings
- ✅ Better error messages
- ✅ Automatic SQL injection prevention
- ✅ Intuitive relation syntax
- ✅ Built-in connection pooling

## Installation

```bash
npm install prisma @prisma/client
```

## Schema Location

Complete Prisma schema: `/prisma/schema.prisma`

Covers all 42+ models including:
- User management (User, Patient, DoctorProfile)
- Appointments & Scheduling
- Medical Records & Consent
- Prescriptions & Medications
- Lab Tests & Results
- Billing & Payments
- Triage & Examinations
- CCP (Chronic Care Program)
- Documents & Queues

## Migration Steps

### Step 1: Backup Database

**CRITICAL:** Always backup before migration

```bash
pg_dump your_database > backup_$(date +%Y%m%d).sql
```

### Step 2: Review Schema

Review `/prisma/schema.prisma` to ensure all models match your requirements.

### Step 3: Generate Prisma Client

```bash
npx prisma generate
```

This creates type-safe client in `node_modules/@prisma/client`

### Step 4: Introspect Existing Database

```bash
npx prisma db pull
```

This syncs schema with existing database structure.

### Step 5: Create Migration

```bash
npx prisma migrate dev --name init
```

### Step 6: Update Controllers Gradually

Migrate one controller at a time to minimize risk.

## Usage Examples

### Before (Sequelize)

```javascript
// Complex, error-prone
const patients = await User.findAll({
  where: { role: 'PATIENT' },
  attributes: { exclude: ['password'] },
  include: [{
    model: Appointment,
    as: 'patientAppointments',
    include: [{
      model: User,
      as: 'DOCTOR',
      attributes: ['id', 'name']
    }]
  }]
});
```

### After (Prisma)

```typescript
// Type-safe, intuitive
const patients = await prisma.user.findMany({
  where: { role: 'PATIENT' },
  select: {
    id: true,
    surname: true,
    otherNames: true,
    email: true,
    patientAppointments: {
      include: {
        doctor: {
          select: {
            id: true,
            surname: true,
            otherNames: true
          }
        }
      }
    }
  }
});
```

## Key Differences

### Queries

**Sequelize:**
```javascript
User.findAll({ where: { role: 'PATIENT' } })
```

**Prisma:**
```typescript
prisma.user.findMany({ where: { role: 'PATIENT' } })
```

### Relations

**Sequelize:**
```javascript
include: [{ model: Appointment, as: 'patientAppointments' }]
```

**Prisma:**
```typescript
include: { patientAppointments: true }
```

### Transactions

**Sequelize:**
```javascript
const t = await sequelize.transaction();
try {
  await User.create({...}, { transaction: t });
  await t.commit();
} catch (error) {
  await t.rollback();
}
```

**Prisma:**
```typescript
await prisma.$transaction([
  prisma.user.create({...}),
  prisma.billing.create({...})
]);
```

## Security Improvements

### SQL Injection Prevention

**Sequelize (Vulnerable):**
```javascript
// Direct string interpolation - DANGEROUS
User.findAll({
  where: {
    name: { [Op.iLike]: `%${userInput}%` }
  }
});
```

**Prisma (Safe):**
```typescript
// Automatically parameterized - SAFE
prisma.user.findMany({
  where: {
    name: { contains: userInput, mode: 'insensitive' }
  }
});
```

### Type Safety

**Sequelize:**
```javascript
// No type checking - can cause runtime errors
const user = await User.findOne({ where: { id: '123' } });
console.log(user.nonExistentField); // No error until runtime
```

**Prisma:**
```typescript
// Compile-time type checking
const user = await prisma.user.findUnique({ where: { id: '123' } });
console.log(user.nonExistentField); // TypeScript error immediately
```

## Performance Optimizations

### N+1 Query Detection

Prisma warns about N+1 queries during development:

```typescript
// Prisma warns if this causes N+1
const users = await prisma.user.findMany();
for (const user of users) {
  const appointments = await prisma.appointment.findMany({
    where: { patientId: user.id }
  });
}

// Recommended approach
const users = await prisma.user.findMany({
  include: { patientAppointments: true }
});
```

### Connection Pooling

Prisma includes built-in connection pooling:

```typescript
// Automatically managed
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});
```

## Migration Strategy

### Gradual Migration (Recommended)

1. **Week 1:** Install Prisma, generate schema
2. **Week 2:** Migrate read-only endpoints (GET requests)
3. **Week 3:** Migrate write endpoints (POST, PUT, DELETE)
4. **Week 4:** Remove Sequelize dependencies

### Parallel Running

Both ORMs can run simultaneously:

```javascript
// Sequelize (existing)
const { User } = require('./models');

// Prisma (new)
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Use both during migration
const sequelizeUsers = await User.findAll();
const prismaUsers = await prisma.user.findMany();
```

## Testing

### Unit Tests

```typescript
import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';

const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

test('should create user', async () => {
  const user = { id: '1', email: 'test@example.com' };
  prismaMock.user.create.mockResolvedValue(user);
  
  const result = await prismaMock.user.create({ data: user });
  expect(result).toEqual(user);
});
```

## Rollback Plan

If issues arise:

1. **Keep Sequelize models** during migration
2. **Feature flags** to switch between ORMs
3. **Database backup** for quick restore
4. **Monitoring** to detect issues early

## Common Pitfalls

### 1. Forgetting to Generate Client

```bash
# Always run after schema changes
npx prisma generate
```

### 2. Not Using Transactions

```typescript
// BAD: No transaction
await prisma.billing.create({...});
await prisma.payment.create({...});

// GOOD: Atomic transaction
await prisma.$transaction([
  prisma.billing.create({...}),
  prisma.payment.create({...})
]);
```

### 3. Over-fetching Data

```typescript
// BAD: Fetches all fields
const user = await prisma.user.findUnique({ where: { id } });

// GOOD: Select only needed fields
const user = await prisma.user.findUnique({
  where: { id },
  select: { id: true, email: true }
});
```

## Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
- [Migration from Sequelize](https://www.prisma.io/docs/guides/migrate-to-prisma/migrate-from-sequelize)

## Support

For migration assistance:
- Review `/prisma/schema.prisma`
- Check `/prisma/README.md`
- Consult security audit for related improvements

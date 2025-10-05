# Prisma Setup

## Installation

Prisma dependencies need to be installed:

```bash
npm install prisma @prisma/client
```

## Schema

The complete Prisma schema is in `schema.prisma` covering all 42+ models:
- User management
- Patient records
- Appointments
- Medical records
- Prescriptions & Medications
- Lab tests
- Billing
- Triage
- CCP (Chronic Care Program)
- And more...

## DO NOT RUN MIGRATIONS YET

The schema is ready but **DO NOT** run migrations until:
1. Prisma packages are installed
2. Database backup is created
3. Team reviews the schema
4. Migration strategy is agreed upon

## When Ready to Migrate

1. **Backup database first**
```bash
pg_dump your_database > backup.sql
```

2. **Generate Prisma Client**
```bash
npx prisma generate
```

3. **Create migration (introspect existing)**
```bash
npx prisma db pull
```

4. **Or create new migration**
```bash
npx prisma migrate dev --name init
```

## Benefits

- Type-safe database access
- Auto-generated TypeScript types
- SQL injection prevention
- Better error messages
- Query optimization warnings
- Built-in connection pooling

## Usage Example

```typescript
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

// Type-safe query
const users = await prisma.user.findMany({
  where: { role: 'PATIENT' },
  select: {
    id: true,
    surname: true,
    otherNames: true,
    // No password field exposed
  }
})
```

## Security Fixes Applied

While setting up Prisma, the following security issues were fixed:

1. **Paystack webhook validation** - Added check for empty secret key
2. **Payment amount verification** - Validates amount matches billing record
3. **Payment idempotency** - Prevents duplicate payment processing

These fixes are in the existing Sequelize controllers and don't break anything.

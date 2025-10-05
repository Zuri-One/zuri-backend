import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  // API Reference Sidebar
  apiSidebar: [
    {
      type: 'category',
      label: 'API Overview',
      items: [
        'api/overview',
        'api/base-url',
        'api/response-format',
        'api/error-handling',
        'api/rate-limiting',
      ],
    },
    {
      type: 'category',
      label: 'Authentication',
      items: [
        'api/auth/overview',
        'api/auth/registration',
        'api/auth/login',
        'api/auth/password-reset',
      ],
    },
    {
      type: 'category',
      label: 'Patient Management',
      items: [
        'api/patients/overview',
        'api/patients/registration',
      ],
    },
    {
      type: 'category',
      label: 'Triage',
      items: [
        'api/triage/overview',
      ],
    },
    {
      type: 'category',
      label: 'Billing & Payments',
      items: [
        'api/billing/overview',
      ],
    },
    {
      type: 'category',
      label: 'Appointments',
      items: [
        'api/appointments/create',
        'api/appointments/complete-api',
      ],
    },
    {
      type: 'category',
      label: 'Doctors',
      items: [
        'api/doctors/complete-api',
      ],
    },
    {
      type: 'category',
      label: 'Prescriptions',
      items: [
        'api/prescriptions/overview',
      ],
    },
    {
      type: 'category',
      label: 'Queue Management',
      items: [
        'api/queue/overview',
      ],
    },
    {
      type: 'category',
      label: 'Departments',
      items: [
        'api/departments/overview',
      ],
    },
    {
      type: 'category',
      label: 'Examinations',
      items: [
        'api/examinations/overview',
      ],
    },
    {
      type: 'category',
      label: 'Consent Management',
      items: [
        'api/consent/overview',
      ],
    },
    {
      type: 'category',
      label: 'ICD-11 Integration',
      items: [
        'api/icd/overview',
      ],
    },
    {
      type: 'category',
      label: 'Video Consultations',
      items: [
        'api/video/overview',
      ],
    },
    {
      type: 'category',
      label: 'Medications',
      items: [
        'api/medications/overview',
      ],
    },
    {
      type: 'category',
      label: 'Laboratory',
      items: [
        'api/lab/batch-operations',
      ],
    },
    {
      type: 'category',
      label: 'User Management',
      items: [
        'api/users/signatures',
      ],
    },
    {
      type: 'category',
      label: 'CCP (Chronic Care Program)',
      items: [
        'api/ccp/overview',
        'api/ccp/external-api',
        'api/ccp/internal-api',
      ],
    },
  ],

  // Security Sidebar
  securitySidebar: [
    'security/audit-report',
    'security/comprehensive-audit',
  ],

  // Guides Sidebar
  guidesSidebar: [
    'guides/getting-started',
    'guides/prisma-migration',
  ],

  // Deployment Sidebar
  deploymentSidebar: [
    'deployment/overview',
    'deployment/ec2-deployment',
  ],
};

export default sidebars;

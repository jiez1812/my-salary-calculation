// Salary calculation constants for Malaysia

export const SALARY_CONSTANTS = {
  // Salary caps
  SOCSO_EIS_SALARY_CAP: 6000,
  EPF_SCHEDULE_MAX: 20000,
  MIN_SALARY: 0.01,
  MAX_SALARY: 1000000,

  // EPF rates
  EPF_EMPLOYEE_RATE: 0.11,
  EPF_EMPLOYER_RATE_HIGH: 0.12,
  EPF_EMPLOYER_RATE_LOW: 0.13,
  EPF_EMPLOYER_RATE_SENIOR: 0.04,
  EPF_FOREIGN_RATE: 0.02,
  EPF_RELIEF_CAP: 4000,

  // SOCSO rates
  SOCSO_EMPLOYEE_RATE: 0.005,
  SOCSO_EMPLOYER_RATE: 0.0175,
  SOCSO_EMPLOYER_RATE_SENIOR: 0.0125,

  // EIS rates
  EIS_EMPLOYEE_RATE: 0.002,
  EIS_EMPLOYER_RATE: 0.002,

  // Tax
  FOREIGN_TAX_RATE: 0.28,
  PCB_MINIMUM: 10,
  PCB_ROUNDING: 20,

  // Other
  HRDF_RATE: 0.01,

  // Age limits
  MIN_AGE: 18,
  MAX_AGE: 100,
  SENIOR_AGE: 60,
  EPF_MAX_AGE: 75,
  EIS_MAX_AGE: 60,

  // EPF foreign worker mandatory date
  FOREIGN_EPF_MANDATORY_DATE: '2025-10-01',

  // Tax relief limits
  MIN_TAX_RELIEF: 0,
  MAX_TAX_RELIEF: 100000,

  // Bonus limits
  MIN_BONUS: 0,
  MAX_BONUS: 10000000,

  // Iteration limits
  NET_TO_GROSS_MAX_ITERATIONS: 10,
  NET_TO_GROSS_TOLERANCE: 0.01,
} as const;

export const TAX_BRACKETS = [
  { min: 0, max: 5000, rate: 0, base: 0 },
  { min: 5000, max: 20000, rate: 0.01, base: 0 },
  { min: 20000, max: 35000, rate: 0.03, base: 150 },
  { min: 35000, max: 50000, rate: 0.06, base: 600 },
  { min: 50000, max: 70000, rate: 0.11, base: 1500 },
  { min: 70000, max: 100000, rate: 0.19, base: 3700 },
  { min: 100000, max: 400000, rate: 0.25, base: 9400 },
  { min: 400000, max: 600000, rate: 0.26, base: 84400 },
  { min: 600000, max: 2000000, rate: 0.28, base: 136400 },
  { min: 2000000, max: Infinity, rate: 0.30, base: 528400 },
] as const;

export const EPF_SCHEDULE: Record<number, { employee: number; employer: number }> = {
  1000: { employee: 110, employer: 130 },
  2000: { employee: 220, employer: 260 },
  3000: { employee: 330, employer: 390 },
  4000: { employee: 440, employer: 520 },
  5000: { employee: 550, employer: 650 },
  6000: { employee: 660, employer: 720 },
  7000: { employee: 770, employer: 840 },
  8000: { employee: 880, employer: 960 },
  9000: { employee: 990, employer: 1080 },
  10000: { employee: 1100, employer: 1200 },
  12000: { employee: 1320, employer: 1440 },
  15000: { employee: 1650, employer: 1800 },
  20000: { employee: 2200, employer: 2400 },
} as const;

export type EmployeeType = 'malaysian' | 'pr' | 'foreign';
export type CalculationMode = 'gross-to-net' | 'net-to-gross';

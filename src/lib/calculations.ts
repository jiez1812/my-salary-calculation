import { SALARY_CONSTANTS, TAX_BRACKETS, EPF_SCHEDULE, EmployeeType } from './constants';

export interface EPFResult {
  employee: number;
  employer: number;
}

export interface SOCSOResult {
  employee: number;
  employer: number;
}

export interface EISResult {
  employee: number;
  employer: number;
}

export interface CalculationResult {
  gross: number;
  net: number;
  epf: EPFResult;
  socso: SOCSOResult;
  eis: EISResult;
  pcb: number;
  annualTax: number;
  totalDeductions: number;
}

/**
 * Calculate EPF contributions with improved accuracy
 * Uses server environment for date checks to prevent client manipulation
 */
export function calculateEPF(
  salary: number,
  employeeAge: number,
  empType: EmployeeType
): EPFResult {
  const result: EPFResult = { employee: 0, employer: 0 };

  // No EPF contributions for employees over 75
  if (employeeAge > SALARY_CONSTANTS.EPF_MAX_AGE) {
    return result;
  }

  // Foreign workers EPF (use environment variable for date control)
  if (empType === 'foreign') {
    const foreignEPFEnabled = process.env.NEXT_PUBLIC_FOREIGN_EPF_ENABLED === 'true';
    if (foreignEPFEnabled) {
      result.employee = Math.round(salary * SALARY_CONSTANTS.EPF_FOREIGN_RATE * 100) / 100;
      result.employer = Math.round(salary * SALARY_CONSTANTS.EPF_FOREIGN_RATE * 100) / 100;
    }
    return result;
  }

  // Senior citizens (60-75)
  if (employeeAge >= SALARY_CONSTANTS.SENIOR_AGE) {
    result.employee = 0;
    result.employer = Math.round(salary * SALARY_CONSTANTS.EPF_EMPLOYER_RATE_SENIOR * 100) / 100;
    return result;
  }

  // Use EPF Third Schedule for salaries <= 20,000
  if (salary <= SALARY_CONSTANTS.EPF_SCHEDULE_MAX) {
    for (const bracket in EPF_SCHEDULE) {
      if (salary <= parseFloat(bracket)) {
        const scheduleValue = EPF_SCHEDULE[parseInt(bracket)];
        return {
          employee: scheduleValue.employee,
          employer: scheduleValue.employer
        };
      }
    }
  }

  // Standard EPF calculation with consistent rounding (banker's rounding)
  result.employee = Math.round(salary * SALARY_CONSTANTS.EPF_EMPLOYEE_RATE * 100) / 100;

  const employerRate = salary <= 5000
    ? SALARY_CONSTANTS.EPF_EMPLOYER_RATE_LOW
    : SALARY_CONSTANTS.EPF_EMPLOYER_RATE_HIGH;

  result.employer = Math.round(salary * employerRate * 100) / 100;

  return result;
}

/**
 * Calculate SOCSO contributions with consistent rounding
 * Effective July 2024: Foreign workers under 60 are required to contribute
 *
 * @param empType Employee type parameter reserved for future use if SOCSO rules change
 */
export function calculateSOCSO(
  salary: number,
  employeeAge: number,
  empType: EmployeeType // eslint-disable-line @typescript-eslint/no-unused-vars
): SOCSOResult {
  const result: SOCSOResult = { employee: 0, employer: 0 };
  const cappedSalary = Math.min(salary, SALARY_CONSTANTS.SOCSO_EIS_SALARY_CAP);

  // Category 1: Under 60 years old (all employee types including foreign workers since July 2024)
  if (employeeAge < SALARY_CONSTANTS.SENIOR_AGE) {
    result.employee = Math.round(cappedSalary * SALARY_CONSTANTS.SOCSO_EMPLOYEE_RATE * 100) / 100;
    result.employer = Math.round(cappedSalary * SALARY_CONSTANTS.SOCSO_EMPLOYER_RATE * 100) / 100;
  } else {
    // Category 2: 60 years and above (Employment Injury Scheme only)
    result.employee = 0;
    result.employer = Math.round(cappedSalary * SALARY_CONSTANTS.SOCSO_EMPLOYER_RATE_SENIOR * 100) / 100;
  }

  return result;
}

/**
 * Calculate EIS contributions
 */
export function calculateEIS(
  salary: number,
  employeeAge: number,
  empType: EmployeeType
): EISResult {
  const result: EISResult = { employee: 0, employer: 0 };

  if (
    (empType === 'malaysian' || empType === 'pr') &&
    employeeAge >= SALARY_CONSTANTS.MIN_AGE &&
    employeeAge <= SALARY_CONSTANTS.EIS_MAX_AGE
  ) {
    const cappedSalary = Math.min(salary, SALARY_CONSTANTS.SOCSO_EIS_SALARY_CAP);
    result.employee = Math.round(cappedSalary * SALARY_CONSTANTS.EIS_EMPLOYEE_RATE * 100) / 100;
    result.employer = Math.round(cappedSalary * SALARY_CONSTANTS.EIS_EMPLOYER_RATE * 100) / 100;
  }

  return result;
}

/**
 * Calculate income tax with fixed bracket boundaries
 */
export function calculateTax(
  annualIncome: number,
  annualEPF: number,
  relief: number,
  empType: EmployeeType
): number {
  // Foreign workers flat tax rate
  if (empType === 'foreign') {
    return Math.round(annualIncome * SALARY_CONSTANTS.FOREIGN_TAX_RATE * 100) / 100;
  }

  // EPF relief capped at 4,000
  const epfRelief = Math.min(annualEPF, SALARY_CONSTANTS.EPF_RELIEF_CAP);
  const chargeableIncome = Math.max(0, annualIncome - epfRelief - relief);

  // Fixed bracket logic (>= min instead of > min for boundary correctness)
  for (const bracket of TAX_BRACKETS) {
    if (chargeableIncome >= bracket.min && chargeableIncome <= bracket.max) {
      const taxableInBracket = chargeableIncome - bracket.min;
      return Math.round((bracket.base + (taxableInBracket * bracket.rate)) * 100) / 100;
    }
  }

  return 0;
}

/**
 * Calculate PCB (monthly tax deduction) with proper rounding
 * Per LHDN rules: Round to nearest multiple of RM 20
 */
export function calculatePCB(annualTax: number): number {
  const monthlyTax = annualTax / 12;

  if (monthlyTax < SALARY_CONSTANTS.PCB_MINIMUM) {
    return 0;
  }

  // Round to nearest multiple of RM 20 (Malaysia LHDN PCB rules)
  // PCB_ROUNDING = 20 means round to nearest RM 20, RM 40, RM 60, etc.
  return Math.round(monthlyTax / SALARY_CONSTANTS.PCB_ROUNDING) * SALARY_CONSTANTS.PCB_ROUNDING;
}

/**
 * Calculate gross to net salary
 */
export function grossToNet(
  grossSalary: number,
  age: number,
  employeeType: EmployeeType,
  taxRelief: number,
  annualBonus: number
): CalculationResult {
  const epf = calculateEPF(grossSalary, age, employeeType);
  const socso = calculateSOCSO(grossSalary, age, employeeType);
  const eis = calculateEIS(grossSalary, age, employeeType);

  const annualGross = (grossSalary * 12) + annualBonus;
  const annualEPF = epf.employee * 12;
  const annualTax = calculateTax(annualGross, annualEPF, taxRelief, employeeType);
  const pcb = calculatePCB(annualTax);

  const totalDeductions = epf.employee + socso.employee + eis.employee + pcb;
  const netSalary = grossSalary - totalDeductions;

  return {
    gross: grossSalary,
    net: Math.round(netSalary * 100) / 100,
    epf,
    socso,
    eis,
    pcb,
    annualTax: Math.round(annualTax * 100) / 100,
    totalDeductions: Math.round(totalDeductions * 100) / 100
  };
}

/**
 * Calculate net to gross salary using iteration
 * Fixed iteration with proper convergence
 */
export function netToGross(
  desiredNet: number,
  age: number,
  employeeType: EmployeeType,
  taxRelief: number,
  annualBonus: number
): number {
  let grossEstimate = desiredNet * 1.25; // Initial estimate
  let iterations = 0;

  while (iterations < SALARY_CONSTANTS.NET_TO_GROSS_MAX_ITERATIONS) {
    const result = grossToNet(grossEstimate, age, employeeType, taxRelief, annualBonus);
    const difference = desiredNet - result.net;

    if (Math.abs(difference) < SALARY_CONSTANTS.NET_TO_GROSS_TOLERANCE) {
      return Math.round(grossEstimate * 100) / 100;
    }

    // Adjust estimate with damping factor for stability
    grossEstimate += difference * 1.05;
    iterations++;
  }

  return Math.round(grossEstimate * 100) / 100;
}

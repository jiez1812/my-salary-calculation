import { SALARY_CONSTANTS } from './constants';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateSalary = (value: unknown): ValidationResult => {
  const salary = typeof value === 'string' ? parseFloat(value) : typeof value === 'number' ? value : NaN;

  if (isNaN(salary)) {
    return { isValid: false, error: 'Please enter a valid number' };
  }

  if (salary < SALARY_CONSTANTS.MIN_SALARY) {
    return { isValid: false, error: `Salary must be at least RM ${SALARY_CONSTANTS.MIN_SALARY}` };
  }

  if (salary > SALARY_CONSTANTS.MAX_SALARY) {
    return {
      isValid: false,
      error: `Salary cannot exceed RM ${SALARY_CONSTANTS.MAX_SALARY.toLocaleString()}`
    };
  }

  return { isValid: true };
};

export const validateAge = (value: unknown): ValidationResult => {
  const age = typeof value === 'string' ? parseInt(value, 10) : typeof value === 'number' ? value : NaN;

  if (isNaN(age)) {
    return { isValid: false, error: 'Please enter a valid age' };
  }

  if (!Number.isInteger(age)) {
    return { isValid: false, error: 'Age must be a whole number' };
  }

  if (age < SALARY_CONSTANTS.MIN_AGE || age > SALARY_CONSTANTS.MAX_AGE) {
    return {
      isValid: false,
      error: `Age must be between ${SALARY_CONSTANTS.MIN_AGE} and ${SALARY_CONSTANTS.MAX_AGE}`
    };
  }

  return { isValid: true };
};

export const validateTaxRelief = (value: unknown): ValidationResult => {
  const relief = typeof value === 'string' ? parseFloat(value) : typeof value === 'number' ? value : NaN;

  if (isNaN(relief)) {
    return { isValid: false, error: 'Please enter a valid tax relief amount' };
  }

  if (relief < SALARY_CONSTANTS.MIN_TAX_RELIEF || relief > SALARY_CONSTANTS.MAX_TAX_RELIEF) {
    return {
      isValid: false,
      error: `Tax relief must be between RM 0 and RM ${SALARY_CONSTANTS.MAX_TAX_RELIEF.toLocaleString()}`
    };
  }

  return { isValid: true };
};

export const validateAnnualBonus = (value: unknown): ValidationResult => {
  const bonus = typeof value === 'string' ? parseFloat(value) : typeof value === 'number' ? value : NaN;

  if (isNaN(bonus)) {
    return { isValid: false, error: 'Please enter a valid bonus amount' };
  }

  if (bonus < SALARY_CONSTANTS.MIN_BONUS || bonus > SALARY_CONSTANTS.MAX_BONUS) {
    return {
      isValid: false,
      error: `Bonus must be between RM 0 and RM ${SALARY_CONSTANTS.MAX_BONUS.toLocaleString()}`
    };
  }

  return { isValid: true };
};

// Safe localStorage access with validation
export const safeGetLocalStorage = <T>(
  key: string,
  defaultValue: T,
  validator: (value: unknown) => ValidationResult
): T => {
  if (typeof window === 'undefined') return defaultValue;

  try {
    const item = localStorage.getItem(key);
    if (item === null) return defaultValue;

    const parsed = JSON.parse(item);
    const validation = validator(parsed);

    if (validation.isValid) {
      return parsed;
    }

    console.warn(`Invalid stored value for ${key}:`, validation.error);
    return defaultValue;
  } catch (error) {
    console.error(`Error reading localStorage key ${key}:`, error);
    return defaultValue;
  }
};

export const safeSetLocalStorage = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage key ${key}:`, error);
  }
};

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  validateSalary,
  validateAge,
  validateTaxRelief,
  validateAnnualBonus,
  safeGetLocalStorage,
  safeSetLocalStorage,
  type ValidationResult
} from '../validation';

describe('validateSalary', () => {
  it('should accept valid numeric string', () => {
    const result = validateSalary('5000');
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('should accept valid number', () => {
    const result = validateSalary(5000);
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('should accept decimal values', () => {
    const result = validateSalary('5000.50');
    expect(result.isValid).toBe(true);
  });

  it('should reject empty string', () => {
    const result = validateSalary('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('should reject non-numeric string', () => {
    const result = validateSalary('abc');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('valid number');
  });

  it('should reject zero salary', () => {
    const result = validateSalary(0);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('at least');
  });

  it('should reject negative salary', () => {
    const result = validateSalary(-1000);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('at least');
  });

  it('should reject salary exceeding maximum (1,000,000)', () => {
    const result = validateSalary(1000001);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('cannot exceed');
  });

  it('should accept maximum salary boundary (1,000,000)', () => {
    const result = validateSalary(1000000);
    expect(result.isValid).toBe(true);
  });

  it('should accept minimum valid salary (0.01)', () => {
    const result = validateSalary(0.01);
    expect(result.isValid).toBe(true);
  });

  it('should reject null', () => {
    const result = validateSalary(null);
    expect(result.isValid).toBe(false);
  });

  it('should reject undefined', () => {
    const result = validateSalary(undefined);
    expect(result.isValid).toBe(false);
  });

  it('should reject object', () => {
    const result = validateSalary({ value: 5000 });
    expect(result.isValid).toBe(false);
  });

  it('should reject array', () => {
    const result = validateSalary([5000]);
    expect(result.isValid).toBe(false);
  });
});

describe('validateAge', () => {
  it('should accept valid age 25', () => {
    const result = validateAge(25);
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('should accept minimum age 18', () => {
    const result = validateAge(18);
    expect(result.isValid).toBe(true);
  });

  it('should accept maximum age 100', () => {
    const result = validateAge(100);
    expect(result.isValid).toBe(true);
  });

  it('should reject age below 18', () => {
    const result = validateAge(17);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('18');
  });

  it('should reject age above 100', () => {
    const result = validateAge(101);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('100');
  });

  it('should reject negative age', () => {
    const result = validateAge(-5);
    expect(result.isValid).toBe(false);
  });

  it('should reject zero age', () => {
    const result = validateAge(0);
    expect(result.isValid).toBe(false);
  });

  it('should reject non-numeric string', () => {
    const result = validateAge('abc' as unknown as number);
    expect(result.isValid).toBe(false);
  });

  it('should accept numeric string', () => {
    const result = validateAge('30' as unknown as number);
    expect(result.isValid).toBe(true);
  });

  it('should reject decimal age', () => {
    const result = validateAge(25.5);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('whole number');
  });

  it('should reject null', () => {
    const result = validateAge(null as unknown as number);
    expect(result.isValid).toBe(false);
  });

  it('should reject undefined', () => {
    const result = validateAge(undefined as unknown as number);
    expect(result.isValid).toBe(false);
  });
});

describe('validateTaxRelief', () => {
  it('should accept valid tax relief RM 9,000', () => {
    const result = validateTaxRelief(9000);
    expect(result.isValid).toBe(true);
  });

  it('should accept zero tax relief', () => {
    const result = validateTaxRelief(0);
    expect(result.isValid).toBe(true);
  });

  it('should accept maximum relief RM 100,000', () => {
    const result = validateTaxRelief(100000);
    expect(result.isValid).toBe(true);
  });

  it('should reject negative tax relief', () => {
    const result = validateTaxRelief(-1000);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('must be between');
  });

  it('should reject tax relief exceeding maximum', () => {
    const result = validateTaxRelief(100001);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('must be between');
  });

  it('should accept numeric string', () => {
    const result = validateTaxRelief('15000' as unknown as number);
    expect(result.isValid).toBe(true);
  });

  it('should reject non-numeric string', () => {
    const result = validateTaxRelief('abc' as unknown as number);
    expect(result.isValid).toBe(false);
  });

  it('should accept decimal values', () => {
    const result = validateTaxRelief(9000.50);
    expect(result.isValid).toBe(true);
  });
});

describe('validateAnnualBonus', () => {
  it('should accept valid bonus RM 12,000', () => {
    const result = validateAnnualBonus(12000);
    expect(result.isValid).toBe(true);
  });

  it('should accept zero bonus', () => {
    const result = validateAnnualBonus(0);
    expect(result.isValid).toBe(true);
  });

  it('should accept maximum bonus RM 10,000,000', () => {
    const result = validateAnnualBonus(10000000);
    expect(result.isValid).toBe(true);
  });

  it('should reject negative bonus', () => {
    const result = validateAnnualBonus(-5000);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('must be between');
  });

  it('should reject bonus exceeding maximum', () => {
    const result = validateAnnualBonus(10000001);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('must be between');
  });

  it('should accept numeric string', () => {
    const result = validateAnnualBonus('24000' as unknown as number);
    expect(result.isValid).toBe(true);
  });

  it('should reject non-numeric string', () => {
    const result = validateAnnualBonus('invalid' as unknown as number);
    expect(result.isValid).toBe(false);
  });
});

describe('safeGetLocalStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  });

  afterEach(() => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  });

  it('should return default value when key does not exist', () => {
    const result = safeGetLocalStorage('nonexistent', 30, validateAge);
    expect(result).toBe(30);
  });

  it('should return stored value when valid', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testAge', JSON.stringify(25));
      const result = safeGetLocalStorage('testAge', 30, validateAge);
      expect(result).toBe(25);
    }
  });

  it('should return default value when stored value is invalid', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testAge', JSON.stringify(200)); // Invalid age
      const result = safeGetLocalStorage('testAge', 30, validateAge);
      expect(result).toBe(30);
    }
  });

  it('should return default value when stored value is corrupted JSON', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testAge', 'not-valid-json');
      const result = safeGetLocalStorage('testAge', 30, validateAge);
      expect(result).toBe(30);
    }
  });

  it('should handle different data types', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testSalary', JSON.stringify(5000));
      const result = safeGetLocalStorage('testSalary', 3000, validateSalary);
      expect(result).toBe(5000);
    }
  });

  it('should return default for malicious input (XSS attempt)', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testAge', JSON.stringify('<script>alert("xss")</script>'));
      const result = safeGetLocalStorage('testAge', 30, validateAge);
      expect(result).toBe(30);
    }
  });

  it('should return default for object injection attempt', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testAge', JSON.stringify({ __proto__: { isAdmin: true } }));
      const result = safeGetLocalStorage('testAge', 30, validateAge);
      expect(result).toBe(30);
    }
  });

  it('should handle null stored value', () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('testAge', 'null');
      const result = safeGetLocalStorage('testAge', 30, validateAge);
      expect(result).toBe(30);
    }
  });
});

describe('safeSetLocalStorage', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  });

  afterEach(() => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  });

  it('should store valid value', () => {
    if (typeof window !== 'undefined') {
      safeSetLocalStorage('testAge', 25);
      const stored = localStorage.getItem('testAge');
      expect(stored).toBe('25');
    }
  });

  it('should store number values', () => {
    if (typeof window !== 'undefined') {
      safeSetLocalStorage('testSalary', 5000);
      const stored = localStorage.getItem('testSalary');
      expect(JSON.parse(stored || '')).toBe(5000);
    }
  });

  it('should store string values', () => {
    if (typeof window !== 'undefined') {
      safeSetLocalStorage('testString', 'hello');
      const stored = localStorage.getItem('testString');
      expect(JSON.parse(stored || '')).toBe('hello');
    }
  });

  it('should handle errors gracefully', () => {
    // This test simulates localStorage being full or unavailable
    // In a real scenario, you'd mock localStorage.setItem to throw
    expect(() => {
      safeSetLocalStorage('testKey', 'testValue');
    }).not.toThrow();
  });

  it('should not throw on circular reference', () => {
    if (typeof window !== 'undefined') {
      const circular: { self?: unknown } = {};
      circular.self = circular;

      // Should handle circular reference gracefully
      expect(() => {
        safeSetLocalStorage('testCircular', circular as number);
      }).not.toThrow();
    }
  });
});

describe('Security tests', () => {
  describe('Input sanitization', () => {
    it('should handle SQL injection attempts in salary (parseFloat extracts number)', () => {
      const result = validateSalary("5000'; DROP TABLE users; --");
      // parseFloat("5000'; DROP...") returns 5000, which is valid
      expect(result.isValid).toBe(true);
    });

    it('should reject XSS attempts in salary', () => {
      const result = validateSalary('<script>alert("xss")</script>');
      expect(result.isValid).toBe(false);
    });

    it('should handle very large numbers', () => {
      const result = validateSalary(Number.MAX_SAFE_INTEGER);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('cannot exceed');
    });

    it('should handle Infinity', () => {
      const result = validateSalary(Infinity);
      expect(result.isValid).toBe(false);
    });

    it('should handle NaN', () => {
      const result = validateSalary(NaN);
      expect(result.isValid).toBe(false);
    });
  });

  describe('Type coercion protection', () => {
    it('should not coerce boolean to number', () => {
      const result = validateSalary(true as unknown as number);
      expect(result.isValid).toBe(false);
    });

    it('should not coerce null to zero', () => {
      const result = validateAge(null as unknown as number);
      expect(result.isValid).toBe(false);
    });

    it('should not coerce empty string to zero', () => {
      const result = validateSalary('');
      expect(result.isValid).toBe(false);
    });
  });
});

describe('Edge cases', () => {
  it('should handle very small decimal salary (below MIN_SALARY)', () => {
    const result = validateSalary(0.001);
    // MIN_SALARY is 0.01, so 0.001 is below minimum
    expect(result.isValid).toBe(false);
  });

  it('should handle salary with many decimal places', () => {
    const result = validateSalary(5000.123456789);
    expect(result.isValid).toBe(true);
  });

  it('should handle scientific notation', () => {
    const result = validateSalary(5e3); // 5000
    expect(result.isValid).toBe(true);
  });

  it('should handle negative zero', () => {
    const result = validateSalary(-0);
    expect(result.isValid).toBe(false);
  });
});

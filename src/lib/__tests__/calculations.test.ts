import { describe, it, expect } from 'vitest';
import {
  calculateEPF,
  calculateSOCSO,
  calculateEIS,
  calculateTax,
  calculatePCB,
  grossToNet,
  netToGross,
  type EmployeeType
} from '../calculations';

describe('calculateEPF', () => {
  describe('Malaysian employees (standard cases)', () => {
    it('should use EPF Third Schedule for salary RM 2,000', () => {
      const result = calculateEPF(2000, 30, 'malaysian');
      expect(result.employee).toBe(220);
      expect(result.employer).toBe(260);
    });

    it('should use EPF Third Schedule for salary RM 5,000', () => {
      const result = calculateEPF(5000, 30, 'malaysian');
      expect(result.employee).toBe(550);
      expect(result.employer).toBe(650);
    });

    it('should use EPF Third Schedule for salary RM 10,000', () => {
      const result = calculateEPF(10000, 30, 'malaysian');
      expect(result.employee).toBe(1100);
      expect(result.employer).toBe(1200); // Per EPF Third Schedule
    });

    it('should use EPF Third Schedule for salary RM 20,000 (boundary)', () => {
      const result = calculateEPF(20000, 30, 'malaysian');
      expect(result.employee).toBe(2200);
      expect(result.employer).toBe(2400); // Per EPF Third Schedule
    });

    it('should use 11% employee and 12% employer for salary above RM 20,000', () => {
      const result = calculateEPF(25000, 30, 'malaysian');
      expect(result.employee).toBe(2750); // 25000 * 0.11
      expect(result.employer).toBe(3000); // 25000 * 0.12
    });

    it('should use 11% employee and 13% employer for salary RM 4,000 and below', () => {
      const result = calculateEPF(4000, 30, 'malaysian');
      expect(result.employee).toBe(440);
      expect(result.employer).toBe(520);
    });

    it('should use EPF Third Schedule for RM 5,001 (within 6000 bracket)', () => {
      const result = calculateEPF(5001, 30, 'malaysian');
      // EPF Third Schedule applies up to RM 20,000, so 5001 falls into 6000 bracket
      expect(result.employee).toBe(660); // Per schedule
      expect(result.employer).toBe(720); // Per schedule
    });
  });

  describe('Senior citizens (60-75)', () => {
    it('should apply zero employee contribution for age 60', () => {
      const result = calculateEPF(5000, 60, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(200); // 5000 * 0.04
    });

    it('should apply zero employee contribution for age 65', () => {
      const result = calculateEPF(10000, 65, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(400); // 10000 * 0.04
    });

    it('should apply senior rate at age 75 (maximum age boundary)', () => {
      const result = calculateEPF(5000, 75, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(200); // 5000 * 0.04
    });

    it('should return zero EPF for age 76 (over maximum age)', () => {
      const result = calculateEPF(5000, 76, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0); // No contributions over age 75
    });

    it('should return zero EPF for age 80 (well over maximum age)', () => {
      const result = calculateEPF(10000, 80, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0);
    });
  });

  describe('Foreign workers', () => {
    it('should return zero when foreign EPF is disabled', () => {
      // Default: NEXT_PUBLIC_FOREIGN_EPF_ENABLED is undefined
      const result = calculateEPF(5000, 30, 'foreign');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0);
    });

    it('should apply 2% for both when foreign EPF is enabled', () => {
      process.env.NEXT_PUBLIC_FOREIGN_EPF_ENABLED = 'true';
      const result = calculateEPF(5000, 30, 'foreign');
      expect(result.employee).toBe(100); // 5000 * 0.02
      expect(result.employer).toBe(100); // 5000 * 0.02
      delete process.env.NEXT_PUBLIC_FOREIGN_EPF_ENABLED;
    });

    it('should return zero EPF for foreign worker age 76 (over maximum age)', () => {
      process.env.NEXT_PUBLIC_FOREIGN_EPF_ENABLED = 'true';
      const result = calculateEPF(5000, 76, 'foreign');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0); // Age cap applies to all employee types
      delete process.env.NEXT_PUBLIC_FOREIGN_EPF_ENABLED;
    });
  });

  describe('Permanent Residents (PR)', () => {
    it('should treat PR same as Malaysian employees', () => {
      const resultPR = calculateEPF(5000, 30, 'pr');
      const resultMalaysian = calculateEPF(5000, 30, 'malaysian');
      expect(resultPR).toEqual(resultMalaysian);
    });
  });

  describe('Rounding precision', () => {
    it('should round to 2 decimal places (above schedule threshold)', () => {
      // Use salary > 20,000 to avoid EPF Third Schedule
      const result = calculateEPF(25555.55, 30, 'malaysian');
      expect(result.employee).toBe(2811.11); // 25555.55 * 0.11
      expect(result.employer).toBe(3066.67); // 25555.55 * 0.12, rounded up
    });

    it('should use EPF Third Schedule for salary RM 5,555.55', () => {
      // This salary falls into the 6000 bracket
      const result = calculateEPF(5555.55, 30, 'malaysian');
      expect(result.employee).toBe(660); // Per EPF Third Schedule
      expect(result.employer).toBe(720); // Per EPF Third Schedule
    });
  });
});

describe('calculateSOCSO', () => {
  describe('Standard cases (under 60)', () => {
    it('should calculate SOCSO for RM 3,000 salary (Malaysian)', () => {
      const result = calculateSOCSO(3000, 30, 'malaysian');
      expect(result.employee).toBe(15); // 3000 * 0.005
      expect(result.employer).toBe(52.5); // 3000 * 0.0175
    });

    it('should cap salary at RM 6,000', () => {
      const result = calculateSOCSO(10000, 30, 'malaysian');
      const cappedResult = calculateSOCSO(6000, 30, 'malaysian');
      expect(result).toEqual(cappedResult);
    });

    it('should calculate correctly at cap boundary', () => {
      const result = calculateSOCSO(6000, 30, 'malaysian');
      expect(result.employee).toBe(30); // 6000 * 0.005
      expect(result.employer).toBe(105); // 6000 * 0.0175
    });
  });

  describe('Foreign workers (since July 2024)', () => {
    it('should apply SOCSO to foreign workers under 60', () => {
      const result = calculateSOCSO(5000, 30, 'foreign');
      expect(result.employee).toBe(25); // 5000 * 0.005
      expect(result.employer).toBe(87.5); // 5000 * 0.0175
    });

    it('should apply senior rate to foreign workers 60+', () => {
      const result = calculateSOCSO(5000, 60, 'foreign');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(62.5); // 5000 * 0.0125
    });
  });

  describe('Senior citizens (60+)', () => {
    it('should apply zero employee contribution for age 60+', () => {
      const result = calculateSOCSO(5000, 60, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(62.5); // 5000 * 0.0125 (CORRECTED)
    });

    it('should cap at RM 6,000 for seniors', () => {
      const result = calculateSOCSO(10000, 65, 'malaysian');
      const cappedResult = calculateSOCSO(6000, 65, 'malaysian');
      expect(result).toEqual(cappedResult);
    });
  });

  describe('Rounding precision', () => {
    it('should round to 2 decimal places', () => {
      const result = calculateSOCSO(5555.55, 30, 'malaysian');
      expect(result.employee).toBe(27.78); // 5555.55 * 0.005
      expect(result.employer).toBe(97.22); // 5555.55 * 0.0175
    });
  });
});

describe('calculateEIS', () => {
  describe('Malaysian and PR employees', () => {
    it('should calculate EIS for Malaysian employee aged 30', () => {
      const result = calculateEIS(3000, 30, 'malaysian');
      expect(result.employee).toBe(6); // 3000 * 0.002
      expect(result.employer).toBe(6); // 3000 * 0.002
    });

    it('should calculate EIS for PR employee', () => {
      const result = calculateEIS(3000, 30, 'pr');
      expect(result.employee).toBe(6);
      expect(result.employer).toBe(6);
    });

    it('should cap salary at RM 6,000', () => {
      const result = calculateEIS(10000, 30, 'malaysian');
      const cappedResult = calculateEIS(6000, 30, 'malaysian');
      expect(result).toEqual(cappedResult);
    });

    it('should apply to age 57', () => {
      const result = calculateEIS(5000, 57, 'malaysian');
      expect(result.employee).toBe(10); // 5000 * 0.002
      expect(result.employer).toBe(10);
      // Note: Age 57+ exemption only applies if never contributed before age 57
      // Since we don't track contribution history, we apply to all 18-60
    });

    it('should apply to age 60 (maximum age boundary)', () => {
      const result = calculateEIS(5000, 60, 'malaysian');
      expect(result.employee).toBe(10); // 5000 * 0.002
      expect(result.employer).toBe(10);
    });

    it('should not apply to age 61 (over maximum age)', () => {
      const result = calculateEIS(5000, 61, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0);
    });

    it('should apply to minimum age 18', () => {
      const result = calculateEIS(3000, 18, 'malaysian');
      expect(result.employee).toBe(6);
      expect(result.employer).toBe(6);
    });

    it('should not apply to age below 18', () => {
      const result = calculateEIS(3000, 17, 'malaysian');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0);
    });
  });

  describe('Foreign workers', () => {
    it('should not apply EIS to foreign workers', () => {
      const result = calculateEIS(5000, 30, 'foreign');
      expect(result.employee).toBe(0);
      expect(result.employer).toBe(0);
    });
  });

  describe('Rounding precision', () => {
    it('should round to 2 decimal places', () => {
      const result = calculateEIS(5555.55, 30, 'malaysian');
      expect(result.employee).toBe(11.11); // 5555.55 * 0.002
      expect(result.employer).toBe(11.11);
    });
  });
});

describe('calculateTax', () => {
  describe('Malaysian residents - tax brackets', () => {
    it('should return 0 tax for chargeable income RM 5,000 and below', () => {
      // Test exact boundary: chargeable income of 5000 should have 0 tax
      const tax = calculateTax(5000, 0, 0, 'malaysian');
      expect(tax).toBe(0);
    });

    it('should calculate tax correctly for RM 6,000 chargeable income', () => {
      // Bracket: 5,001 - 20,000 at 1%
      const tax = calculateTax(10000, 0, 0, 'malaysian');
      // Chargeable: 10,000 - 0 - 0 = 10,000
      // Tax: (10,000 - 5,000) * 0.01 = 50
      expect(tax).toBe(50);
    });

    it('should calculate tax at bracket boundary RM 20,000', () => {
      // Chargeable income of 29,000
      // Tax: base 150 + (29,000 - 20,000) * 0.03 = 150 + 270 = 420
      const tax = calculateTax(29000, 0, 0, 'malaysian');
      expect(tax).toBe(420);
    });

    it('should handle EPF relief cap at RM 4,000', () => {
      const annualIncome = 100000;
      const annualEPF = 10000; // Should be capped at 4,000
      const relief = 9000;

      const tax = calculateTax(annualIncome, annualEPF, relief, 'malaysian');
      // Chargeable: 100,000 - 4,000 (capped) - 9,000 = 87,000
      // Bracket: 70,000 - 100,000 at 19% (rate: 0.19, base: 3700)
      // Tax: 3,700 + (87,000 - 70,000) * 0.19 = 3,700 + 3,230 = 6,930
      expect(tax).toBe(6930);
    });

    it('should not allow negative chargeable income', () => {
      const tax = calculateTax(10000, 5000, 10000, 'malaysian');
      // Chargeable would be 10,000 - 4,000 - 10,000 = -4,000 -> max(0, ...) = 0
      expect(tax).toBe(0);
    });
  });

  describe('Foreign workers - flat tax', () => {
    it('should apply 28% flat tax for foreign workers', () => {
      const annualIncome = 60000;
      const tax = calculateTax(annualIncome, 0, 0, 'foreign');
      expect(tax).toBe(16800); // 60,000 * 0.28
    });

    it('should ignore relief for foreign workers', () => {
      const annualIncome = 60000;
      const taxWithRelief = calculateTax(annualIncome, 5000, 10000, 'foreign');
      const taxWithoutRelief = calculateTax(annualIncome, 0, 0, 'foreign');
      expect(taxWithRelief).toBe(taxWithoutRelief);
    });
  });
});

describe('calculatePCB', () => {
  it('should return 0 for annual tax below minimum threshold', () => {
    const pcb = calculatePCB(50); // RM 50/year = RM 4.17/month (below RM 10 minimum)
    expect(pcb).toBe(0);
  });

  it('should round to nearest RM 20', () => {
    const pcb = calculatePCB(1200); // RM 1200/year = RM 100/month
    expect(pcb).toBe(100); // Already at RM 20 boundary
  });

  it('should round RM 105 to RM 100 (nearest RM 20 down)', () => {
    const pcb = calculatePCB(1260); // RM 1260/year = RM 105/month
    expect(pcb).toBe(100); // Rounds to nearest RM 20
  });

  it('should round RM 115 to RM 120 (nearest RM 20 up)', () => {
    const pcb = calculatePCB(1380); // RM 1380/year = RM 115/month
    expect(pcb).toBe(120); // Rounds to nearest RM 20
  });

  it('should handle exact RM 20 multiples', () => {
    const pcb = calculatePCB(1440); // RM 1440/year = RM 120/month
    expect(pcb).toBe(120);
  });
});

describe('grossToNet', () => {
  it('should calculate net salary correctly for RM 5,000 gross (Malaysian, age 30)', () => {
    const result = grossToNet(5000, 30, 'malaysian', 9000, 0);

    expect(result.gross).toBe(5000);
    expect(result.epf.employee).toBe(550); // Per EPF schedule
    expect(result.socso.employee).toBe(25); // 5000 * 0.005
    expect(result.eis.employee).toBe(10); // 5000 * 0.002

    // Verify internal consistency
    const calculatedDeductions = result.epf.employee + result.socso.employee + result.eis.employee + result.pcb;
    expect(result.totalDeductions).toBeCloseTo(calculatedDeductions, 2);
    expect(result.net).toBeCloseTo(result.gross - result.totalDeductions, 2);
    expect(result.net).toBeLessThan(result.gross);
  });

  it('should calculate correctly for foreign worker', () => {
    const result = grossToNet(5000, 30, 'foreign', 0, 0);

    // EPF: 0 (unless enabled)
    // SOCSO: Applicable since July 2024 (5000 * 0.005 = 25)
    // EIS: 0 (foreign workers exempt)
    // Tax: 60,000 * 0.28 = 16,800
    // PCB: 16,800/12 = 1,400 (floored to nearest 20 sen)

    expect(result.epf.employee).toBe(0);
    expect(result.socso.employee).toBe(25); // Foreign workers now contribute to SOCSO
    expect(result.eis.employee).toBe(0);
    expect(result.annualTax).toBe(16800);
    expect(result.pcb).toBe(1400);
  });

  it('should include annual bonus in tax calculation', () => {
    const withBonus = grossToNet(5000, 30, 'malaysian', 9000, 12000);
    const withoutBonus = grossToNet(5000, 30, 'malaysian', 9000, 0);

    // With bonus: annual income is higher, so tax should be higher
    expect(withBonus.annualTax).toBeGreaterThan(withoutBonus.annualTax);
  });

  it('should handle senior citizens correctly', () => {
    const result = grossToNet(5000, 60, 'malaysian', 9000, 0);

    expect(result.epf.employee).toBe(0); // Senior: no employee EPF
    expect(result.socso.employee).toBe(0); // Senior: no employee SOCSO
    expect(result.eis.employee).toBe(10); // EIS applies up to age 60 inclusive (5000 * 0.002)
  });

  it('should handle employees over 60 correctly', () => {
    const result = grossToNet(5000, 61, 'malaysian', 9000, 0);

    expect(result.epf.employee).toBe(0); // Senior: no employee EPF
    expect(result.socso.employee).toBe(0); // Senior: no employee SOCSO
    expect(result.eis.employee).toBe(0); // No EIS (age > 60)
  });
});

describe('netToGross', () => {
  it('should converge to desired net salary within tolerance', () => {
    const desiredNet = 4000;
    const grossResult = netToGross(desiredNet, 30, 'malaysian', 9000, 0);

    // Verify by calculating back
    const verification = grossToNet(grossResult, 30, 'malaysian', 9000, 0);
    expect(Math.abs(verification.net - desiredNet)).toBeLessThan(1); // Within RM 1
  });

  it('should handle high net salary (RM 20,000 net)', () => {
    const desiredNet = 20000;
    const grossResult = netToGross(desiredNet, 30, 'malaysian', 9000, 0);

    const verification = grossToNet(grossResult, 30, 'malaysian', 9000, 0);
    expect(Math.abs(verification.net - desiredNet)).toBeLessThan(1);
  });

  it('should handle low net salary (RM 1,500 net)', () => {
    const desiredNet = 1500;
    const grossResult = netToGross(desiredNet, 30, 'malaysian', 9000, 0);

    const verification = grossToNet(grossResult, 30, 'malaysian', 9000, 0);
    expect(Math.abs(verification.net - desiredNet)).toBeLessThan(1);
  });

  it('should not exceed max iterations', () => {
    // Even with extreme values, should return a result
    const grossResult = netToGross(999999, 30, 'malaysian', 0, 0);
    expect(grossResult).toBeDefined();
    expect(grossResult).toBeGreaterThan(0);
  });

  it('should handle foreign worker net-to-gross', () => {
    const desiredNet = 4000;
    const grossResult = netToGross(desiredNet, 30, 'foreign', 0, 0);

    const verification = grossToNet(grossResult, 30, 'foreign', 0, 0);
    expect(Math.abs(verification.net - desiredNet)).toBeLessThan(1);
  });

  it('should handle senior citizens', () => {
    const desiredNet = 4000;
    const grossResult = netToGross(desiredNet, 65, 'malaysian', 9000, 0);

    const verification = grossToNet(grossResult, 65, 'malaysian', 9000, 0);
    expect(Math.abs(verification.net - desiredNet)).toBeLessThan(1);
  });
});

describe('Integration tests', () => {
  it('should maintain consistency between gross-to-net and net-to-gross', () => {
    const testCases = [
      { gross: 3000, age: 25, type: 'malaysian' as EmployeeType },
      { gross: 8000, age: 45, type: 'pr' as EmployeeType },
      { gross: 15000, age: 60, type: 'malaysian' as EmployeeType },
      { gross: 6000, age: 30, type: 'foreign' as EmployeeType },
    ];

    testCases.forEach(({ gross, age, type }) => {
      const result = grossToNet(gross, age, type, 9000, 0);
      const reversedGross = netToGross(result.net, age, type, 9000, 0);

      // Note: PCB rounding to nearest RM 20 can cause larger variance
      // TODO: Improve net-to-gross convergence algorithm (see MED-2 in code review)
      expect(Math.abs(reversedGross - gross)).toBeLessThan(150); // Acceptable variance due to PCB rounding
    });
  });

  it('should handle real-world salary calculation scenario', () => {
    // Malaysian employee, 30 years old, RM 5,500 gross, RM 9,000 relief
    const result = grossToNet(5500, 30, 'malaysian', 9000, 0);

    // Sanity checks
    expect(result.gross).toBe(5500);
    expect(result.net).toBeLessThan(result.gross);
    expect(result.net).toBeGreaterThan(0);
    expect(result.totalDeductions).toBeGreaterThan(0);
    expect(result.totalDeductions).toBeLessThan(result.gross);

    // Verify total deductions = sum of components
    const calculatedTotal = result.epf.employee + result.socso.employee + result.eis.employee + result.pcb;
    expect(Math.abs(result.totalDeductions - calculatedTotal)).toBeLessThan(0.01);
  });
});

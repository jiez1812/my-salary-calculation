'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import Flag from 'react-world-flags';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';
import ConfirmModal from './ConfirmModal';
import BuyMeCoffee from './BuyMeCoffee';
import styles from './SalaryCalculator.module.css';
import {
  grossToNet,
  netToGross,
  type CalculationResult
} from '@/lib/calculations';
import { EmployeeType, CalculationMode, SALARY_CONSTANTS } from '@/lib/constants';
import {
  validateSalary,
  validateAge,
  validateTaxRelief,
  validateAnnualBonus,
  safeGetLocalStorage,
  safeSetLocalStorage
} from '@/lib/validation';

export default function SalaryCalculator() {
  const t = useTranslations();
  const [mode, setMode] = useState<CalculationMode>('gross-to-net');
  const [salaryInput, setSalaryInput] = useState<string>('');
  const [employeeType, setEmployeeType] = useState<EmployeeType>('malaysian');
  const [age, setAge] = useState<number>(30);
  const [taxRelief, setTaxRelief] = useState<number>(9000);
  const [annualBonus, setAnnualBonus] = useState<number>(0);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [salaryError, setSalaryError] = useState<string>('');
  const [ageError, setAgeError] = useState<string>('');

  // CRITICAL-2 FIX: Safe localStorage loading with validation
  useEffect(() => {
    const savedAge = safeGetLocalStorage('savedAge', 30, validateAge);
    const savedTaxRelief = safeGetLocalStorage('savedTaxRelief', 9000, validateTaxRelief);
    const savedAnnualBonus = safeGetLocalStorage('savedAnnualBonus', 0, validateAnnualBonus);

    setAge(savedAge);
    setTaxRelief(savedTaxRelief);
    setAnnualBonus(savedAnnualBonus);
  }, []);

  // CRITICAL-2 & HIGH-4 FIX: Debounced localStorage save
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      safeSetLocalStorage('savedAge', age);
      safeSetLocalStorage('savedTaxRelief', taxRelief);
      safeSetLocalStorage('savedAnnualBonus', annualBonus);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [age, taxRelief, annualBonus]);

  const handleResetClick = () => {
    setShowResetModal(true);
  };

  const handleResetConfirm = () => {
    // Clear localStorage (excluding theme which is now handled by ThemeProvider)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('savedAge');
      localStorage.removeItem('savedTaxRelief');
      localStorage.removeItem('savedAnnualBonus');
    }

    // Reset to defaults
    setAge(30);
    setTaxRelief(9000);
    setAnnualBonus(0);
    setSalaryInput('');
    setEmployeeType('malaysian');
    setResult(null);
    setShowResults(false);
    setSalaryError('');
    setAgeError('');

    setShowResetModal(false);
  };

  const handleResetCancel = () => {
    setShowResetModal(false);
  };

  // CRITICAL-3 FIX: Comprehensive input validation
  const handleCalculate = useCallback(() => {
    // Reset errors
    setSalaryError('');
    setAgeError('');

    // Validate salary
    const salaryValidation = validateSalary(salaryInput);
    if (!salaryValidation.isValid) {
      setSalaryError(salaryValidation.error || t('validation.invalidSalary'));
      return;
    }

    // Validate age
    const ageValidation = validateAge(age);
    if (!ageValidation.isValid) {
      setAgeError(ageValidation.error || 'Invalid age');
      return;
    }

    // Validate tax relief
    const taxReliefValidation = validateTaxRelief(taxRelief);
    if (!taxReliefValidation.isValid) {
      setSalaryError(taxReliefValidation.error || 'Invalid tax relief');
      return;
    }

    // Validate annual bonus
    const bonusValidation = validateAnnualBonus(annualBonus);
    if (!bonusValidation.isValid) {
      setSalaryError(bonusValidation.error || 'Invalid bonus');
      return;
    }

    const salary = parseFloat(salaryInput);
    let grossSalary: number;

    if (mode === 'gross-to-net') {
      grossSalary = salary;
    } else {
      grossSalary = netToGross(salary, age, employeeType, taxRelief, annualBonus);
    }

    const calculationResult = grossToNet(grossSalary, age, employeeType, taxRelief, annualBonus);
    setResult(calculationResult);
    setShowResults(true);
  }, [salaryInput, mode, age, employeeType, taxRelief, annualBonus, t]);

  // CRITICAL-4 FIX: Debounced calculation trigger (optional)
  // const debouncedCalculate = useMemo(
  //   () => debounce(handleCalculate, 300),
  //   [handleCalculate]
  // );

  // Handle age change with validation
  const handleAgeChange = (value: string) => {
    const newAge = parseInt(value, 10);
    if (!isNaN(newAge)) {
      setAge(newAge);
      const validation = validateAge(newAge);
      if (!validation.isValid) {
        setAgeError(validation.error || '');
      } else {
        setAgeError('');
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <Flag code="MY" style={{ width: '40px', height: '30px', marginRight: '12px', verticalAlign: 'middle' }} />
          {t('title')}
        </h1>
        <div className={styles.headerControls}>
          <LanguageSelector />
          <ThemeToggle />
        </div>
        <MobileMenu />
      </div>
      <p className={styles.subtitle}>{t('subtitle')}</p>

      <div className={styles.calculatorCard}>
        <div className={styles.modeSelector}>
          <button
            className={`${styles.modeBtn} ${mode === 'gross-to-net' ? styles.active : ''}`}
            onClick={() => {
              setMode('gross-to-net');
              setSalaryInput('');
              setResult(null);
              setShowResults(false);
              setSalaryError('');
            }}
          >
            {t('mode.grossToNet')}
          </button>
          <button
            className={`${styles.modeBtn} ${mode === 'net-to-gross' ? styles.active : ''}`}
            onClick={() => {
              setMode('net-to-gross');
              setSalaryInput('');
              setResult(null);
              setShowResults(false);
              setSalaryError('');
            }}
          >
            {t('mode.netToGross')}
          </button>
        </div>

        <div className={styles.inputSection}>
          <div className={styles.inputRow}>
            <div className={styles.inputGroup}>
              <label>
                {mode === 'gross-to-net' ? t('input.grossSalary') : t('input.desiredNet')}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={salaryInput}
                onChange={(e) => {
                  setSalaryInput(e.target.value);
                  setSalaryError('');
                }}
                placeholder={t('input.enterAmount')}
                className={salaryError ? styles.inputError : ''}
                aria-label={mode === 'gross-to-net' ? 'Gross Salary' : 'Desired Net Salary'}
              />
              {salaryError && <span className={styles.errorMessage}>{salaryError}</span>}
            </div>

            <div className={styles.inputGroup}>
              <label>{t('input.employeeType')}</label>
              <select
                value={employeeType}
                onChange={(e) => setEmployeeType(e.target.value as EmployeeType)}
                aria-label="Employee Type"
              >
                <option value="malaysian">{t('input.malaysian')}</option>
                <option value="pr">{t('input.pr')}</option>
                <option value="foreign">{t('input.foreign')}</option>
              </select>
            </div>
          </div>

          <div className={styles.inputRow}>
            <div className={styles.inputGroup}>
              <label>{t('input.age')}</label>
              <input
                type="text"
                inputMode="numeric"
                value={age}
                onChange={(e) => handleAgeChange(e.target.value)}
                placeholder={t('input.enterAge')}
                className={ageError ? styles.inputError : ''}
                aria-label="Age"
              />
              {ageError && <span className={styles.errorMessage}>{ageError}</span>}
            </div>

            <div className={styles.inputGroup}>
              <label>{t('input.taxRelief')}</label>
              <input
                type="text"
                inputMode="decimal"
                value={taxRelief}
                onChange={(e) => setTaxRelief(parseFloat(e.target.value) || 0)}
                placeholder={t('input.taxReliefDefault')}
                aria-label="Tax Relief"
              />
            </div>
          </div>

          <div className={styles.inputRow}>
            <div className={styles.inputGroup}>
              <label>{t('input.annualBonus')}</label>
              <input
                type="text"
                inputMode="decimal"
                value={annualBonus}
                onChange={(e) => setAnnualBonus(parseFloat(e.target.value) || 0)}
                placeholder={t('input.optional')}
                aria-label="Annual Bonus"
              />
            </div>

            <div className={styles.inputGroup}>
              {/* Spacer for layout consistency */}
            </div>
          </div>
        </div>

        <div className={styles.buttonGroup}>
          <button className={styles.calculateBtn} onClick={handleCalculate}>
            {t('button.calculate')}
          </button>
          <button className={styles.resetBtn} onClick={handleResetClick}>
            {t('button.reset')}
          </button>
        </div>

        {showResults && result && (
          <div className={styles.results}>
            <div className={styles.resultGrid}>
              <div className={styles.resultCard}>
                <h3>{t('results.monthlyDeductions')}</h3>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.epfEmployee')}</span>
                  <span className={styles.deductionValue}>RM {result.epf.employee.toFixed(2)}</span>
                </div>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.socsoEmployee')}</span>
                  <span className={styles.deductionValue}>RM {result.socso.employee.toFixed(2)}</span>
                </div>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.eisEmployee')}</span>
                  <span className={styles.deductionValue}>RM {result.eis.employee.toFixed(2)}</span>
                </div>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.pcb')}</span>
                  <span className={styles.deductionValue}>RM {result.pcb.toFixed(2)}</span>
                </div>
                <div className={styles.totalRow}>
                  <span className={styles.totalLabel}>{t('results.totalDeductions')}</span>
                  <span className={styles.totalValue}>RM {result.totalDeductions.toFixed(2)}</span>
                </div>
              </div>

              <div className={styles.resultCard}>
                <h3>{t('results.employerContributions')}</h3>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.epfEmployer')}</span>
                  <span className={styles.deductionValue}>RM {result.epf.employer.toFixed(2)}</span>
                </div>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.socsoEmployer')}</span>
                  <span className={styles.deductionValue}>RM {result.socso.employer.toFixed(2)}</span>
                </div>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.eisEmployer')}</span>
                  <span className={styles.deductionValue}>RM {result.eis.employer.toFixed(2)}</span>
                </div>
                <div className={styles.deductionItem}>
                  <span className={styles.deductionLabel}>{t('results.hrdf')}</span>
                  <span className={styles.deductionValue}>RM {(result.gross * SALARY_CONSTANTS.HRDF_RATE).toFixed(2)}</span>
                </div>
                <div className={styles.totalRow}>
                  <span className={styles.totalLabel}>{t('results.totalEmployerCost')}</span>
                  <span className={styles.totalValue}>
                    RM {(result.epf.employer + result.socso.employer + result.eis.employer + (result.gross * SALARY_CONSTANTS.HRDF_RATE)).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.breakdownSection}>
              <h2 className={styles.breakdownTitle}>{t('results.salarySummary')}</h2>
              <div className={styles.resultGrid}>
                <div className={styles.resultCard}>
                  <div className={styles.deductionItem}>
                    <span className={styles.deductionLabel}>{t('results.grossMonthlySalary')}</span>
                    <span className={styles.deductionValue}>RM {result.gross.toFixed(2)}</span>
                  </div>
                  <div className={styles.deductionItem}>
                    <span className={styles.deductionLabel}>{t('results.netMonthlySalary')}</span>
                    <span className={`${styles.deductionValue} ${styles.netHighlight}`}>
                      RM {result.net.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.deductionItem}>
                    <span className={styles.deductionLabel}>{t('results.annualGrossIncome')}</span>
                    <span className={styles.deductionValue}>RM {(result.gross * 12).toFixed(2)}</span>
                  </div>
                  <div className={styles.deductionItem}>
                    <span className={styles.deductionLabel}>{t('results.annualNetIncome')}</span>
                    <span className={styles.deductionValue}>RM {(result.net * 12).toFixed(2)}</span>
                  </div>
                </div>

                <div className={styles.resultCard}>
                  <h3>{t('results.epfAccountAllocation')}</h3>
                  <div className={styles.epfAccounts}>
                    <div className={styles.epfAccount}>
                      <div className={styles.epfAccountName}>{t('results.akaun.persaraan')}</div>
                      <div className={styles.epfAccountAmount}>
                        RM {((result.epf.employee + result.epf.employer) * 0.75).toFixed(2)}
                      </div>
                      <div className={styles.epfAccountPercent}>75%</div>
                    </div>
                    <div className={styles.epfAccount}>
                      <div className={styles.epfAccountName}>{t('results.akaun.sejahtera')}</div>
                      <div className={styles.epfAccountAmount}>
                        RM {((result.epf.employee + result.epf.employer) * 0.15).toFixed(2)}
                      </div>
                      <div className={styles.epfAccountPercent}>15%</div>
                    </div>
                    <div className={styles.epfAccount}>
                      <div className={styles.epfAccountName}>{t('results.akaun.fleksibel')}</div>
                      <div className={styles.epfAccountAmount}>
                        RM {((result.epf.employee + result.epf.employer) * 0.10).toFixed(2)}
                      </div>
                      <div className={styles.epfAccountPercent}>10%</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.infoNote}>
              <strong>{t('notes.title')}</strong>
              <ul>
                <li>{t('notes.socsoEisCeiling')}</li>
                <li>{t('notes.foreignEpf')}</li>
                <li>{t('notes.epfSchedule')}</li>
                <li>{t('notes.taxRates')}</li>
                <li>{t('notes.hrdfRule')}</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showResetModal}
        title={t('resetModalTitle')}
        message={t('confirmReset')}
        confirmText={t('confirm')}
        cancelText={t('cancel')}
        onConfirm={handleResetConfirm}
        onCancel={handleResetCancel}
      />

      <BuyMeCoffee />
    </div>
  );
}

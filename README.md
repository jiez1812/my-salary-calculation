# Malaysia Salary Calculator

A comprehensive salary calculator for Malaysian employees that computes gross-to-net and net-to-gross salary conversions with full statutory deductions including EPF, SOCSO, EIS, and PCB (income tax).

## Screenshots

### Main Calculator Interface
![Calculator Interface](doc_img/calculator-interface.png)

### Calculation Results
![Calculation Results](doc_img/calculation-results.png)

### Net to Gross Mode
![Net to Gross Mode](doc_img/net-to-gross-mode.png)

### Dark Theme Support
![Dark Theme](doc_img/dark-theme.png)

### Mobile Responsive Design
![Mobile View](doc_img/mobile-view.png)

## Features

- **Bidirectional Calculation**
  - Gross to Net: Calculate take-home salary from gross salary
  - Net to Gross: Calculate required gross salary to achieve desired net salary

- **Comprehensive Statutory Deductions**
  - EPF (Employee Provident Fund) with Third Schedule support for salaries ≤RM20,000
  - SOCSO (Social Security Organization) with salary capping at RM6,000
  - EIS (Employment Insurance System) for eligible employees
  - PCB (Monthly Tax Deduction) based on 2024-2025 tax brackets

- **Employee Type Support**
  - Malaysian Citizens
  - Permanent Residents (PR)
  - Foreign Workers (with 30% flat tax rate and optional EPF from Oct 2025)

- **Multi-Language Support**
  - English
  - Bahasa Malaysia
  - Chinese (中文)
  - Tamil (தமிழ்)

- **Additional Features**
  - Age-based calculation adjustments (seniors 60+ have different EPF/SOCSO rates)
  - Annual bonus integration for tax calculations
  - Customizable tax relief amounts
  - EPF account allocation breakdown (Akaun Persaraan/Sejahtera/Fleksibel)
  - Employer contribution calculations including HRDF
  - Dark/Light theme toggle
  - Responsive design with mobile menu
  - LocalStorage persistence for user preferences

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI Library**: React 19
- **Language**: TypeScript
- **Styling**: CSS Modules + Tailwind CSS 4
- **Internationalization**: next-intl
- **Testing**: Vitest + Testing Library
- **Linting**: ESLint 9

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm test             # Run tests in watch mode
npm run test:ui      # Run tests with Vitest UI
npm run test:run     # Run tests once
npm run test:coverage # Generate test coverage report
```

## Project Structure

```
src/
├── app/
│   ├── [locale]/          # Localized routes
│   │   ├── layout.tsx     # Root layout with theme provider
│   │   └── page.tsx       # Home page
│   ├── components/        # React components
│   │   ├── SalaryCalculator.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── MobileMenu.tsx
│   │   ├── ConfirmModal.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── ThemeProvider.tsx
│   └── globals.css        # Global styles
├── lib/
│   ├── calculations.ts    # Core salary calculation logic
│   ├── constants.ts       # EPF/SOCSO/EIS rates & tax brackets
│   ├── validation.ts      # Input validation utilities
│   └── __tests__/         # Unit tests
├── i18n/
│   ├── locales/           # Translation files (en/ms/zh/ta)
│   ├── routing.ts         # i18n routing configuration
│   └── request.ts         # i18n request handler
└── types/                 # TypeScript type declarations
```

## Calculation Methods

### EPF (Employee Provident Fund)

- **Standard Rate**: 11% employee, 12-13% employer (based on salary threshold)
- **Seniors (60+)**: 0% employee, 4% employer
- **Foreign Workers**: 2% each (optional, mandatory from Oct 2025)
- **Special Handling**: Uses EPF Third Schedule for salaries ≤RM20,000

### SOCSO & EIS

- **SOCSO**: 0.5% employee, 1.75% employer (capped at RM6,000 salary)
- **EIS**: 0.2% employee, 0.2% employer (capped at RM6,000 salary)
- **Age Limit**: Both apply only to employees under 60

### Income Tax (PCB)

- Progressive tax brackets from 0% to 30%
- EPF relief capped at RM4,000 annually
- PCB rounded to nearest 20 sen
- Foreign workers: Flat 30% tax rate

### Net to Gross Algorithm

Uses iterative convergence with damping factor to find the required gross salary that yields the desired net salary, accounting for progressive tax brackets and variable deduction rates.

## Configuration

### Environment Variables

Create a `.env.local` file for local configuration:

```env
# Enable EPF for foreign workers (default: false)
NEXT_PUBLIC_FOREIGN_EPF_ENABLED=false
```

## Testing

The project includes comprehensive test coverage for:
- Core calculation functions (`calculations.test.ts`)
- Input validation logic (`validation.test.ts`)
- Component rendering and interactions

Run tests with coverage:
```bash
npm run test:coverage
```

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development Notes

- **Rounding**: All monetary values use banker's rounding (round to nearest even)
- **Validation**: Client-side validation with error messages
- **Accessibility**: ARIA labels on all form inputs
- **Performance**: Debounced localStorage saves (500ms)
- **Security**: Input sanitization and validation to prevent edge cases

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Run tests and linting before committing
4. Commit your changes with conventional commit messages
5. Push to the branch and create a Pull Request

## License

This project is private and not licensed for public use.

## Acknowledgments

- Salary calculation formulas based on official Malaysian EPF, SOCSO, and LHDN guidelines
- Tax brackets and rates for 2024-2025 assessment year
- EPF Third Schedule reference from KWSP official documentation

## Support

For issues or questions, please create an issue in the repository.

## Support This Project

If you find this calculator helpful, consider buying me a coffee!

<a href="https://www.buymeacoffee.com/jieztee" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" style="height: 60px !important;width: 217px !important;" ></a>

---

**Last Updated**: January 2025
**Calculator Version**: 0.1.0
**Tax Year**: 2024-2025

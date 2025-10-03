# Security Scanner Usage

## Overview

The security scanner is an automated tool that analyzes your codebase for common security vulnerabilities and generates a detailed markdown report for developers.

## Quick Start

Run the security scan:

```bash
node security-scan.js
```

The scan will generate a report at `Document/SECURITY_REPORT.md`.

## What It Detects

### Critical Vulnerabilities
- **Hardcoded API Keys & Secrets** - Credentials in source code
- **SQL Injection** - Unsafe database queries
- **Command Injection** - Unsafe system command execution
- **Code Execution (eval)** - Dangerous eval() usage

### High Severity Issues
- **XSS (Cross-Site Scripting)** - dangerouslySetInnerHTML usage
- **Insecure Data Storage** - Sensitive data in localStorage
- **CSRF Protection** - Disabled CSRF protection

### Medium Severity Issues
- **Sensitive Data Logging** - console.log with passwords/tokens
- **CORS Misconfiguration** - Wildcard CORS origins
- **Outdated Dependencies** - Known vulnerable packages

## Configuration

Edit `.security-scan-config.json` to customize:

```json
{
  "scanPaths": ["src"],
  "excludePaths": ["node_modules", "dist", "build", ".next"],
  "fileExtensions": [".ts", ".tsx", ".js", ".jsx"],
  "outputPath": "Document/SECURITY_REPORT.md"
}
```

## Exit Codes

- **0** - No critical or high severity issues found
- **1** - Critical or high severity issues detected

## Integration with CI/CD

Add to your package.json scripts:

```json
{
  "scripts": {
    "security": "node security-scan.js",
    "test:security": "npm run security"
  }
}
```

Add to GitHub Actions workflow:

```yaml
- name: Security Scan
  run: npm run security
```

## Report Sections

The generated report includes:

1. **Executive Summary** - Overview of findings by severity
2. **Risk Distribution** - Count of issues per severity level
3. **Detailed Findings** - Each vulnerability with:
   - CWE classification
   - Description and impact
   - Remediation steps
   - File locations and line numbers
   - Code snippets
4. **Recommendations** - Immediate, short-term, and long-term actions
5. **Additional Security Checks** - Manual review checklist

## Limitations

This automated scanner:
- ✅ Detects common vulnerability patterns
- ✅ Flags hardcoded secrets and unsafe code
- ❌ Cannot detect business logic flaws
- ❌ Cannot verify authentication/authorization logic
- ❌ Cannot detect all context-specific vulnerabilities

**Always combine with:**
- Manual security code review
- Dependency vulnerability scanning (`npm audit`)
- Penetration testing
- Security headers verification

## Best Practices

1. **Run regularly** - Before each deployment
2. **Review false positives** - Not all findings are vulnerabilities
3. **Prioritize by severity** - Fix critical/high issues first
4. **Update rules** - Add custom rules as needed
5. **Manual review** - Automated scans complement, not replace, human review

## For This Project (Salary Calculation App)

Given the sensitive financial data, pay special attention to:

- **Data encryption** - Salary data should be encrypted at rest and in transit
- **Access control** - Verify authorization for viewing/editing salary data
- **Input validation** - Prevent manipulation of calculation formulas
- **Audit logging** - Log all access to salary information
- **Rate limiting** - Prevent brute force or scraping attacks

## Support

For issues or feature requests, modify `security-scan.js` and the vulnerability rules array.

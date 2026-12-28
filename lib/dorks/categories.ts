import type { Category, Severity } from "./types"

interface CategoryGuide {
  finds: string
  falsePositives: string
  severity: Severity
}

/** Shown in the details of every dork, and the default severity for AI-generated ones. */
export const CATEGORY_GUIDES: Record<Category, CategoryGuide> = {
  "Secrets & Keys": {
    finds: "Passwords, tokens, API keys or private keys committed to code or left on a public page.",
    falsePositives: "Placeholders, test fixtures, documentation samples and keys that were already revoked.",
    severity: "high",
  },
  "Config Files": {
    finds: "Configuration files that can reveal credentials, internal hosts or debug settings.",
    falsePositives: "Default templates, sample files such as .env.example, and vendored packages.",
    severity: "medium",
  },
  "Cloud Infrastructure": {
    finds: "Cloud credentials, storage buckets and hosted apps that belong to the target.",
    falsePositives: "Buckets that are public on purpose, and names that match a different company.",
    severity: "high",
  },
  "CI/CD & DevOps": {
    finds: "Build, deployment and package registry secrets or dashboards.",
    falsePositives: "Variable names whose value is injected at build time and never stored.",
    severity: "high",
  },
  "Third-Party Services": {
    finds: "Credentials for payment, email, chat and other services the target uses.",
    falsePositives: "Publishable or client-side keys that are meant to be public.",
    severity: "medium",
  },
  "Database & Backups": {
    finds: "Database dumps, connection details and backup files.",
    falsePositives: "Empty schemas, seed data and tutorial dumps.",
    severity: "high",
  },
  "Log Files": {
    finds: "Logs and shell history that can contain usernames, paths or secrets.",
    falsePositives: "Sample logs in documentation and issue reports.",
    severity: "medium",
  },
  "Documents & PII": {
    finds: "Documents, mailboxes or spreadsheets that may hold personal or confidential data.",
    falsePositives: "Published reports, forms and marketing material. Do not download more than you need as proof.",
    severity: "medium",
  },
  "Open Directories": {
    finds: "Web servers that list the files in a folder.",
    falsePositives: "Public download mirrors and open-source archives.",
    severity: "medium",
  },
  "Admin & Login": {
    finds: "Login pages, admin panels and sign-up forms worth mapping.",
    falsePositives: "Normal customer logins. A login page alone is not a vulnerability.",
    severity: "low",
  },
  API: {
    finds: "API documentation, consoles and endpoints.",
    falsePositives: "Intentionally public developer documentation.",
    severity: "low",
  },
  "Injection Points": {
    finds: "URLs with parameters worth testing for injection, XSS, file inclusion or redirects.",
    falsePositives: "Most hits are not vulnerable. They are starting points for manual testing.",
    severity: "low",
  },
  "Error Messages": {
    finds: "Pages that leak stack traces, database errors or server paths.",
    falsePositives: "Forum posts and tutorials that quote the same error.",
    severity: "low",
  },
  "Exposed Services": {
    finds: "Databases, dashboards and servers reachable from the internet.",
    falsePositives: "Honeypots, shared hosting and hosts outside your program's scope.",
    severity: "medium",
  },
  "Network Devices": {
    finds: "VPN gateways, cameras, remote desktops and hardware consoles.",
    falsePositives: "Honeypots and devices owned by someone other than the target.",
    severity: "medium",
  },
  "CMS & Products": {
    finds: "Pages running a specific product, plugin or version. Compare what you find with its known CVEs.",
    falsePositives: "Patched versions, and vendor pages, forums or tutorials that only mention the product.",
    severity: "info",
  },
  "Program Discovery": {
    finds: "Bug bounty programs, disclosure policies and security contacts.",
    falsePositives: "Expired policies, and blog posts about bug bounties.",
    severity: "info",
  },
  Other: {
    finds: "Technology fingerprints and pages that do not fit another category.",
    falsePositives: "Results vary widely, so check each one by hand.",
    severity: "info",
  },
}

import { CATEGORY_GUIDES } from "./categories"
import { hasPlaceholder, stripLiterals } from "./target"
import type { Category, Dork, Platform, Scope } from "./types"

// Checked in order, so the most specific rules come first.
const CATEGORY_RULES: [Category, RegExp][] = [
  ["Program Discovery", /responsible.disclosure|bug.?bounty|vulnerability.disclosure|security\.txt|hall of fame/],
  ["Error Messages", /syntax (near|error)|warning: |fatal error|parse error|php (error|warning)|undefined function|error message/],
  ["Open Directories", /index.?of/],
  ["CMS & Products", /wp-content\/(plugins|themes)|\bcom_[a-z]{3}|powered.by|joomla|drupal|magento|typo3|prestashop|phpbb|vbulletin/],
  ["Network Devices", /vpn|dana-na|camera|viewerframe|integrated lights|remote desktop|winvnc|firewall|router/],
  ["Injection Points", /\.(php|aspx?|jsp)\?|\?[a-z_]+=/],
  ["CI/CD & DevOps", /travis|jenkins|docker|circleci|codecov|nexus|sonatype|sonar|\bnpm|nuget|ansible|gradle|ossrh|deploy|bintray|twine|cypress|browserstack|sauce|octest|clojars|gitlab|github|kubeconfig/],
  ["Cloud Infrastructure", /aws|amazon|(^|[^a-z0-9])s3|azure|gcp|googleapis|googleusercontent|digitalocean|heroku|cloudflare|alicloud|bucket|firebase|appspot|minio|cloudant|bluemix|netlify|route53|dynamo|\bsqs|\bses_|openwhisk|object_storage/],
  ["Database & Backups", /sql|mongo|redis|\bdb|database|\.mdb|\b(bak|bkf|bkp|backup|dump)|dbeaver|elastic|rabbitmq|\.ora\b/],
  ["Third-Party Services", /sharepoint|onedrive|docs\.google|drive\.google|groups\.google|codepen|jsfiddle|codebeautify|pastebin|trello|notion|slack|twilio|stripe|sendgrid|mailgun|mailchimp|mandrill|paypal|square|facebook|twitter|okta|zendesk|algolia|datadog|pusher|onesignal|salesforce|shodan|mapbox|google_/],
  ["Log Files", /history|\blog\b|\.log/],
  ["Config Files", /\.env|\benv\b|config|\b(ini|conf|cfg|cnf|inf|yml|yaml|properties|reg)\b|settings|htaccess|bashrc|profile/],
  ["Secrets & Keys", /pass|pwd|secret|token|cred|auth|private|pem|ppk|id_[rd]sa|netrc|[-_. ]key|key[-_. ]|apikey|jwt/],
  ["Documents & PII", /\b(pdf|docx?|xlsx?|pptx?|odt|rtf|csv|eml|pst)\b|ssn|social security|confidential|email/],
  ["API", /\bapi|swagger|graphql|openapi/],
  ["Admin & Login", /admin|login|log.?in|sign.?(in|up)|register|dashboard|portal|cpanel/],
]

export function guessCategory(query: string, platform: Platform): Category {
  const text = query.toLowerCase()
  if (platform === "shodan" || platform === "fofa") {
    if (/wp-content\/(plugins|themes)/.test(text)) return "CMS & Products"
    return /vpn|dana-na|camera|router/.test(text) ? "Network Devices" : "Exposed Services"
  }
  return CATEGORY_RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? "Other"
}

const WEB_OPERATOR = /(^|[\s(+\-|])(site|inurl|intitle|intext|filetype|ext|inanchor|allin[a-z]+):/i
const GITHUB_OPERATOR = /(^|[\s(+\-])(filename|extension|path|language|repo|user|symbol|content):/i
const SHODAN_OPERATOR = /(^|[\s(+\-])(all|port|product|hostname|net|asn|ssl|ssl\.[a-z.]+|http\.[a-z._]+|html|title|os|org):/i
const URLSCAN_FIELD = /(^|[\s(+\-])(page|task)\.[a-z.]+:/i
const FOFA_FIELD = /(^|[\s(])(title|body|app|icon_hash|domain|banner|cert)={1,2}"/i

export function guessPlatform(query: string): Platform {
  const structure = stripLiterals(query)
  if (URLSCAN_FIELD.test(structure)) return "urlscan"
  if (WEB_OPERATOR.test(structure)) return "web"
  if (GITHUB_OPERATOR.test(structure)) return "github"
  if (SHODAN_OPERATOR.test(structure)) return "shodan"
  if (FOFA_FIELD.test(structure)) return "fofa"
  // A bare identifier such as db_password only makes sense as a code search.
  return /^[\w.\-]+$/.test(query.trim()) ? "github" : "web"
}

// Sites where a target's data ends up without being the target's own domain.
const THIRD_PARTY =
  /(^|[\s(])site:(\*\.)?(pastebin\.com|jsfiddle\.net|github\.com|gist\.github\.com|gitlab\.com|bitbucket\.org|stackoverflow\.com|trello\.com|[\w.-]*atlassian\.net|docs\.google\.com|drive\.google\.com|[\w.-]*amazonaws\.com|[\w.-]*googleapis\.com|[\w.-]*windows\.net|postman\.com|notion\.site|codepen\.io|npmjs\.com|[\w.-]*digitaloceanspaces\.com|[\w.-]*sharepoint\.com|onedrive\.live\.com|dev\.azure\.com|groups\.google\.com|sites\.google\.com|codebeautify\.org|codeshare\.io|replit\.com|scribd\.com|slideshare\.net|miro\.com|notion\.so|asana\.com|app\.swaggerhub\.com|hub\.docker\.com|[\w.-]*airtable\.com|figma\.com|canva\.com|[\w.-]*vercel\.app|[\w.-]*netlify\.app|[\w.-]*herokuapp\.com|[\w.-]*firebaseio\.com|[\w.-]*supabase\.co|[\w.-]*lovable\.app|[\w.-]*r2\.dev|[\w.-]*zendesk\.com|huggingface\.co|chatgpt\.com|claude\.ai|gemini\.google\.com|g\.co|grok\.com|perplexity\.ai|loom\.com|pages\.dev|bolt\.host|replit\.app|web\.app|firebaseapp\.com|backblazeb2\.com|ngrok\.io|ngrok-free\.app|trycloudflare\.com|codepad\.org|openbugbounty\.org|archive\.org|justpaste\.it|ideone\.com|papaly\.com|prezi\.com|libraries\.io|coggle\.it|loom\.com)/i

const ALREADY_SCOPED = {
  github: /(^|[\s(])(org|repo|user):/i,
  shodan: /(^|\s)(hostname|net|ssl|ssl\.cert\.subject\.cn|org|asn):/i,
  fofa: /(^|[\s(])(domain|host|cert|cert\.subject\.cn|ip|org|asn)={1,2}/i,
  urlscan: /(^|[\s(])((page|task)\.(domain|apexdomain)|domain):/i,
}

export function inferScope(query: string, platform: Platform): Scope {
  if (hasPlaceholder(query)) return "template"
  if (platform !== "web") {
    return ALREADY_SCOPED[platform].test(query) ? "global" : "auto"
  }
  if (THIRD_PARTY.test(query)) return "mention"
  // Any other site: is a deliberate choice, so it must not be rewritten.
  return /(^|[\s(])site:/i.test(stripLiterals(query)) ? "global" : "auto"
}

/** Removes the space people often put after an operator, as in `intitle: "x"`, but not inside quotes. */
export function closeOperators(query: string): string {
  return query.replace(/"[^"]*"|(^|[\s(-])([a-z][a-z_.]*:)\s+(?=\S)/gi, (match, before?: string, operator?: string) =>
    operator ? `${before}${operator}` : match
  )
}

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")

/** Converts GitHub's legacy filename: and extension: to the path: syntax its website uses today. */
export function modernizeGithubQuery(query: string): string {
  return query
    .replace(/(^|[\s(-])extension:(\S+)/gi, (_, before: string, ext: string) => `${before}path:*.${ext.replace(/^\./, "")}`)
    .replace(/(^|[\s(-])filename:(\S+)/gi, (_, before: string, name: string) => {
      const optionalDot = name.includes(".") ? "" : "\\.?"
      return `${before}path:/(^|\\/)${optionalDot}${escapeRegex(name)}$/`
    })
    .replace(/(^|\s)-(?=(path|language|org|repo|user|content):)/gi, "$1NOT ")
}

/** Builds a full dork from raw text, for AI output and dorks saved by older versions. */
export function dorkFromText(text: string, known: Partial<Omit<Dork, "query">> = {}): Dork {
  const platform = known.platform ?? guessPlatform(text)
  const query = platform === "github" ? modernizeGithubQuery(text.trim()) : text.trim()
  const category = known.category ?? guessCategory(query, platform)
  return {
    query,
    platform,
    category,
    severity: known.severity ?? CATEGORY_GUIDES[category].severity,
    scope: known.scope ?? inferScope(query, platform),
    ...(known.description ? { description: known.description } : {}),
  }
}

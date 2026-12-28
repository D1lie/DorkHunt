"use client";

import { ArrowUp, BookOpen, Zap, Target, Download } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { DocsSidebar } from "@/components/docs-sidebar";
import { DocsSection } from "@/components/docs-section";
import { DocsCodeBlock } from "@/components/docs-code-block";
import { DocsCallout } from "@/components/docs-callout";
import { DocsTable } from "@/components/docs-table";
import { BrandLogo } from "@/components/brand-logo";
import { useState, useEffect } from "react";
import { CATEGORY_GUIDES } from "@/lib/dorks/categories";
import { CATEGORIES } from "@/lib/dorks/types";

export default function DocsPage() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <Navbar />
      <DocsSidebar />

      <main className="lg:ml-64 pt-16">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30 text-xs text-green-400 mb-6">
              <BookOpen className="w-3 h-3" />
              For authorized security research only
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
              <BrandLogo variant="icon-only" size="desktop" showGlow={true} />
              <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
                DorkHunt <span className="text-green-400">Documentation</span>
              </h1>
            </div>
            <p className="text-xl text-gray-400">
              How to use DorkHunt, and what each part does.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              {[
                { icon: BookOpen, label: "Dorks", value: "900+" },
                { icon: Zap, label: "Archive", value: "17,000+" },
                { icon: Target, label: "Programs", value: "670+" },
                { icon: Download, label: "Platforms", value: "Web, GitHub, Shodan, FOFA, urlscan.io" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4"
                >
                  <stat.icon className="w-5 h-5 text-green-400 mb-2" />
                  <div className="text-xs text-gray-500">{stat.label}</div>
                  <div className="text-sm font-semibold text-white">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>

          <DocsSection id="overview" title="Overview">
            <p>
              DorkHunt is a library of search dorks for bug bounty recon. You give it a target, and it turns every dork into a search that stays on that target.
            </p>
            <p>
              I built it because I was tired of keeping my dorks in random text files. It covers Google, GitHub, Shodan, FOFA and urlscan.io, and each dork opens on the site it was written for.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h4 className="font-semibold text-green-400 mb-2">Browse</h4>
                <p className="text-sm text-gray-400">About 900 dorks, sorted by platform, category and severity</p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h4 className="font-semibold text-green-400 mb-2">Generate</h4>
                <p className="text-sm text-gray-400">Describe what you need and AI writes the dorks</p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h4 className="font-semibold text-green-400 mb-2">Export</h4>
                <p className="text-sm text-gray-400">Save the good ones, or download the list</p>
              </div>
            </div>
          </DocsSection>

          <DocsSection id="what-is-dorkhunt" title="What is DorkHunt">
            <p>
              A dork is a search query that finds things a site did not mean to make easy to find: login pages, config files, API docs, keys in public code.
            </p>
            <p>
              DorkHunt keeps those queries in one place, tells you what each one is for, and adds your target so you don't have to edit them by hand.
            </p>
            <p className="font-semibold text-white mt-4">There are three pages with dorks:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><span className="text-green-400 font-semibold">Dork Search</span> - the library, and the box for generating more</li>
              <li><span className="text-green-400 font-semibold">Archive</span> - 17,000 more from public collections, for when you need something specific</li>
              <li><span className="text-green-400 font-semibold">Bug Bounty Dorks</span> - for finding programs and security contacts</li>
            </ul>
          </DocsSection>

          <DocsSection id="core-features" title="Core Features">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: "Dork Library",
                  desc: "Dorks for web search, GitHub code, Shodan, FOFA and urlscan.io.",
                },
                {
                  title: "Dork Generator",
                  desc: "For when the library has nothing on the product you're looking at.",
                },
                {
                  title: "Target Scoping",
                  desc: "Your domain is added with the syntax each platform uses.",
                },
                {
                  title: "Category Filters",
                  desc: "Show only API dorks, login pages, config files and so on.",
                },
                {
                  title: "Saved Dorks",
                  desc: "Bookmark a dork and use it again on another target.",
                },
                {
                  title: "Export Options",
                  desc: "Download the list as TXT or JSON.",
                },
                {
                  title: "One-Click Search",
                  desc: "Click a dork and it opens in a new tab, on the right site.",
                },
                {
                  title: "Program Scopes",
                  desc: "Load the targets of a public program and skip its out-of-scope hosts.",
                },
                {
                  title: "Progress per Target",
                  desc: "See which dorks you already checked for a target.",
                },
                {
                  title: "Dork Details",
                  desc: "What a dork finds, and the false positives to expect.",
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4 hover:border-green-500/40 transition-colors"
                >
                  <h4 className="font-semibold text-green-400 mb-2">{feature.title}</h4>
                  <p className="text-sm text-gray-400">{feature.desc}</p>
                </div>
              ))}
            </div>
          </DocsSection>

          <DocsSection id="getting-started" title="Getting Started">
            <DocsCallout type="tip">
              New to dorking? Look through Bug Bounty Dorks first. Most of them work without a target.
            </DocsCallout>
            <p className="mt-4">
              Going through a new target:
            </p>
            <div className="mt-6 space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 font-semibold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Open Dork Search</h4>
                  <p className="text-sm text-gray-400">Or open Bug Bounty Dorks if you are still looking for a program to hack on.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 font-semibold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Set the Target</h4>
                  <p className="text-sm text-gray-400">Type the domain, or find the program by name. If you know the company's GitHub organization, add that too.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 font-semibold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Pick a Category</h4>
                  <p className="text-sm text-gray-400">Secrets & Keys and Config Files are good to start with, because a hit there matters most.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 font-semibold">
                  4
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Go Through the Dorks</h4>
                  <p className="text-sm text-gray-400">Open next opens them one at a time. Most return nothing, and that's normal.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 font-semibold">
                  5
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">Save the Good Ones</h4>
                  <p className="text-sm text-gray-400">Bookmark what worked. It will be there for the next target.</p>
                </div>
              </div>
            </div>
          </DocsSection>

          <DocsSection id="dork-search" title="Dork Search">
            <p>
              This is the main page. It has the whole library, plus the box for generating your own dorks.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">View Modes</h4>
            <p>
              The first row of tabs picks the platform. The second row picks where the dorks come from:
            </p>
            <DocsTable
              headers={["Mode", "What You See"]}
              rows={[
                ["Default", "The library"],
                ["Generated", "The dorks you just generated"],
                ["Saved", "The dorks you bookmarked in this browser"],
                ["All", "All of the above, without duplicates"],
              ]}
            />
            <p className="mt-4">
              The filter box searches the dork, its category and its description, in any word order.
            </p>
            <DocsCallout type="note">
              Your target stays set when you change tabs, and on the other pages too.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="archive" title="Dork Archive">
            <p>
              The archive holds the curated library plus dorks from seven public collections, including the Google Hacking Database and
              ProjectDiscovery. Search it by words in any order, filter by platform, category or collection, and set a target
              to scope every result.
            </p>
            <p>
              A job checks the collections every Monday and Thursday and adds anything new. Pick "New in the last 30 days" to see only those, or
              follow the RSS feed at /feed.xml.
            </p>
            <p>
              Use it to look for one specific product. Many of the dorks from before 2015 are for software that hardly anyone
              runs now, so expect some dead ends.
            </p>
          </DocsSection>

          <DocsSection id="bug-bounty-dorks" title="Bug Bounty Dorks">
            <p>
              These dorks find companies that accept bug reports: bounty programs, disclosure policies and security contacts.
            </p>
            <p>
              Many programs are not on HackerOne or Bugcrowd. They are a page on the company's own site, and fewer people look at those.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Some of the Dorks</h4>
            <DocsCodeBlock
              code={`inurl:security.txt
inurl:"responsible disclosure"
inurl:"bug bounty" reward
inurl:"security" "swag"
site:hackerone.com
site:bugcrowd.com
inurl:"vulnerability disclosure policy"
"report security vulnerability"
"security@" contact
inurl:"hall of fame" security`}
            />
            <p className="mt-4">
              The topics at the top split them up, for example by self-hosted programs, new programs, industry or language.
            </p>
            <DocsCallout type="tip">
              To check one company, enter its domain and pick the "One company" topic. Those dorks look for its policy page, security contact and programs on the big platforms. The other topics search every company.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="target-filtering" title="Target Filtering">
            <p>
              Without a target, a dork searches the whole internet. With one, it stays on that domain.
            </p>
            <p>
              Every platform has its own syntax for this. Web dorks get site:, GitHub dorks get your organization or domain, Shodan dorks get hostname:, FOFA dorks get domain= and urlscan.io dorks get page.domain:.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Start From a Program</h4>
            <p>
              Type a name in "Find a program" to search the public scopes of HackerOne, Bugcrowd, Intigriti and YesWeHack. Pick one, then choose any of its in-scope targets. If the scope lists GitHub repositories, the organization is filled in too.
            </p>
            <p>
              Out-of-scope hosts are left out of the results on every platform except GitHub. You can add your own in the "Out of scope" field. At most 12 are used, because search engines cut off long queries.
            </p>
            <DocsCallout type="warning">
              Scopes are saved twice a week and can change in between. Rules written as text, such as "no testing of /blog", cannot be turned into a search. Always read the program page before you test.
            </DocsCallout>
            <h4 className="font-semibold text-white mt-6 mb-3">Going Through the List</h4>
            <p>
              With a target set, "Open next" opens the first dork you have not checked yet. Progress is kept in your browser for your last 20 targets. "More sources" links to archived URLs, certificates and passive DNS for the target, without sending it any traffic.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Example</h4>
            <p>With example.com as the target:</p>
            <DocsCodeBlock
              code={`You enter: example.com

Original dork:
inurl:admin

What you actually search:
site:example.com inurl:admin

Another example:
Original: ext:env
Scoped: site:example.com ext:env`}
            />
            <h4 className="font-semibold text-white mt-6 mb-3">What You Can Paste</h4>
            <p>
              A full URL works too. Only the domain is used:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>https://example.com → example.com</li>
              <li>http://example.com/ → example.com</li>
              <li>example.com/path → example.com</li>
            </ul>
            <p className="mt-4">
              Some dorks contain placeholders. {"{domain}"} becomes your target, {"{keyword}"} becomes its name without the ending, and {"{org}"} becomes the GitHub organization. These dorks need a target before they can run. Dorks that search a third-party site, like site:pastebin.com, keep that site and add your domain as a search term.
            </p>
            <DocsCallout type="tip">
              Clear the target to see the original dorks again.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="ai-generation" title="AI Dork Generation">
            <p>
              When the library has nothing for a product, describe what you're looking for and AI writes the dorks. Pick a platform tab first to get dorks for that platform only.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">How to Use It</h4>
            <p>
              Name the product or file you want. "Jenkins dashboards" gives better dorks than "vulnerable servers". Some that work:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-gray-300">
              <li>"swagger api documentation"</li>
              <li>"exposed database backups"</li>
              <li>"jenkins ci/cd dashboards"</li>
              <li>"wordpress admin login pages"</li>
              <li>"exposed git repositories"</li>
            </ul>
            <h4 className="font-semibold text-white mt-6 mb-3">What Happens When You Generate</h4>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="text-green-400">→</div>
                <div>You enter your topic and hit generate</div>
              </div>
              <div className="flex gap-3">
                <div className="text-green-400">→</div>
                <div>Your description goes to the server, which asks the model</div>
              </div>
              <div className="flex gap-3">
                <div className="text-green-400">→</div>
                <div>It writes dorks with a {"{domain}"} placeholder. Your target is never sent</div>
              </div>
              <div className="flex gap-3">
                <div className="text-green-400">→</div>
                <div>Dorks with invalid syntax and duplicates are removed</div>
              </div>
              <div className="flex gap-3">
                <div className="text-green-400">→</div>
                <div>Your browser fills in your target, ready to use</div>
              </div>
            </div>
            <h4 className="font-semibold text-white mt-6 mb-3">Example Output</h4>
            <DocsCodeBlock
              code={`Topic: "swagger api documentation"

Generated dorks:
inurl:swagger-ui
inurl:api/docs
inurl:api-docs.json
intitle:"API Documentation"
inurl:graphql
inurl:openapi.json
inurl:/v1/api-docs
inurl:swagger.json`}
            />
            <DocsCallout type="note">
              The model is sometimes busy or over its limit. The library and the archive keep working when that happens.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="categories" title="Categories">
            <p>
              Every dork has a category that says what it finds, and a severity that says how serious a real result would be: high, medium, low or info. Severity is a guide for what to check first, not a verdict.
            </p>
            <p>
              The sidebar shows the categories available on the selected platform, with the number of dorks in each.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Available Categories</h4>
            <DocsTable
              headers={["Category", "What It Finds"]}
              rows={CATEGORIES.map((name) => [name, CATEGORY_GUIDES[name].finds])}
            />
            <h4 className="font-semibold text-white mt-6 mb-3">How Categorization Works</h4>
            <p>
              Dorks in the library have a fixed category. For generated ones the AI picks it, and keywords are used when it doesn't.
            </p>
            <DocsCallout type="tip">
              The number next to a category is how many dorks it has on the platform you picked.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="saved-lists" title="Saved Dorks">
            <p>
              Save a dork and it shows up under the Saved tab.
            </p>
            <p>
              Saved dorks keep their placeholders, so a dork you saved while working on one target can be scoped to the next one.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Saving</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">Save Individual Dorks</h5>
                <p className="text-sm text-gray-400">Click the bookmark on a dork. Click it again to remove it.</p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">Save a Whole Result Set</h5>
                <p className="text-sm text-gray-400">Save All adds every dork in the current list.</p>
              </div>
            </div>
            <DocsCallout type="note">
              Saved dorks live in your browser's localStorage. They are tied to this device and browser, so export them if you want a backup.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="export-options" title="Export Options">
            <p>
              You can download any list of dorks, for your notes, a script or a report.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Formats</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">TXT Format</h5>
                <p className="text-sm text-gray-400 mb-3">One dork per line.</p>
                <DocsCodeBlock
                  code={`site:example.com inurl:admin
site:example.com inurl:login
site:example.com ext:env
site:example.com inurl:api/docs`}
                />
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">JSON Format</h5>
                <p className="text-sm text-gray-400 mb-3">Each dork with its platform, category, severity and search URL. Good for scripts and other tools.</p>
                <DocsCodeBlock
                  code={`[
  {
    "dork": "site:example.com ext:env",
    "platform": "web",
    "category": "Config Files",
    "severity": "high",
    "url": "https://www.google.com/search?q=..."
  }
]`}
                />
              </div>
            </div>
            <p className="mt-4">
              The export is the list on your screen, with the same filters and target.
            </p>
            <DocsCallout type="tip">
              Some programs ask how you found a bug. An exported list answers that.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="search-engines" title="Search Engines">
            <p>
              Click a dork to open it. GitHub, Shodan, FOFA and urlscan.io dorks open on their own site, where you may need to be signed in. Web dorks open in the engine you choose in the sidebar.
            </p>
            <h4 className="font-semibold text-white mt-6 mb-3">Supported Search Engines</h4>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { name: "Google", desc: "Supports the most operators. Start here." },
                { name: "Bing", desc: "Sometimes surfaces different results than Google. DorkHunt translates intext: to inbody:. Bing does not document inurl:." },
                { name: "DuckDuckGo", desc: "Good for a second look, but intext: is not documented." },
                { name: "Brave", desc: "An independent index. Its operators are still experimental, and inurl: is not documented." },
              ].map((engine, i) => (
                <div
                  key={i}
                  className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4"
                >
                  <h5 className="font-semibold text-green-400 mb-2">{engine.name}</h5>
                  <p className="text-sm text-gray-400">{engine.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-4">
              You get a warning when your engine does not document an operator in the dork, because the results may be too broad.
            </p>
            <DocsCallout type="tip">
              If Google finds nothing, try the same dork on Bing. Its index is different.
            </DocsCallout>
          </DocsSection>

          <DocsSection id="keyboard-shortcuts" title="Keyboard Shortcuts">
            <p>
              There are only a few:
            </p>
            <DocsTable
              headers={["Shortcut", "Action"]}
              rows={[
                ["Enter", "Generate dorks (when in search input)"],
                ["Enter on a focused dork", "Open it in a new tab"],
                ["Escape", "Close the filter panel on small screens"],
              ]}
            />
          </DocsSection>

          <DocsSection id="best-practices" title="Best Practices">
            <p>
              A few habits that save time and trouble.
            </p>
            <div className="space-y-4 mt-6">
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">1. Check the Scope First</h5>
                <p className="text-sm text-gray-400">
                  Read the program page before you search. A shared host or a third-party service can show up in results and still be off limits.
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">2. Start Wide</h5>
                <p className="text-sm text-gray-400">
                  Look at what is indexed before you search for one exact file. A subdomain you did not know about is often worth more.
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">3. Keep Your Own List</h5>
                <p className="text-sm text-gray-400">
                  Save the dorks that worked for you before and run them first on a new target.
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">4. Write Down What You Searched</h5>
                <p className="text-sm text-gray-400">
                  It saves you from doing the same target twice, and it helps when you write the report.
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">5. Generate for Specific Products</h5>
                <p className="text-sm text-gray-400">
                  If you know the target runs Jira or Grafana, generate dorks for exactly that.
                </p>
              </div>
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-4">
                <h5 className="font-semibold text-green-400 mb-2">6. Go Slowly</h5>
                <p className="text-sm text-gray-400">
                  Google shows a CAPTCHA when you open too many dorks in a row. Take a break or switch engines.
                </p>
              </div>
            </div>
          </DocsSection>

          <DocsSection id="example-workflows" title="Example Workflows">
            <p>
              Three searches to try.
            </p>

            <div className="space-y-6 mt-6">
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-6">
                <h5 className="font-semibold text-green-400 mb-4 text-lg">A. Find a Program</h5>
                <div className="space-y-3 text-sm">
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">1.</div>
                    <div>Open Bug Bounty Dorks</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">2.</div>
                    <div>Pick the Self-hosted or New programs topic</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">3.</div>
                    <div>Open a few and look for a policy page with a scope</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">4.</div>
                    <div>Check that the policy covers what you want to test</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">5.</div>
                    <div>Save the dorks that found something</div>
                  </div>
                </div>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-6">
                <h5 className="font-semibold text-green-400 mb-4 text-lg">B. Find Admin Panels</h5>
                <div className="space-y-3 text-sm">
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">1.</div>
                    <div>Open Dork Search</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">2.</div>
                    <div>Set the target, for example target.com</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">3.</div>
                    <div>Pick the Admin & Login category</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">4.</div>
                    <div>Open dorks like site:target.com inurl:admin</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">5.</div>
                    <div>Note the panels that are not linked from the main site</div>
                  </div>
                </div>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-6">
                <h5 className="font-semibold text-green-400 mb-4 text-lg">C. Find API Docs</h5>
                <div className="space-y-3 text-sm">
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">1.</div>
                    <div>Open Dork Search and set the target</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">2.</div>
                    <div>Pick the API category</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">3.</div>
                    <div>Generate more with "swagger graphql api docs"</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">4.</div>
                    <div>Switch to All to see both</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-green-400 font-mono">5.</div>
                    <div>Read the docs you find for endpoints the app never calls</div>
                  </div>
                </div>
              </div>
            </div>
          </DocsSection>

          <DocsSection id="safety-scope" title="Safety & Scope">
            <DocsCallout type="warning">
              DorkHunt does not give you permission to test anything. Use it on bug bounty programs, on tests you have a contract for, and on your own systems.
            </DocsCallout>
            <div className="mt-6 space-y-4">
              <p>
                Searching is passive, but what you do with a result may not be.
              </p>
              <p className="font-semibold text-white">So:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Test only what a program or a written agreement allows.</li>
                <li>Follow the program's rules, even when they are stricter than the law.</li>
                <li>If you find exposed data, don't download it. Take a screenshot and report it.</li>
                <li>Report to the program, not on social media.</li>
                <li>Know the computer crime laws where you live.</li>
                <li>Search by hand. Don't script it.</li>
              </ul>
              <DocsCallout type="note">
                Google, Bing and DuckDuckGo all have rules against automated searches.
              </DocsCallout>
              <p className="mt-4 text-gray-400">
                If you are not sure something is in scope, ask the program first.
              </p>
            </div>
          </DocsSection>

          <DocsSection id="faq" title="FAQ">
            <div className="space-y-6">
              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">Does DorkHunt store my searches on a server?</h5>
                <p className="text-sm text-gray-400">
                  No. Saved dorks and recent targets stay in your browser. When you use AI generation, only your description is sent to the server and its AI provider, not your target. The dork itself is sent to the search engine when you open it.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">What happens if the AI quota is exceeded?</h5>
                <p className="text-sm text-gray-400">
                  You can't generate dorks until it is back. Everything else keeps working.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">Can I scope dorks to a specific domain?</h5>
                <p className="text-sm text-gray-400">
                  Yes, type it in the target field. Still check each result, because third-party sites and shared hosts can show up.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">Can I export filtered results?</h5>
                <p className="text-sm text-gray-400">
                  Yes, as TXT or JSON. You get exactly the list on your screen.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">Does DorkHunt modify the original dorks?</h5>
                <p className="text-sm text-gray-400">
                  No. The target is only applied when a dork is shown, opened or exported. Clear the target to see the original.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">How are categories determined?</h5>
                <p className="text-sm text-gray-400">
                  Dorks in the library have a fixed one. Generated dorks get theirs from the AI, or from keywords.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">Can I add my own custom dorks?</h5>
                <p className="text-sm text-gray-400">
                  Not in the app yet. Add them to the files in data/dorks on GitHub and open a pull request.
                </p>
              </div>

              <div className="bg-black/40 backdrop-blur-sm border border-green-500/20 rounded-lg p-5">
                <h5 className="font-semibold text-green-400 mb-2">Which search engine should I use?</h5>
                <p className="text-sm text-gray-400">
                  Google. Try Bing or Brave when it finds nothing.
                </p>
              </div>
            </div>
          </DocsSection>

          <div className="mt-16 pt-8 border-t border-green-500/20 text-center text-sm text-gray-500">
            <p>Only test what you have permission to test</p>
            <p className="mt-2">Something missing? Open an issue on GitHub</p>
          </div>
        </div>
      </main>

      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 rounded-full bg-green-500/20 border border-green-500/40 hover:bg-green-500/30 transition-all duration-200 backdrop-blur-sm shadow-lg shadow-green-500/20 z-50"
          title="Back to top"
        >
          <ArrowUp className="w-5 h-5 text-green-400" />
        </button>
      )}
    </div>
  );
}

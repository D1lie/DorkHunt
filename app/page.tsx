import Link from "next/link"
import { ArrowRight, Search, Database, Save, Download, Shield, Zap, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/40">
          <div className="absolute inset-0 grid-pattern opacity-20" />
          <div className="absolute inset-0 scanline opacity-10" />
          
          <div className="container relative py-24 md:py-32">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm text-primary">
                <Shield className="mr-2 h-4 w-4" />
                For Authorized Security Research
              </div>
              
              <h1 className="mb-6 text-4xl font-bold tracking-tight leading-[1.1] sm:text-6xl md:text-7xl overflow-visible">
                 Recon Intelligence for{" "}
              <span
                  className="inline-block overflow-visible pb-2 bg-gradient-to-r from-primary via-green-400 to-primary bg-clip-text text-transparent"
                  style={{ textShadow: "0 0 18px rgba(34,255,136,0.25)" }}
                >
                 Bug Hunters
              </span>
              </h1>
              
              <p className="mb-8 text-lg text-muted-foreground sm:text-xl">
                Pick a target and get dorks for Google, GitHub, Shodan, FOFA and urlscan.io,
                already scoped to it.
              </p>
              
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Button size="lg" asChild className="glow">
                  <Link href="/dork-search">
                    <Search className="mr-2 h-5 w-5" />
                    Start Searching
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                
                <Button size="lg" variant="outline" asChild>
                  <Link href="/bug-bounty-dorks">
                    <Database className="mr-2 h-5 w-5" />
                    Bug Bounty Dorks
                  </Link>
                </Button>
              </div>
              
              <div className="mt-8">
                <Button variant="link" asChild>
                  <Link href="/docs">
                    View Documentation
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border/40 bg-muted/30">
          <div className="container py-12">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold text-primary">18,000+</div>
                <div className="text-sm text-muted-foreground">Dorks, Updated Twice a Week</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold text-primary">5</div>
                <div className="text-sm text-muted-foreground">Platforms: Web, GitHub, Shodan, FOFA, urlscan.io</div>
              </div>
              <div className="text-center">
                <div className="mb-2 text-4xl font-bold text-primary">AI</div>
                <div className="text-sm text-muted-foreground">Assisted Generation</div>
              </div>
            </div>
          </div>
        </section>

        <section className="container py-24">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              What's Inside
            </h2>
            <p className="text-lg text-muted-foreground">
              I got tired of keeping dorks in text files, so they live here now
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50 hover:glow">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Dork Library</h3>
              <p className="text-sm text-muted-foreground">
                About 900 dorks. Open one to see what it finds and which results to ignore
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50 hover:glow">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Dork Generator</h3>
              <p className="text-sm text-muted-foreground">
                Nothing fits? Describe what you're after and AI writes the dorks
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50 hover:glow">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Save className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Saved Dorks</h3>
              <p className="text-sm text-muted-foreground">
                Bookmark the ones that work and use them on your next target
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50 hover:glow">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Download className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Export and Reuse</h3>
              <p className="text-sm text-muted-foreground">
                Download any list as TXT or JSON for your scripts and reports
              </p>
            </div>
          </div>
        </section>

        <section className="border-y border-border/40 bg-muted/30">
          <div className="container py-24">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
                How It Works
              </h2>
              <p className="text-lg text-muted-foreground">
                From a domain to a list of searches
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              <div className="relative">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
                  1
                </div>
                <h3 className="mb-2 text-xl font-semibold">Set a Target</h3>
                <p className="text-muted-foreground">
                  Type a domain or pick a public bug bounty program
                </p>
              </div>

              <div className="relative">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
                  2
                </div>
                <h3 className="mb-2 text-xl font-semibold">Open the Dorks</h3>
                <p className="text-muted-foreground">
                  Work down the list. It remembers which ones you already checked
                </p>
              </div>

              <div className="relative">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg">
                  3
                </div>
                <h3 className="mb-2 text-xl font-semibold">Keep What Works</h3>
                <p className="text-muted-foreground">
                  Save the good ones or export the list for your notes
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="container py-24">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              What You Can Find
            </h2>
            <p className="text-lg text-muted-foreground">
              A few things people usually look for first
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-6">
              <Target className="mb-3 h-8 w-8 text-primary" />
              <h3 className="mb-2 font-semibold">Disclosure Pages</h3>
              <p className="text-sm text-muted-foreground">
                Where a company wants bugs reported, and who reads them
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <Target className="mb-3 h-8 w-8 text-primary" />
              <h3 className="mb-2 font-semibold">Security.txt Files</h3>
              <p className="text-sm text-muted-foreground">
                The file many companies use to link their bounty program
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <Target className="mb-3 h-8 w-8 text-primary" />
              <h3 className="mb-2 font-semibold">Exposed Documentation</h3>
              <p className="text-sm text-muted-foreground">
                Swagger, Postman and GraphQL docs left open to everyone
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <Target className="mb-3 h-8 w-8 text-primary" />
              <h3 className="mb-2 font-semibold">Login Portals</h3>
              <p className="text-sm text-muted-foreground">
                Admin panels, staging logins and forgotten sign-up pages
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-border/40 bg-muted/30">
          <div className="container py-24 text-center">
            <div className="mx-auto max-w-2xl">
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Got a Target?
              </h2>
              <p className="mb-8 text-lg text-muted-foreground">
                Put it in and see what search engines already know about it
              </p>
              <Button size="lg" asChild className="glow">
                <Link href="/dork-search">
                  <Search className="mr-2 h-5 w-5" />
                  Start Searching
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

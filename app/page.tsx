import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { SecurityNotice } from "@/components/security-notice"
import { ArrowRight, CheckCircle, Shield, Zap, TrendingUp, Clock, Users, FileText, DollarSign, BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20 relative overflow-hidden">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-green-500/5 rounded-full blur-3xl"></div>
      </div>
      {/* Header */}
      <header className="relative z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer">
            <div className="h-8 w-8 rounded-lg overflow-hidden">
              <img src="/logo.png" alt="ExpenseFlow Logo" className="h-full w-full object-contain" />
            </div>
            <span className="font-bold text-xl">ExpenseFlow</span>
          </Link>
          <nav className="flex items-center gap-4">
            <ThemeToggle />
            <Link href="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Security Notice */}
      <SecurityNotice />

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary border border-primary/20">
                <TrendingUp className="h-4 w-4 mr-2" />
                Smart Expense Management
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">
                Streamline Your
                <span className="text-primary"> Expense Management</span>
              </h1>
              <p className="text-xl text-muted-foreground text-pretty">
                Automate expense approvals with intelligent workflows, OCR receipt scanning, and multi-currency support.
                Built for modern teams.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/auth/signup">
                  <Button size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-shadow">
                    Start Free Trial <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/auth/signin">
                  <Button size="lg" variant="outline" className="gap-2">
                    Sign In
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  14-day free trial
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  No credit card required
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-primary/5 rounded-3xl blur-3xl"></div>
              <div className="relative bg-card border rounded-2xl p-6 shadow-2xl">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Recent Expenses</h3>
                    <div className="flex gap-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                      <div className="h-2 w-2 bg-red-500 rounded-full"></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Office Supplies</p>
                          <p className="text-xs text-muted-foreground">Approved</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">$234.50</p>
                        <p className="text-xs text-green-600">✓ Paid</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <Clock className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Travel Expenses</p>
                          <p className="text-xs text-muted-foreground">Pending</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">$1,250.00</p>
                        <p className="text-xs text-yellow-600">⏳ Review</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <DollarSign className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Client Dinner</p>
                          <p className="text-xs text-muted-foreground">Approved</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">$89.75</p>
                        <p className="text-xs text-green-600">✓ Paid</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary border border-primary/20 mb-4">
              <Shield className="h-4 w-4 mr-2" />
              Powerful Features
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to manage expenses</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From receipt scanning to approval workflows, we've got you covered with enterprise-grade features.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mb-6 shadow-lg">
                  <Zap className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-xl mb-3">Smart Workflows</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Configure multi-level approvals with conditional rules based on amount, percentage, or specific approvers
                </p>
                <div className="mt-4 flex items-center text-sm text-primary">
                  <ArrowRight className="h-4 w-4 mr-1" />
                  Learn more
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/5 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-6 shadow-lg">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-xl mb-3">OCR Receipt Scanning</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Automatically extract expense details from receipts using advanced OCR technology
                </p>
                <div className="mt-4 flex items-center text-sm text-green-600">
                  <ArrowRight className="h-4 w-4 mr-1" />
                  Learn more
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-6 shadow-lg">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-xl mb-3">Multi-Currency Support</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Handle expenses in any currency with real-time conversion to your company's default currency
                </p>
                <div className="mt-4 flex items-center text-sm text-blue-600">
                  <ArrowRight className="h-4 w-4 mr-1" />
                  Learn more
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Trusted by teams worldwide</h2>
              <p className="text-muted-foreground">Join thousands of companies streamlining their expense management</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                  <Users className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="text-3xl font-bold text-primary mb-1">10K+</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-green-600 mb-1">500K+</div>
                <div className="text-sm text-muted-foreground">Expenses Processed</div>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                  <DollarSign className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-blue-600 mb-1">$50M+</div>
                <div className="text-sm text-muted-foreground">Money Managed</div>
              </div>
              <div className="text-center">
                <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-purple-600 mb-1">99%</div>
                <div className="text-sm text-muted-foreground">Accuracy Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg overflow-hidden">
                  <img src="/logo.png" alt="ExpenseFlow Logo" className="h-full w-full object-contain" />
                </div>
                <span className="font-bold text-xl">ExpenseFlow</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Smart expense management for modern teams. Streamline approvals, automate workflows, and gain insights.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground transition-colors">Features</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">API</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Integrations</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground transition-colors">Help Center</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Status</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">© 2025 ExpenseFlow. All rights reserved.</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>Made with ❤️ for modern teams</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

import { redirect } from "next/navigation"
import { getSession } from '@/lib/auth'
import Link from "next/link"
import { SignupForm } from "@/components/signup-form"

export default async function SignUpPage() {
  const user = await getSession()

  if (user) {
    redirect("/onboarding")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">E</span>
            </div>
            <span className="font-bold text-2xl">ExpenseFlow</span>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Get started</h1>
          <p className="text-muted-foreground">Create your account to begin managing expenses</p>
        </div>

        <div className="bg-card border rounded-lg p-8 shadow-sm">
          <SignupForm />

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/auth/signin" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

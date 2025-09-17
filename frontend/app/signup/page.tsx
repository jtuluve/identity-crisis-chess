import { Navigation } from "@/components/navigation"
import { SignupForm } from "@/components/auth/signup-form"

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-balance">Create Account</h1>
            <p className="text-muted-foreground mt-2">Join the chess revolution and start playing</p>
          </div>
          <SignupForm />
        </div>
      </div>
    </div>
  )
}

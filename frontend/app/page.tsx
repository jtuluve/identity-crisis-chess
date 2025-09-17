import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Crown, Users, Settings, Zap, Trophy, Gamepad2 } from "lucide-react"
import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">Identity Crisis Chess</h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 text-pretty">
            Chess, but it's having an identity crisis.
          </p>
          <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto text-pretty">
            Create custom rules, design unique starting positions, and challenge friends to games that break all the
            traditional chess conventions.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/matchmaking">
              <Button size="lg" className="w-full sm:w-auto">
                <Crown className="h-5 w-5 mr-2" />
                Quick Match
              </Button>
            </Link>
            <Link href="/custom">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                <Settings className="h-5 w-5 mr-2" />
                Custom Rules
              </Button>
            </Link>
            <Link href="/rooms">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <Users className="h-5 w-5 mr-2" />
                Join Room
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-foreground">What Makes This Different</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Custom Rules
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Design your own chess variants with custom piece movements, starting positions, and victory
                  conditions.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Multiplayer Rooms
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Create private rooms, invite friends, and play with your custom rule sets in real-time.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  Share & Discover
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Share your creative rule sets with the community and discover new ways to play chess.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Quick Start Section */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-8 text-foreground">Ready to Break the Rules?</h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/matchmaking">
                <Button size="lg" className="w-full sm:w-auto">
                  <Gamepad2 className="h-5 w-5 mr-2" />
                  Find Match Now
                </Button>
              </Link>
              <Link href="/custom">
                <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                  <Settings className="h-5 w-5 mr-2" />
                  Create Custom Rules
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { Crown, Users, Settings, User } from "lucide-react"

export function Navigation() {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2">
              <Crown className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-foreground">Identity Crisis Chess</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <Link href="/game/new">
              <Button variant="ghost" size="sm">
                <Crown className="h-4 w-4 mr-2" />
                Play Game
              </Button>
            </Link>
            <Link href="/custom">
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Custom Rules
              </Button>
            </Link>
            <Link href="/rooms">
              <Button variant="ghost" size="sm">
                <Users className="h-4 w-4 mr-2" />
                Join Room
              </Button>
            </Link>
            <Link href="/profile/me">
              <Button variant="ghost" size="sm">
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </Link>
            <ModeToggle />
          </div>
        </div>
      </div>
    </nav>
  )
}

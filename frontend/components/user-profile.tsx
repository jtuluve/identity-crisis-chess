"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trophy, Crown, Settings, TrendingUp, Target, Clock, Users, Gamepad2 } from "lucide-react"

interface GameHistory {
  id: string
  opponent: string
  result: "win" | "loss" | "draw"
  gameMode: "classic" | "custom"
  customRulesetName?: string
  date: Date
  duration: number // in minutes
}

interface CustomRuleset {
  id: string
  name: string
  description: string
  createdAt: Date
  timesPlayed: number
  rating: number
}

interface UserStats {
  totalGames: number
  wins: number
  losses: number
  draws: number
  winRate: number
  favoriteMode: "classic" | "custom"
  longestWinStreak: number
  averageGameTime: number
}

interface UserProfileProps {
  username: string
}

// Mock data - in a real app this would come from a backend
const mockGameHistory: GameHistory[] = [
  {
    id: "game-1",
    opponent: "Alice",
    result: "win",
    gameMode: "classic",
    date: new Date(Date.now() - 86400000), // 1 day ago
    duration: 25,
  },
  {
    id: "game-2",
    opponent: "Bob",
    result: "loss",
    gameMode: "custom",
    customRulesetName: "Chaos Chess",
    date: new Date(Date.now() - 172800000), // 2 days ago
    duration: 18,
  },
  {
    id: "game-3",
    opponent: "Charlie",
    result: "win",
    gameMode: "classic",
    date: new Date(Date.now() - 259200000), // 3 days ago
    duration: 32,
  },
  {
    id: "game-4",
    opponent: "Diana",
    result: "draw",
    gameMode: "custom",
    customRulesetName: "King's Gambit Plus",
    date: new Date(Date.now() - 345600000), // 4 days ago
    duration: 45,
  },
  {
    id: "game-5",
    opponent: "Eve",
    result: "win",
    gameMode: "classic",
    date: new Date(Date.now() - 432000000), // 5 days ago
    duration: 28,
  },
]

const mockCustomRulesets: CustomRuleset[] = [
  {
    id: "ruleset-1",
    name: "Chaos Chess",
    description: "Pieces can move in any direction, but only 3 squares at a time",
    createdAt: new Date(Date.now() - 604800000), // 1 week ago
    timesPlayed: 12,
    rating: 4.2,
  },
  {
    id: "ruleset-2",
    name: "King's Gambit Plus",
    description: "Enhanced king movement with special capture rules",
    createdAt: new Date(Date.now() - 1209600000), // 2 weeks ago
    timesPlayed: 8,
    rating: 3.8,
  },
  {
    id: "ruleset-3",
    name: "Pawn Revolution",
    description: "Pawns can move backwards and have enhanced promotion options",
    createdAt: new Date(Date.now() - 1814400000), // 3 weeks ago
    timesPlayed: 15,
    rating: 4.5,
  },
]

const calculateStats = (games: GameHistory[]): UserStats => {
  const totalGames = games.length
  const wins = games.filter((g) => g.result === "win").length
  const losses = games.filter((g) => g.result === "loss").length
  const draws = games.filter((g) => g.result === "draw").length
  const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0

  const classicGames = games.filter((g) => g.gameMode === "classic").length
  const customGames = games.filter((g) => g.gameMode === "custom").length
  const favoriteMode = classicGames >= customGames ? "classic" : "custom"

  const averageGameTime = totalGames > 0 ? games.reduce((sum, game) => sum + game.duration, 0) / totalGames : 0

  // Calculate longest win streak
  let longestWinStreak = 0
  let currentStreak = 0
  for (const game of games.reverse()) {
    if (game.result === "win") {
      currentStreak++
      longestWinStreak = Math.max(longestWinStreak, currentStreak)
    } else {
      currentStreak = 0
    }
  }

  return {
    totalGames,
    wins,
    losses,
    draws,
    winRate,
    favoriteMode,
    longestWinStreak,
    averageGameTime,
  }
}

export function UserProfile({ username }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState("overview")

  const isOwnProfile = username === "me" // In a real app, check against current user
  const displayName = isOwnProfile ? "You" : username
  const stats = calculateStats(mockGameHistory)

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const getResultColor = (result: string) => {
    switch (result) {
      case "win":
        return "text-green-600 dark:text-green-400"
      case "loss":
        return "text-red-600 dark:text-red-400"
      case "draw":
        return "text-yellow-600 dark:text-yellow-400"
      default:
        return "text-muted-foreground"
    }
  }

  const getResultBadge = (result: string) => {
    switch (result) {
      case "win":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Win</Badge>
      case "loss":
        return <Badge variant="destructive">Loss</Badge>
      case "draw":
        return <Badge variant="secondary">Draw</Badge>
      default:
        return <Badge variant="outline">{result}</Badge>
    }
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-4 gap-6">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* User Info */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={`/placeholder.svg?height=80&width=80&query=chess+player+avatar`} />
                  <AvatarFallback className="text-2xl">{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-bold">{displayName}</h1>
                  <p className="text-muted-foreground">Chess Enthusiast</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    <Crown className="h-3 w-3 mr-1" />
                    Rating: 1247
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Games:</span>
                <span className="font-medium">{stats.totalGames}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Win Rate:</span>
                <span className="font-medium">{stats.winRate.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Win Streak:</span>
                <span className="font-medium">{stats.longestWinStreak}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg. Game:</span>
                <span className="font-medium">{formatDuration(Math.round(stats.averageGameTime))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Favorite Mode:</span>
                <span className="font-medium capitalize">{stats.favoriteMode}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="games">Game History</TabsTrigger>
              <TabsTrigger value="rulesets">Custom Rules</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-green-600">{stats.wins}</p>
                        <p className="text-sm text-muted-foreground">Wins</p>
                      </div>
                      <Trophy className="h-8 w-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-red-600">{stats.losses}</p>
                        <p className="text-sm text-muted-foreground">Losses</p>
                      </div>
                      <Target className="h-8 w-8 text-red-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-yellow-600">{stats.draws}</p>
                        <p className="text-sm text-muted-foreground">Draws</p>
                      </div>
                      <Users className="h-8 w-8 text-yellow-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockGameHistory.slice(0, 3).map((game) => (
                      <div key={game.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Gamepad2 className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">vs {game.opponent}</p>
                            <p className="text-sm text-muted-foreground">
                              {game.gameMode === "custom" ? game.customRulesetName : "Classic Chess"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {getResultBadge(game.result)}
                          <p className="text-xs text-muted-foreground mt-1">{formatDate(game.date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Game History Tab */}
            <TabsContent value="games">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Game History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {mockGameHistory.map((game) => (
                        <div key={game.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium">{game.opponent.charAt(0).toUpperCase()}</span>
                            </div>
                            <div>
                              <p className="font-medium">vs {game.opponent}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>{game.gameMode === "custom" ? game.customRulesetName : "Classic Chess"}</span>
                                <span>•</span>
                                <span>{formatDuration(game.duration)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            {getResultBadge(game.result)}
                            <p className="text-sm text-muted-foreground mt-1">{formatDate(game.date)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Custom Rulesets Tab */}
            <TabsContent value="rulesets">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Custom Rulesets
                    </CardTitle>
                    {isOwnProfile && (
                      <Button size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        Create New
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockCustomRulesets.map((ruleset) => (
                      <div key={ruleset.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium">{ruleset.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{ruleset.description}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium">{ruleset.rating}</span>
                            <Trophy className="h-4 w-4 text-yellow-500" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>Created {formatDate(ruleset.createdAt)}</span>
                          <span>{ruleset.timesPlayed} games played</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

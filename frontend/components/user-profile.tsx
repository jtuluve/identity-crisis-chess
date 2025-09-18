// frontend/components/user-profile.tsx
"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trophy, Crown, Settings, TrendingUp, Target, Clock, Users, Gamepad2 } from "lucide-react"
import { userApi } from "@/lib/api/user-api"
import { UserProfile as UserProfileType, PlayerGame, BoardConfig, GameStatus, Turn } from "@/types/user.types"
import { useAuth } from "@/lib/auth/auth-context"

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

const calculateStats = (playerGames: PlayerGame[]): UserStats => {
  const games = playerGames.map(pg => pg.game);
  const totalGames = games.length
  
  // TODO: fix
  const wins = playerGames.filter(pg => pg.game.status === GameStatus.CHECKMATE && pg.color === Turn.WHITE).length;
  const losses = playerGames.filter(pg => pg.game.status === GameStatus.CHECKMATE && pg.color === Turn.BLACK).length; 
  const draws = games.filter((g) => g.status === GameStatus.DRAW || g.status === GameStatus.STALEMATE).length
  const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0

  const classicGames = games.filter((g) => !g.boardConfigId).length
  const customGames = games.filter((g) => g.boardConfigId).length
  const favoriteMode = classicGames >= customGames ? "classic" : "custom"

  const averageGameTime = 0;
  let longestWinStreak = 0; 
  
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
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("overview")
  const [userProfile, setUserProfile] = useState<UserProfileType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserProfile = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await userApi.getUserProfile(username)
        setUserProfile(data)
      } catch (err) {
        setError("Failed to load user profile.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, [username])

  if (loading) {
    return <div className="container mx-auto px-4 py-6 text-center">Loading profile...</div>
  }

  if (error) {
    return <div className="container mx-auto px-4 py-6 text-center text-red-500">{error}</div>
  }

  if (!userProfile) {
    return <div className="container mx-auto px-4 py-6 text-center">User profile not found.</div>
  }

  const isOwnProfile = currentUser?.username === username;
  const displayName = isOwnProfile ? "You" : userProfile.username
  const stats = calculateStats(userProfile.playerGames)

  const formatDate = (dateString: Date | string) => {
    const date = new Date(dateString);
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

  const getResultBadge = (status: GameStatus, playerColor: Turn) => {
    // TODO: fix / check
    if (status === GameStatus.CHECKMATE) {
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Win</Badge>;
    } else if (status === GameStatus.DRAW || status === GameStatus.STALEMATE) {
      return <Badge variant="secondary">Draw</Badge>;
    } else if (status === GameStatus.RESIGNED) {
      return <Badge variant="destructive">Loss</Badge>;
    }
    return <Badge variant="outline">{status}</Badge>;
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
                    {userProfile.playerGames.slice(0, 3).map((playerGame) => {
                      const opponentPlayerGame = playerGame.game.playerGames.find(pg => pg.user.username !== userProfile.username);
                      const opponentUsername = opponentPlayerGame ? opponentPlayerGame.user.username : 'Unknown';
                      return (
                        <div key={playerGame.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Gamepad2 className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">vs {opponentUsername}</p>
                              <p className="text-sm text-muted-foreground">
                                {playerGame.game.boardConfig ? playerGame.game.boardConfig.name : "Classic Chess"}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            {getResultBadge(playerGame.game.status, playerGame.color)}
                            <p className="text-xs text-muted-foreground mt-1">{formatDate(playerGame.game.createdAt)}</p>
                          </div>
                        </div>
                      );
                    })}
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
                      {userProfile.playerGames.map((playerGame) => {
                        const opponentPlayerGame = playerGame.game.playerGames.find(pg => pg.user.username !== userProfile.username);
                        const opponentUsername = opponentPlayerGame ? opponentPlayerGame.user.username : 'Unknown';
                        return (
                          <div key={playerGame.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium">{opponentUsername.charAt(0).toUpperCase()}</span>
                              </div>
                              <div>
                                <p className="font-medium">vs {opponentUsername}</p>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <span>{playerGame.game.boardConfig ? playerGame.game.boardConfig.name : "Classic Chess"}</span>
                                  <span>•</span>
                                  <span>{formatDuration(0)} {/* TODO: fix or remove */}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              {getResultBadge(playerGame.game.status, playerGame.color)}
                              <p className="text-sm text-muted-foreground mt-1">{formatDate(playerGame.game.createdAt)}</p>
                            </div>
                          </div>
                        );
                      })}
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
                    {userProfile.boardConfigs.map((ruleset) => (
                      <div key={ruleset.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium">{ruleset.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{ruleset.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>Created {formatDate(ruleset.createdAt)}</span>
                          <span>{/* TODO: Placeholder for games played */} games played</span>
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
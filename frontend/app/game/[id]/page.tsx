import { GameInterface } from "@/components/game-interface"
import { Navigation } from "@/components/navigation"

interface GamePageProps {
  params: {
    id: string
  }
}

export default function GamePage({ params }: GamePageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <GameInterface gameId={params.id} />
    </div>
  )
}

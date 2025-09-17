import { GameInterface } from "@/components/game-interface"
import { Navigation } from "@/components/navigation"

interface GamePageProps {
  params: Promise<{
    id: string
  }>
}

export default async function GamePage({ params }: GamePageProps) {
  const { id } = await params
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <GameInterface gameId={id} />
    </div>
  )
}

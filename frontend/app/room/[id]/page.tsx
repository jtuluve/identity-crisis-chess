import { Navigation } from "@/components/navigation"
import { RoomInterface } from "@/components/room-interface"

interface RoomPageProps {
  params: {
    id: string
  }
}

export default function RoomPage({ params }: RoomPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <RoomInterface roomId={params.id} />
    </div>
  )
}

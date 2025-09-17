import { Navigation } from "@/components/navigation"
import { RoomInterface } from "@/components/room-interface"

interface RoomPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { id } = await params
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <RoomInterface roomId={id} />
    </div>
  )
}

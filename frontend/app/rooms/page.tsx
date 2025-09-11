import { Navigation } from "@/components/navigation"
import { RoomsLobby } from "@/components/rooms-lobby"

export default function RoomsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <RoomsLobby />
    </div>
  )
}

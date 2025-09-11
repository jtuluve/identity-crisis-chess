import { Navigation } from "@/components/navigation"
import { UserProfile } from "@/components/user-profile"

interface ProfilePageProps {
  params: {
    username: string
  }
}

export default function ProfilePage({ params }: ProfilePageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <UserProfile username={params.username} />
    </div>
  )
}

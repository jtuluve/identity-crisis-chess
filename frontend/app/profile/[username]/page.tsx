import { Navigation } from "@/components/navigation"
import { UserProfile } from "@/components/user-profile"

interface ProfilePageProps {
  params: Promise<{
    username: string
  }>
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <UserProfile username={username} />
    </div>
  )
}

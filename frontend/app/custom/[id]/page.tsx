import { Navigation } from "@/components/navigation"
import { CustomRulesViewer } from "@/components/custom-rules-viewer"

interface CustomRulesPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function CustomRulesPage({ params }: CustomRulesPageProps) {
  const { id } = await params
  
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <CustomRulesViewer rulesetId={id} />
    </div>
  )
}

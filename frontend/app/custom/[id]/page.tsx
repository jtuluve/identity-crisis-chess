import { Navigation } from "@/components/navigation"
import { CustomRulesViewer } from "@/components/custom-rules-viewer"

interface CustomRulesPageProps {
  params: {
    id: string
  }
}

export default function CustomRulesPage({ params }: CustomRulesPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <CustomRulesViewer rulesetId={params.id} />
    </div>
  )
}

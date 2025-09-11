import { Navigation } from "@/components/navigation"
import { CustomRulesBuilder } from "@/components/custom-rules-builder"

export default function CustomRulesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <CustomRulesBuilder />
    </div>
  )
}

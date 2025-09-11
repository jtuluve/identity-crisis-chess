"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Eye, Play, Share } from "lucide-react"

interface CustomRulesViewerProps {
  rulesetId: string
}

export function CustomRulesViewer({ rulesetId }: CustomRulesViewerProps) {
  // This would normally fetch the ruleset from a database
  // For now, showing a placeholder

  return (
    <div className="container mx-auto px-4 py-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Custom Ruleset: {rulesetId}
            </CardTitle>
            <div className="flex gap-2">
              <Button>
                <Play className="h-4 w-4 mr-2" />
                Play Game
              </Button>
              <Button variant="outline">
                <Share className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Custom ruleset viewer for ID: {rulesetId}</p>
            <p className="text-sm text-muted-foreground mt-2">
              This would display the saved custom ruleset and allow playing with it.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

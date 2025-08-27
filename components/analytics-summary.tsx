"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Minus, Target, Clock, Brain } from "lucide-react"
import type { StudentProgress } from "@/types/quiz"
import { ProgressAnalytics } from "@/lib/analytics"

interface AnalyticsSummaryProps {
  progress: StudentProgress
}

export function AnalyticsSummary({ progress }: AnalyticsSummaryProps) {
  const analytics = ProgressAnalytics.generateComprehensiveAnalytics(progress)
  const insights = ProgressAnalytics.generateInsights(progress)

  const TrendIcon =
    analytics.overallPerformance.trend === "improving"
      ? TrendingUp
      : analytics.overallPerformance.trend === "declining"
        ? TrendingDown
        : Minus

  const trendColor =
    analytics.overallPerformance.trend === "improving"
      ? "text-green-500"
      : analytics.overallPerformance.trend === "declining"
        ? "text-red-500"
        : "text-gray-500"

  return (
    <div className="space-y-6">
      {/* Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-500" />
            Performance Analytics
          </CardTitle>
          <CardDescription>Comprehensive analysis of your learning progress</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{analytics.overallPerformance.accuracy}%</div>
              <div className="text-sm text-muted-foreground">Overall Accuracy</div>
              <div className="flex items-center justify-center mt-2">
                <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                <span className={`text-sm ml-1 ${trendColor}`}>{analytics.overallPerformance.trend}</span>
              </div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{analytics.learningVelocity.consistencyScore}%</div>
              <div className="text-sm text-muted-foreground">Consistency Score</div>
              <div className="text-xs text-muted-foreground mt-1">Score stability</div>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">+{analytics.learningVelocity.learningRate}</div>
              <div className="text-sm text-muted-foreground">Learning Rate</div>
              <div className="text-xs text-muted-foreground mt-1">Points per session</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Topic Mastery */}
      <Card>
        <CardHeader>
          <CardTitle>Topic Mastery Analysis</CardTitle>
          <CardDescription>Your performance across different economics topics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.topicAnalysis.topicScores.map((topic) => (
              <div key={topic.topic} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{topic.topic}</span>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        topic.masteryLevel === "advanced"
                          ? "default"
                          : topic.masteryLevel === "intermediate"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {topic.masteryLevel}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{topic.accuracy}%</span>
                  </div>
                </div>
                <Progress value={topic.accuracy} className="h-2" />
                <div className="text-xs text-muted-foreground">{topic.questionsAttempted} questions attempted</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights & Predictions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            AI Insights & Predictions
          </CardTitle>
          <CardDescription>Personalized insights based on your learning patterns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {insights.map((insight, index) => (
            <div key={index} className="p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
              <p className="text-sm">{insight}</p>
            </div>
          ))}

          {analytics.predictions.estimatedTimeToMastery > 0 && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="font-semibold">Mastery Prediction</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Based on your current learning rate, you're estimated to achieve mastery (80% accuracy) in approximately{" "}
                <strong>{analytics.predictions.estimatedTimeToMastery} more sessions</strong>.
              </p>
            </div>
          )}

          {analytics.predictions.nextWeakArea && (
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="font-semibold text-orange-800 mb-1">Recommended Focus Area</div>
              <p className="text-sm text-orange-700">
                Consider spending extra time on <strong>{analytics.predictions.nextWeakArea}</strong>
                in your next study session.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

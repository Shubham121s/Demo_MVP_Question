"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, TrendingUp, Target, Award } from "lucide-react"
import type { StudentProgress } from "@/types/quiz"
import { loadProgressFromLocalStorage } from "@/lib/quiz-utils"
import Link from "next/link"

export default function HomePage() {
  const [progress, setProgress] = useState<StudentProgress | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedProgress = loadProgressFromLocalStorage()
    setProgress(savedProgress)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your progress...</p>
        </div>
      </div>
    )
  }

  const currentLevel = progress?.currentLevel || "easy"
  const totalScore = progress ? Math.round((progress.correctAnswers / progress.totalQuestions) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 text-balance">A-Level Economics Learning Platform</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto text-pretty">
            Master AQA Paper 3 Economics with adaptive quizzes that adjust to your skill level
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Level</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{currentLevel}</div>
              <Badge
                variant={currentLevel === "easy" ? "secondary" : currentLevel === "medium" ? "default" : "destructive"}
              >
                {currentLevel === "easy" ? "Beginner" : currentLevel === "medium" ? "Intermediate" : "Advanced"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalScore}%</div>
              <p className="text-xs text-muted-foreground">
                {progress ? `${progress.correctAnswers}/${progress.totalQuestions} correct` : "No attempts yet"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Questions Completed</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress?.totalQuestions || 0}</div>
              <p className="text-xs text-muted-foreground">Keep practicing to improve!</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Weak Areas</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress?.weakAreas.length || 0}</div>
              <p className="text-xs text-muted-foreground">Topics to focus on</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                Start Quiz
              </CardTitle>
              <CardDescription>Take an adaptive quiz that adjusts to your current skill level</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/quiz">
                <Button className="w-full" size="lg">
                  Begin Quiz Session
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground mt-2 text-center">Starting at {currentLevel} level</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                View Dashboard
              </CardTitle>
              <CardDescription>Track your progress, scores, and identify areas for improvement</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full bg-transparent" size="lg">
                  View Progress
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground mt-2 text-center">Detailed analytics and insights</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Progress */}
        {progress && progress.scoreHistory.length > 0 && (
          <Card className="max-w-4xl mx-auto mt-8">
            <CardHeader>
              <CardTitle>Recent Performance</CardTitle>
              <CardDescription>Your last few quiz scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                {progress.scoreHistory.slice(-5).map((score, index) => (
                  <Badge key={index} variant="outline">
                    {score.score}% ({new Date(score.date).toLocaleDateString()})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

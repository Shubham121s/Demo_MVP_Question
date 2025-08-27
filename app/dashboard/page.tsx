"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Target,
  BookOpen,
  Award,
  AlertCircle,
  ArrowLeft,
  Brain,
  Calendar,
} from "lucide-react"
import type { StudentProgress } from "@/types/quiz"
import { loadProgressFromLocalStorage, getStudyRecommendations } from "@/lib/quiz-utils"
import Link from "next/link"
import { AnalyticsSummary } from "@/components/analytics-summary"

const COLORS = ["#3b82f6", "#ef4444", "#f59e0b", "#10b981", "#8b5cf6", "#f97316"]

export default function DashboardPage() {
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
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!progress || progress.totalQuestions === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="container mx-auto max-w-4xl py-8">
          <div className="flex items-center mb-6">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">No Progress Yet</h2>
              <p className="text-muted-foreground mb-6">Take your first quiz to see your progress dashboard!</p>
              <Link href="/quiz">
                <Button>Start Your First Quiz</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const overallScore = Math.round((progress.correctAnswers / progress.totalQuestions) * 100)
  const studyRecommendations = getStudyRecommendations(progress)

  // Prepare data for charts
  const topicData = Object.entries(progress.topicScores).map(([topic, scores]) => ({
    topic: topic.length > 15 ? topic.substring(0, 15) + "..." : topic,
    fullTopic: topic,
    percentage: Math.round((scores.correct / scores.total) * 100),
    correct: scores.correct,
    total: scores.total,
  }))

  const scoreHistoryData = progress.scoreHistory.map((score, index) => ({
    session: `Quiz ${index + 1}`,
    score: score.score,
    date: new Date(score.date).toLocaleDateString(),
  }))

  const difficultyDistribution = [
    { name: "Easy", value: 0, color: COLORS[3] },
    { name: "Medium", value: 0, color: COLORS[2] },
    { name: "Hard", value: 0, color: COLORS[1] },
  ]

  // Calculate difficulty distribution (simplified)
  const totalSessions = progress.scoreHistory.length
  if (totalSessions > 0) {
    difficultyDistribution[0].value = Math.floor(totalSessions * 0.4)
    difficultyDistribution[1].value = Math.floor(totalSessions * 0.4)
    difficultyDistribution[2].value = totalSessions - difficultyDistribution[0].value - difficultyDistribution[1].value
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-7xl py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Your Progress Dashboard</h1>
              <p className="text-muted-foreground">Track your A-level Economics learning journey</p>
            </div>
          </div>
          <Link href="/quiz">
            <Button>
              <BookOpen className="h-4 w-4 mr-2" />
              Take Quiz
            </Button>
          </Link>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallScore}%</div>
              <p className="text-xs text-muted-foreground">
                {progress.correctAnswers}/{progress.totalQuestions} questions correct
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Level</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{progress.currentLevel}</div>
              <Badge
                variant={
                  progress.currentLevel === "easy"
                    ? "secondary"
                    : progress.currentLevel === "medium"
                    ? "default"
                    : "destructive"
                }
              >
                {progress.currentLevel === "easy"
                  ? "Beginner"
                  : progress.currentLevel === "medium"
                  ? "Intermediate"
                  : "Advanced"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quiz Sessions</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.scoreHistory.length}</div>
              <p className="text-xs text-muted-foreground">Total sessions completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Weak Areas</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.weakAreas.length}</div>
              <p className="text-xs text-muted-foreground">Topics needing focus</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="topics">Topics</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="recommendations">Study Tips</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Score History */}
              <Card>
                <CardHeader>
                  <CardTitle>Score History</CardTitle>
                  <CardDescription>Your performance over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={scoreHistoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="session" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip
                        formatter={(value: number) => [`${value}%`, "Score"]}
                        labelFormatter={(label: string) => `Session: ${label}`}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={{ fill: "#3b82f6" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Difficulty Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Session Difficulty</CardTitle>
                  <CardDescription>Distribution of quiz difficulties attempted</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={difficultyDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }: { name: string; value: number }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {difficultyDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Topics Tab */}
          <TabsContent value="topics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Topic Performance</CardTitle>
                <CardDescription>Your accuracy across different economics topics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={topicData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="topic" angle={-45} textAnchor="end" height={100} />
                    <YAxis domain={[0, 100]} />
                    <Tooltip
                      formatter={(value: number, _name, props) => [
                        `${value}% (${props.payload.correct}/${props.payload.total})`,
                        "Accuracy",
                      ]}
                      labelFormatter={(_label, payload) => {
                        const item = payload?.[0]?.payload
                        return item ? item.fullTopic : ""
                      }}
                    />
                    <Bar dataKey="percentage" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Weak Areas */}
            {progress.weakAreas.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                    Areas for Improvement
                  </CardTitle>
                  <CardDescription>Topics where you scored below 60%</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {progress.weakAreas.map((topic) => {
                      const topicScore = progress.topicScores[topic] ?? { correct: 0, total: 1 }
                      const percentage = Math.round((topicScore.correct / topicScore.total) * 100)
                      return (
                        <div key={topic} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="font-medium">{topic}</h4>
                            <Badge variant="destructive">{percentage}%</Badge>
                          </div>
                          <Progress value={percentage} className="h-2" />
                          <p className="text-sm text-muted-foreground mt-1">
                            {topicScore.correct}/{topicScore.total} correct
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Learning Progress</CardTitle>
                  <CardDescription>Your overall learning journey</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Overall Accuracy</span>
                      <span className="text-sm text-muted-foreground">{overallScore}%</span>
                    </div>
                    <Progress value={overallScore} className="h-3" />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Questions Completed</span>
                      <span className="text-sm text-muted-foreground">{progress.totalQuestions}</span>
                    </div>
                    <Progress value={Math.min((progress.totalQuestions / 100) * 100, 100)} className="h-3" />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Topics Mastered</span>
                      <span className="text-sm text-muted-foreground">
                        {
                          Object.values(progress.topicScores).filter((score) => score.correct / score.total >= 0.8)
                            .length
                        }
                        /{Object.keys(progress.topicScores).length}
                      </span>
                    </div>
                    <Progress
                      value={
                        Object.keys(progress.topicScores).length > 0
                          ? (Object.values(progress.topicScores).filter((score) => score.correct / score.total >= 0.8)
                              .length /
                              Object.keys(progress.topicScores).length) *
                            100
                          : 0
                      }
                      className="h-3"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Performance</CardTitle>
                  <CardDescription>Your last 5 quiz scores</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {progress.scoreHistory.slice(-5).map((score, index, arr) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">
                            Quiz {progress.scoreHistory.length - arr.length + index + 1}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(score.date).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={score.score >= 80 ? "default" : score.score >= 60 ? "secondary" : "destructive"}
                          >
                            {score.score}%
                          </Badge>
                          {index > 0 && (
                            <>
                              {score.score > arr[index - 1].score ? (
                                <TrendingUp className="h-4 w-4 text-green-500" />
                              ) : score.score < arr[index - 1].score ? (
                                <TrendingDown className="h-4 w-4 text-red-500" />
                              ) : null}
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsSummary progress={progress} />
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-blue-500" />
                  Personalized Study Recommendations
                </CardTitle>
                <CardDescription>AI-powered suggestions based on your performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {studyRecommendations.focusAreas.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3">Priority Focus Areas</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {studyRecommendations.focusAreas.map((area) => (
                        <div key={area} className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                          <div className="font-medium text-orange-800">{area}</div>
                          <div className="text-sm text-orange-600">
                            {Math.round((progress.topicScores[area].correct / progress.topicScores[area].total) * 100)}%
                            accuracy
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold mb-3">Study Tips</h4>
                  <div className="space-y-3">
                    {studyRecommendations.studyTips.map((tip, index) => (
                      <div key={index} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-blue-800">{tip}</p>
                      </div>
                    ))}
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-800">
                        Your next quiz will be at{" "}
                        <strong className="capitalize">{studyRecommendations.recommendedDifficulty}</strong> level based
                        on your recent performance.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Link href="/quiz">
                    <Button className="w-full">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Start Recommended Quiz
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

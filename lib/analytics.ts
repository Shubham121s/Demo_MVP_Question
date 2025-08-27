import type { StudentProgress, Question } from "@/types/quiz"

export interface AnalyticsData {
  overallPerformance: {
    accuracy: number
    totalQuestions: number
    correctAnswers: number
    averageScore: number
    trend: "improving" | "stable" | "declining"
  }
  topicAnalysis: {
    strongestTopic: string | null
    weakestTopic: string | null
    topicScores: Array<{
      topic: string
      accuracy: number
      questionsAttempted: number
      masteryLevel: "beginner" | "intermediate" | "advanced"
    }>
  }
  difficultyProgression: {
    currentLevel: "easy" | "medium" | "hard"
    timeAtCurrentLevel: number
    readyForPromotion: boolean
    recommendedNextLevel: "easy" | "medium" | "hard"
  }
  learningVelocity: {
    questionsPerSession: number
    averageSessionTime: number
    consistencyScore: number
    learningRate: number
  }
  predictions: {
    estimatedTimeToMastery: number
    nextWeakArea: string | null
    recommendedStudyTime: number
  }
}

export class ProgressAnalytics {
  static generateComprehensiveAnalytics(progress: StudentProgress): AnalyticsData {
    const overallPerformance = this.analyzeOverallPerformance(progress)
    const topicAnalysis = this.analyzeTopicPerformance(progress)
    const difficultyProgression = this.analyzeDifficultyProgression(progress)
    const learningVelocity = this.analyzeLearningVelocity(progress)
    const predictions = this.generatePredictions(progress)

    return {
      overallPerformance,
      topicAnalysis,
      difficultyProgression,
      learningVelocity,
      predictions,
    }
  }

  private static analyzeOverallPerformance(progress: StudentProgress) {
    const accuracy = progress.totalQuestions > 0 ? (progress.correctAnswers / progress.totalQuestions) * 100 : 0
    const averageScore =
      progress.scoreHistory.length > 0
        ? progress.scoreHistory.reduce((sum, score) => sum + score.score, 0) / progress.scoreHistory.length
        : 0

    // Determine trend
    let trend: "improving" | "stable" | "declining" = "stable"
    if (progress.scoreHistory.length >= 3) {
      const recent = progress.scoreHistory.slice(-3)
      const older = progress.scoreHistory.slice(-6, -3)

      if (older.length > 0) {
        const recentAvg = recent.reduce((sum, score) => sum + score.score, 0) / recent.length
        const olderAvg = older.reduce((sum, score) => sum + score.score, 0) / older.length

        if (recentAvg > olderAvg + 5) trend = "improving"
        else if (recentAvg < olderAvg - 5) trend = "declining"
      }
    }

    return {
      accuracy: Math.round(accuracy),
      totalQuestions: progress.totalQuestions,
      correctAnswers: progress.correctAnswers,
      averageScore: Math.round(averageScore),
      trend,
    }
  }

  private static analyzeTopicPerformance(progress: StudentProgress) {
    const topicEntries = Object.entries(progress.topicScores)

    if (topicEntries.length === 0) {
      return {
        strongestTopic: null,
        weakestTopic: null,
        topicScores: [],
      }
    }

    const topicScores = topicEntries.map(([topic, scores]) => {
      const accuracy = (scores.correct / scores.total) * 100
      let masteryLevel: "beginner" | "intermediate" | "advanced" = "beginner"

      if (accuracy >= 80) masteryLevel = "advanced"
      else if (accuracy >= 60) masteryLevel = "intermediate"

      return {
        topic,
        accuracy: Math.round(accuracy),
        questionsAttempted: scores.total,
        masteryLevel,
      }
    })

    const sortedByAccuracy = [...topicScores].sort((a, b) => b.accuracy - a.accuracy)

    return {
      strongestTopic: sortedByAccuracy[0]?.topic || null,
      weakestTopic: sortedByAccuracy[sortedByAccuracy.length - 1]?.topic || null,
      topicScores,
    }
  }

  private static analyzeDifficultyProgression(progress: StudentProgress) {
    const sessionsAtCurrentLevel = this.estimateSessionsAtLevel(progress)
    const recentPerformance = progress.scoreHistory.slice(-3)
    const averageRecentScore =
      recentPerformance.length > 0
        ? recentPerformance.reduce((sum, score) => sum + score.score, 0) / recentPerformance.length
        : 0

    const readyForPromotion = averageRecentScore >= 75 && sessionsAtCurrentLevel >= 3

    let recommendedNextLevel = progress.currentLevel
    if (readyForPromotion) {
      if (progress.currentLevel === "easy") recommendedNextLevel = "medium"
      else if (progress.currentLevel === "medium") recommendedNextLevel = "hard"
    } else if (averageRecentScore < 50 && sessionsAtCurrentLevel >= 2) {
      if (progress.currentLevel === "hard") recommendedNextLevel = "medium"
      else if (progress.currentLevel === "medium") recommendedNextLevel = "easy"
    }

    return {
      currentLevel: progress.currentLevel,
      timeAtCurrentLevel: sessionsAtCurrentLevel,
      readyForPromotion,
      recommendedNextLevel,
    }
  }

  private static analyzeLearningVelocity(progress: StudentProgress) {
    const totalSessions = progress.scoreHistory.length
    const questionsPerSession = totalSessions > 0 ? progress.totalQuestions / totalSessions : 0

    // Calculate consistency (lower variance = higher consistency)
    const scores = progress.scoreHistory.map((s) => s.score)
    const averageScore = scores.reduce((sum, score) => sum + score, 0) / scores.length || 0
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - averageScore, 2), 0) / scores.length || 0
    const consistencyScore = Math.max(0, 100 - Math.sqrt(variance))

    // Learning rate based on improvement over time
    let learningRate = 0
    if (progress.scoreHistory.length >= 5) {
      const firstFive = progress.scoreHistory.slice(0, 5)
      const lastFive = progress.scoreHistory.slice(-5)
      const firstAvg = firstFive.reduce((sum, score) => sum + score.score, 0) / firstFive.length
      const lastAvg = lastFive.reduce((sum, score) => sum + score.score, 0) / lastFive.length
      learningRate = Math.max(0, lastAvg - firstAvg)
    }

    return {
      questionsPerSession: Math.round(questionsPerSession),
      averageSessionTime: 15, // Estimated 15 minutes per session
      consistencyScore: Math.round(consistencyScore),
      learningRate: Math.round(learningRate),
    }
  }

  private static generatePredictions(progress: StudentProgress) {
    const topicAnalysis = this.analyzeTopicPerformance(progress)
    const overallAccuracy = progress.totalQuestions > 0 ? (progress.correctAnswers / progress.totalQuestions) * 100 : 0

    // Estimate time to mastery (80% accuracy) based on current learning rate
    const targetAccuracy = 80
    const currentAccuracy = overallAccuracy
    const learningVelocity = this.analyzeLearningVelocity(progress)

    let estimatedTimeToMastery = 0
    if (currentAccuracy < targetAccuracy && learningVelocity.learningRate > 0) {
      const accuracyGap = targetAccuracy - currentAccuracy
      estimatedTimeToMastery = Math.ceil(accuracyGap / learningVelocity.learningRate)
    }

    // Next weak area to focus on
    const weakAreas = topicAnalysis.topicScores
      .filter((topic) => topic.accuracy < 60)
      .sort((a, b) => a.accuracy - b.accuracy)

    const nextWeakArea = weakAreas[0]?.topic || null

    // Recommended study time based on performance
    let recommendedStudyTime = 30 // Default 30 minutes
    if (overallAccuracy < 50) recommendedStudyTime = 45
    else if (overallAccuracy > 80) recommendedStudyTime = 20

    return {
      estimatedTimeToMastery,
      nextWeakArea,
      recommendedStudyTime,
    }
  }

  private static estimateSessionsAtLevel(progress: StudentProgress): number {
    // Simplified estimation - in a real app, you'd track this more precisely
    return Math.max(1, Math.floor(progress.scoreHistory.length / 2))
  }

  static generateInsights(progress: StudentProgress): string[] {
    const analytics = this.generateComprehensiveAnalytics(progress)
    const insights: string[] = []

    // Performance insights
    if (analytics.overallPerformance.trend === "improving") {
      insights.push("Great progress! Your scores are consistently improving.")
    } else if (analytics.overallPerformance.trend === "declining") {
      insights.push("Consider reviewing fundamental concepts to get back on track.")
    }

    // Topic insights
    if (analytics.topicAnalysis.strongestTopic) {
      insights.push(`You're excelling in ${analytics.topicAnalysis.strongestTopic}!`)
    }

    if (analytics.topicAnalysis.weakestTopic) {
      insights.push(`Focus more practice time on ${analytics.topicAnalysis.weakestTopic}.`)
    }

    // Difficulty insights
    if (analytics.difficultyProgression.readyForPromotion) {
      insights.push(`You're ready to advance to ${analytics.difficultyProgression.recommendedNextLevel} level!`)
    }

    // Learning velocity insights
    if (analytics.learningVelocity.consistencyScore < 50) {
      insights.push("Try to maintain more consistent study sessions for better results.")
    }

    // Prediction insights
    if (analytics.predictions.estimatedTimeToMastery > 0) {
      insights.push(
        `At your current pace, you'll master this subject in approximately ${analytics.predictions.estimatedTimeToMastery} more sessions.`,
      )
    }

    return insights
  }
}

export function trackQuizCompletion(
  progress: StudentProgress,
  questions: Question[],
  answers: (number | null)[],
  sessionDuration: number,
): void {
  // This would typically send data to an analytics service
  const analytics = ProgressAnalytics.generateComprehensiveAnalytics(progress)

  // Log analytics data (in a real app, this would go to your analytics service)
  console.log("[v0] Quiz Analytics:", {
    sessionId: Date.now(),
    questionsAnswered: questions.length,
    correctAnswers: answers.filter((answer, index) => answer === questions[index].correctAnswer).length,
    sessionDuration,
    currentLevel: progress.currentLevel,
    overallAccuracy: analytics.overallPerformance.accuracy,
    timestamp: new Date().toISOString(),
  })
}

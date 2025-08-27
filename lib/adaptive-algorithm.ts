import type { Question, StudentProgress } from "@/types/quiz"
import { economicsQuestions } from "@/data/questions"

export interface AdaptiveConfig {
  minQuestionsPerLevel: number
  promotionThreshold: number
  demotionThreshold: number
  weakAreaFocusRatio: number
  performanceWindowSize: number
}

const DEFAULT_CONFIG: AdaptiveConfig = {
  minQuestionsPerLevel: 10, // Minimum questions before level change
  promotionThreshold: 75, // Score needed to move up
  demotionThreshold: 50, // Score below which to move down
  weakAreaFocusRatio: 0.6, // 60% of questions from weak areas
  performanceWindowSize: 5, // Look at last 5 sessions for trends
}

export class AdaptiveQuestionEngine {
  private config: AdaptiveConfig

  constructor(config: AdaptiveConfig = DEFAULT_CONFIG) {
    this.config = config
  }

  /**
   * Select questions based on student's current performance and weak areas
   */
  selectAdaptiveQuestions(
    progress: StudentProgress | null,
    requestedDifficulty: "easy" | "medium" | "hard",
    count = 5,
  ): Question[] {
    if (!progress) {
      return this.getQuestionsForDifficulty(requestedDifficulty, count)
    }

    const weakTopics = this.identifyWeakAreas(progress)
    const strongTopics = this.identifyStrongAreas(progress)

    // Calculate how many questions should focus on weak areas
    const weakAreaQuestions = Math.floor(count * this.config.weakAreaFocusRatio)
    const regularQuestions = count - weakAreaQuestions

    const selectedQuestions: Question[] = []

    // First, select questions from weak areas
    if (weakTopics.length > 0 && weakAreaQuestions > 0) {
      const weakAreaPool = economicsQuestions.filter(
        (q) => q.difficulty === requestedDifficulty && weakTopics.includes(q.topic),
      )
      selectedQuestions.push(...this.shuffleArray(weakAreaPool).slice(0, weakAreaQuestions))
    }

    // Fill remaining slots with regular questions, avoiding already selected ones
    const remainingPool = economicsQuestions.filter(
      (q) => q.difficulty === requestedDifficulty && !selectedQuestions.some((selected) => selected.id === q.id),
    )

    selectedQuestions.push(...this.shuffleArray(remainingPool).slice(0, regularQuestions))

    // If we don't have enough questions, fill with any available questions
    if (selectedQuestions.length < count) {
      const fallbackPool = economicsQuestions.filter(
        (q) => q.difficulty === requestedDifficulty && !selectedQuestions.some((selected) => selected.id === q.id),
      )
      selectedQuestions.push(...fallbackPool.slice(0, count - selectedQuestions.length))
    }

    return this.shuffleArray(selectedQuestions).slice(0, count)
  }

  /**
   * Determine next difficulty level based on comprehensive performance analysis
   */
  determineNextDifficulty(
    progress: StudentProgress,
    currentDifficulty: "easy" | "medium" | "hard",
    recentScore: number,
  ): "easy" | "medium" | "hard" {
    const recentPerformance = this.analyzeRecentPerformance(progress)
    const overallPerformance = this.calculateOverallPerformance(progress)
    const questionsAtCurrentLevel = this.getQuestionsAtLevel(progress, currentDifficulty)

    // Don't change level if not enough questions attempted
    if (questionsAtCurrentLevel < this.config.minQuestionsPerLevel) {
      return currentDifficulty
    }

    // Consider both recent performance and overall trends
    const combinedScore = recentPerformance.averageScore * 0.7 + overallPerformance * 0.3

    // Check for promotion
    if (combinedScore >= this.config.promotionThreshold && recentPerformance.trend === "improving") {
      if (currentDifficulty === "easy") return "medium"
      if (currentDifficulty === "medium") return "hard"
      return "hard"
    }

    // Check for demotion
    if (combinedScore < this.config.demotionThreshold && recentPerformance.trend === "declining") {
      if (currentDifficulty === "hard") return "medium"
      if (currentDifficulty === "medium") return "easy"
      return "easy"
    }

    return currentDifficulty
  }

  /**
   * Analyze recent performance trends
   */
  private analyzeRecentPerformance(progress: StudentProgress): {
    averageScore: number
    trend: "improving" | "stable" | "declining"
    consistency: number
  } {
    const recentScores = progress.scoreHistory.slice(-this.config.performanceWindowSize)

    if (recentScores.length === 0) {
      return { averageScore: 0, trend: "stable", consistency: 0 }
    }

    const averageScore = recentScores.reduce((sum, score) => sum + score.score, 0) / recentScores.length

    // Calculate trend
    let trend: "improving" | "stable" | "declining" = "stable"
    if (recentScores.length >= 3) {
      const firstHalf = recentScores.slice(0, Math.floor(recentScores.length / 2))
      const secondHalf = recentScores.slice(Math.floor(recentScores.length / 2))

      const firstAvg = firstHalf.reduce((sum, score) => sum + score.score, 0) / firstHalf.length
      const secondAvg = secondHalf.reduce((sum, score) => sum + score.score, 0) / secondHalf.length

      if (secondAvg > firstAvg + 5) trend = "improving"
      else if (secondAvg < firstAvg - 5) trend = "declining"
    }

    // Calculate consistency (lower standard deviation = higher consistency)
    const variance =
      recentScores.reduce((sum, score) => sum + Math.pow(score.score - averageScore, 2), 0) / recentScores.length
    const consistency = Math.max(0, 100 - Math.sqrt(variance))

    return { averageScore, trend, consistency }
  }

  /**
   * Calculate overall performance percentage
   */
  private calculateOverallPerformance(progress: StudentProgress): number {
    if (progress.totalQuestions === 0) return 0
    return (progress.correctAnswers / progress.totalQuestions) * 100
  }

  /**
   * Count questions attempted at specific difficulty level
   */
  private getQuestionsAtLevel(progress: StudentProgress, difficulty: "easy" | "medium" | "hard"): number {
    // This is a simplified calculation - in a real app, you'd track this more precisely
    const totalSessions = progress.scoreHistory.length
    if (totalSessions === 0) return 0

    // Estimate based on current level and session history
    return Math.floor(totalSessions * 5) // Assuming 5 questions per session
  }

  /**
   * Identify topics where student is struggling
   */
  private identifyWeakAreas(progress: StudentProgress): string[] {
    return Object.entries(progress.topicScores)
      .filter(([, scores]) => {
        const percentage = (scores.correct / scores.total) * 100
        return percentage < 60 && scores.total >= 2 // At least 2 attempts
      })
      .map(([topic]) => topic)
      .sort((a, b) => {
        const aPercentage = (progress.topicScores[a].correct / progress.topicScores[a].total) * 100
        const bPercentage = (progress.topicScores[b].correct / progress.topicScores[b].total) * 100
        return aPercentage - bPercentage // Weakest first
      })
  }

  /**
   * Identify topics where student is performing well
   */
  private identifyStrongAreas(progress: StudentProgress): string[] {
    return Object.entries(progress.topicScores)
      .filter(([, scores]) => {
        const percentage = (scores.correct / scores.total) * 100
        return percentage >= 80 && scores.total >= 2
      })
      .map(([topic]) => topic)
  }

  /**
   * Get questions for a specific difficulty level
   */
  private getQuestionsForDifficulty(difficulty: "easy" | "medium" | "hard", count: number): Question[] {
    const filteredQuestions = economicsQuestions.filter((q) => q.difficulty === difficulty)
    return this.shuffleArray(filteredQuestions).slice(0, count)
  }

  /**
   * Shuffle array using Fisher-Yates algorithm
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  /**
   * Generate personalized study recommendations
   */
  generateStudyRecommendations(progress: StudentProgress): {
    focusAreas: string[]
    recommendedDifficulty: "easy" | "medium" | "hard"
    studyTips: string[]
  } {
    const weakAreas = this.identifyWeakAreas(progress)
    const recentPerformance = this.analyzeRecentPerformance(progress)

    const studyTips: string[] = []

    if (recentPerformance.trend === "declining") {
      studyTips.push("Consider reviewing fundamental concepts before attempting harder questions")
    }

    if (recentPerformance.consistency < 50) {
      studyTips.push("Focus on consistent practice to improve score stability")
    }

    if (weakAreas.length > 3) {
      studyTips.push("Concentrate on one topic at a time rather than spreading effort across all weak areas")
    }

    return {
      focusAreas: weakAreas.slice(0, 3), // Top 3 weak areas
      recommendedDifficulty: progress.currentLevel,
      studyTips,
    }
  }
}

// Export singleton instance
export const adaptiveEngine = new AdaptiveQuestionEngine()

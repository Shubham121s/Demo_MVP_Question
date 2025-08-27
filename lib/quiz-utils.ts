import type { Question, StudentProgress } from "@/types/quiz"
import { economicsQuestions } from "@/data/questions"
import { adaptiveEngine } from "./adaptive-algorithm"

export function getQuestionsForDifficulty(difficulty: "easy" | "medium" | "hard", count = 5): Question[] {
  const filteredQuestions = economicsQuestions.filter((q) => q.difficulty === difficulty)
  return filteredQuestions.slice(0, count)
}

export function getAdaptiveQuestions(
  progress: StudentProgress | null,
  difficulty: "easy" | "medium" | "hard",
  count = 5,
): Question[] {
  return adaptiveEngine.selectAdaptiveQuestions(progress, difficulty, count)
}

export function calculateScore(answers: (number | null)[], questions: Question[]): number {
  let correct = 0
  answers.forEach((answer, index) => {
    if (answer === questions[index]?.correctAnswer) {
      correct++
    }
  })
  return Math.round((correct / questions.length) * 100)
}

export function determineNextDifficulty(
  currentDifficulty: "easy" | "medium" | "hard",
  score: number,
  progress?: StudentProgress,
): "easy" | "medium" | "hard" {
  if (progress) {
    return adaptiveEngine.determineNextDifficulty(progress, currentDifficulty, score)
  }

  // Fallback to simple algorithm
  if (score >= 80) {
    if (currentDifficulty === "easy") return "medium"
    if (currentDifficulty === "medium") return "hard"
    return "hard"
  } else if (score < 60) {
    if (currentDifficulty === "hard") return "medium"
    if (currentDifficulty === "medium") return "easy"
    return "easy"
  }
  return currentDifficulty
}

export function getWeakAreas(progress: StudentProgress): string[] {
  const weakTopics: string[] = []
  Object.entries(progress.topicScores).forEach(([topic, scores]) => {
    const percentage = (scores.correct / scores.total) * 100
    if (percentage < 60) {
      weakTopics.push(topic)
    }
  })
  return weakTopics
}

export function saveProgressToLocalStorage(progress: StudentProgress): void {
  localStorage.setItem("economics-progress", JSON.stringify(progress))
}

export function loadProgressFromLocalStorage(): StudentProgress | null {
  if (typeof window === "undefined") return null
  const saved = localStorage.getItem("economics-progress")
  return saved ? JSON.parse(saved) : null
}

export function getStudyRecommendations(progress: StudentProgress) {
  return adaptiveEngine.generateStudyRecommendations(progress)
}

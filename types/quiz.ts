export interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  difficulty: "easy" | "medium" | "hard"
  topic: string
  explanation: string
}

export interface QuizSession {
  id: string
  questions: Question[]
  currentQuestionIndex: number
  answers: (number | null)[]
  score: number
  startTime: Date
  endTime?: Date
  difficulty: "easy" | "medium" | "hard"
}

export interface StudentProgress {
  totalQuestions: number
  correctAnswers: number
  currentLevel: "easy" | "medium" | "hard"
  weakAreas: string[]
  scoreHistory: { date: string; score: number }[]
  topicScores: { [topic: string]: { correct: number; total: number } }
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, ArrowLeft, ArrowRight } from "lucide-react"
import type { QuizSession, StudentProgress } from "@/types/quiz"
import {
  getQuestionsForDifficulty,
  getAdaptiveQuestions,
  calculateScore,
  determineNextDifficulty,
  loadProgressFromLocalStorage,
  saveProgressToLocalStorage,
} from "@/lib/quiz-utils"
import Link from "next/link"

export default function QuizPage() {
  const [quizSession, setQuizSession] = useState<QuizSession | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [progress, setProgress] = useState<StudentProgress | null>(null)

  useEffect(() => {
    const savedProgress = loadProgressFromLocalStorage()
    setProgress(savedProgress)
    startNewQuiz(savedProgress?.currentLevel || "easy")
  }, [])

  const startNewQuiz = (difficulty: "easy" | "medium" | "hard") => {
    const questions = progress
      ? getAdaptiveQuestions(progress, difficulty, 5)
      : getQuestionsForDifficulty(difficulty, 5)

    const newSession: QuizSession = {
      id: Date.now().toString(),
      questions,
      currentQuestionIndex: 0,
      answers: new Array(questions.length).fill(null),
      score: 0,
      startTime: new Date(),
      difficulty,
    }
    setQuizSession(newSession)
    setSelectedAnswer(null)
    setShowResult(false)
    setIsComplete(false)
  }

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleNextQuestion = () => {
    if (!quizSession || selectedAnswer === null) return

    const updatedAnswers = [...quizSession.answers]
    updatedAnswers[quizSession.currentQuestionIndex] = selectedAnswer

    const updatedSession = {
      ...quizSession,
      answers: updatedAnswers,
    }

    if (quizSession.currentQuestionIndex < quizSession.questions.length - 1) {
      setQuizSession({
        ...updatedSession,
        currentQuestionIndex: quizSession.currentQuestionIndex + 1,
      })
      setSelectedAnswer(null)
      setShowResult(false)
    } else {
      // Quiz complete
      const finalScore = calculateScore(updatedAnswers, quizSession.questions)
      const completedSession = {
        ...updatedSession,
        score: finalScore,
        endTime: new Date(),
      }
      setQuizSession(completedSession)
      setIsComplete(true)
      updateProgress(completedSession)
    }
  }

  const handleShowResult = () => {
    setShowResult(true)
  }

  const updateProgress = (completedSession: QuizSession) => {
    const currentProgress = progress || {
      totalQuestions: 0,
      correctAnswers: 0,
      currentLevel: "easy" as const,
      weakAreas: [],
      scoreHistory: [],
      topicScores: {},
    }

    const correctCount = completedSession.answers.reduce((count, answer, index) => {
      return answer === completedSession.questions[index].correctAnswer ? count + 1 : count
    }, 0)

    // Update topic scores
    const updatedTopicScores = { ...currentProgress.topicScores }
    completedSession.questions.forEach((question, index) => {
      const topic = question.topic
      if (!updatedTopicScores[topic]) {
        updatedTopicScores[topic] = { correct: 0, total: 0 }
      }
      updatedTopicScores[topic].total += 1
      if (completedSession.answers[index] === question.correctAnswer) {
        updatedTopicScores[topic].correct += 1
      }
    })

    // Determine weak areas
    const weakAreas = Object.entries(updatedTopicScores)
      .filter(([, scores]) => scores.correct / scores.total < 0.6)
      .map(([topic]) => topic)

    const newProgress: StudentProgress = {
      totalQuestions: currentProgress.totalQuestions + completedSession.questions.length,
      correctAnswers: currentProgress.correctAnswers + correctCount,
      currentLevel: determineNextDifficulty(completedSession.difficulty, completedSession.score, currentProgress),
      weakAreas,
      scoreHistory: [
        ...currentProgress.scoreHistory,
        { date: new Date().toISOString(), score: completedSession.score },
      ].slice(-10), // Keep last 10 scores
      topicScores: updatedTopicScores,
    }

    setProgress(newProgress)
    saveProgressToLocalStorage(newProgress)
  }

  if (!quizSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    )
  }

  const currentQuestion = quizSession.questions[quizSession.currentQuestionIndex]
  const progressPercentage = ((quizSession.currentQuestionIndex + 1) / quizSession.questions.length) * 100

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="container mx-auto max-w-2xl py-8">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-2xl mb-4">Quiz Complete!</CardTitle>
              <div className="space-y-4">
                <div className="text-6xl font-bold text-blue-600">{quizSession.score}%</div>
                <Badge
                  variant={quizSession.score >= 80 ? "default" : quizSession.score >= 60 ? "secondary" : "destructive"}
                  className="text-lg px-4 py-2"
                >
                  {quizSession.score >= 80 ? "Excellent!" : quizSession.score >= 60 ? "Good Job!" : "Keep Practicing!"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-semibold text-green-600">
                    {
                      quizSession.answers.filter(
                        (answer, index) => answer === quizSession.questions[index].correctAnswer,
                      ).length
                    }
                  </div>
                  <div className="text-sm text-muted-foreground">Correct</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-red-600">
                    {
                      quizSession.answers.filter(
                        (answer, index) => answer !== quizSession.questions[index].correctAnswer,
                      ).length
                    }
                  </div>
                  <div className="text-sm text-muted-foreground">Incorrect</div>
                </div>
              </div>

              {progress && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Next Level</h3>
                  <p className="text-sm text-muted-foreground">
                    Based on your performance, your next quiz will be at{" "}
                    <span className="font-semibold capitalize">{progress.currentLevel}</span> level.
                  </p>
                </div>
              )}

              <div className="flex gap-4 justify-center">
                <Link href="/quiz">
                  <Button onClick={() => startNewQuiz(progress?.currentLevel || "easy")}>Take Another Quiz</Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline">View Dashboard</Button>
                </Link>
                <Link href="/">
                  <Button variant="ghost">Home</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="container mx-auto max-w-4xl py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <Badge variant="outline" className="capitalize">
            {quizSession.difficulty} Level
          </Badge>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">
              Question {quizSession.currentQuestionIndex + 1} of {quizSession.questions.length}
            </span>
            <span className="text-sm text-muted-foreground">{Math.round(progressPercentage)}% Complete</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="secondary">{currentQuestion.topic}</Badge>
              <Badge variant="outline">{currentQuestion.difficulty}</Badge>
            </div>
            <CardTitle className="text-xl leading-relaxed text-balance">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all hover:bg-blue-50 ${
                    selectedAnswer === index ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center">
                    <span className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center mr-3 text-sm font-medium">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-pretty">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Result Card */}
        {showResult && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                {selectedAnswer === currentQuestion.correctAnswer ? (
                  <CheckCircle className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-600 mt-1 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="font-semibold mb-2">
                    {selectedAnswer === currentQuestion.correctAnswer ? "Correct!" : "Incorrect"}
                  </div>
                  {selectedAnswer !== currentQuestion.correctAnswer && (
                    <div className="text-sm text-muted-foreground mb-2">
                      The correct answer was: <strong>{currentQuestion.options[currentQuestion.correctAnswer]}</strong>
                    </div>
                  )}
                  <div className="text-sm text-muted-foreground text-pretty">{currentQuestion.explanation}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={handleShowResult} disabled={selectedAnswer === null || showResult}>
            Show Answer
          </Button>
          <Button onClick={handleNextQuestion} disabled={selectedAnswer === null} className="min-w-32">
            {quizSession.currentQuestionIndex === quizSession.questions.length - 1 ? "Finish Quiz" : "Next Question"}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  )
}

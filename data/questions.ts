import type { Question } from "@/types/quiz"

export const economicsQuestions: Question[] = [
  // Easy Questions
  {
    id: "1",
    question: "What is the basic economic problem?",
    options: [
      "Unlimited wants and limited resources",
      "Too much money in circulation",
      "High unemployment rates",
      "Government budget deficits",
    ],
    correctAnswer: 0,
    difficulty: "easy",
    topic: "Basic Economic Concepts",
    explanation: "The basic economic problem is scarcity - unlimited wants but limited resources to satisfy them.",
  },
  {
    id: "2",
    question: "What does GDP stand for?",
    options: [
      "Government Domestic Product",
      "Gross Domestic Product",
      "General Development Program",
      "Global Distribution Policy",
    ],
    correctAnswer: 1,
    difficulty: "easy",
    topic: "National Income",
    explanation:
      "GDP stands for Gross Domestic Product, which measures the total value of goods and services produced in a country.",
  },
  {
    id: "3",
    question: "In a market economy, prices are determined by:",
    options: ["Government regulation", "Supply and demand", "Production costs only", "International agreements"],
    correctAnswer: 1,
    difficulty: "easy",
    topic: "Market Mechanisms",
    explanation: "In a market economy, prices are determined by the interaction of supply and demand forces.",
  },

  // Medium Questions
  {
    id: "4",
    question: "Which of the following would cause a rightward shift in the demand curve?",
    options: [
      "A decrease in consumer income (normal good)",
      "An increase in the price of a substitute good",
      "A decrease in population",
      "An increase in production costs",
    ],
    correctAnswer: 1,
    difficulty: "medium",
    topic: "Supply and Demand",
    explanation:
      "An increase in the price of a substitute good would increase demand for the original good, shifting the demand curve rightward.",
  },
  {
    id: "5",
    question: "What is the multiplier effect in economics?",
    options: [
      "The effect of inflation on purchasing power",
      "How an initial injection of spending leads to a larger increase in national income",
      "The relationship between supply and demand",
      "The impact of taxation on government revenue",
    ],
    correctAnswer: 1,
    difficulty: "medium",
    topic: "Macroeconomics",
    explanation:
      "The multiplier effect describes how an initial injection of spending circulates through the economy, creating a larger overall increase in national income.",
  },
  {
    id: "6",
    question:
      "Which type of unemployment occurs when there is a mismatch between workers' skills and job requirements?",
    options: ["Cyclical unemployment", "Frictional unemployment", "Structural unemployment", "Seasonal unemployment"],
    correctAnswer: 2,
    difficulty: "medium",
    topic: "Labour Markets",
    explanation:
      "Structural unemployment occurs when there is a mismatch between the skills workers have and the skills employers need.",
  },

  // Hard Questions
  {
    id: "7",
    question: 'In the context of market failure, what is meant by the "free rider problem"?',
    options: [
      "People avoiding paying taxes",
      "Consumers benefiting from public goods without paying for them",
      "Companies avoiding environmental regulations",
      "Workers demanding higher wages without increased productivity",
    ],
    correctAnswer: 1,
    difficulty: "hard",
    topic: "Market Failure",
    explanation:
      "The free rider problem occurs when people can benefit from public goods without paying for them, leading to under-provision of these goods.",
  },
  {
    id: "8",
    question: "Which of the following best describes the Phillips Curve relationship?",
    options: [
      "Positive relationship between inflation and unemployment",
      "Negative relationship between inflation and unemployment",
      "No relationship between inflation and unemployment",
      "Relationship depends on government policy",
    ],
    correctAnswer: 1,
    difficulty: "hard",
    topic: "Macroeconomic Policy",
    explanation:
      "The Phillips Curve shows an inverse relationship between inflation and unemployment - as one increases, the other tends to decrease.",
  },
  {
    id: "9",
    question: "What is the main difference between monetary and fiscal policy?",
    options: [
      "Monetary policy deals with interest rates, fiscal policy deals with government spending and taxation",
      "Monetary policy is short-term, fiscal policy is long-term",
      "Monetary policy affects inflation, fiscal policy affects unemployment",
      "There is no significant difference",
    ],
    correctAnswer: 0,
    difficulty: "hard",
    topic: "Economic Policy",
    explanation:
      "Monetary policy involves controlling money supply and interest rates, while fiscal policy involves government spending and taxation decisions.",
  },
]

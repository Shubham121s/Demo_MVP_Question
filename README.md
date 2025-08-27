

---

# 📘 A-Level Economics Learning Platform (MVP)

This is a **working MVP** of a learning platform for **A-level Economics (AQA)**, built with **Next.js**.
The platform helps students practice multiple-choice questions (MCQs), track their progress, and improve through an adaptive learning engine.

---

## 🚀 Features

* **Multiple-choice questions** (AQA Paper 3 Economics MCQs)
* **Automated scoring** at the end of each session
* **Adaptive engine** that serves harder questions as students improve
* **Student dashboard** with:

  * Score trends
  * Current level
  * Weak areas

---

## 📂 Project Structure

```
.
├── components/      # Reusable UI components (QuestionCard, Dashboard, etc.)
├── pages/           # Next.js pages (index, dashboard, api routes)
├── lib/             # Utility functions (scoring, adaptive engine, etc.)
├── public/          # Static assets
├── styles/          # Global styles
└── README.md
```

---

## 🛠️ Tech Stack

* [Next.js](https://nextjs.org/) – React framework for SSR/SSG
* [TypeScript](https://www.typescriptlang.org/) – Type safety (optional)
* [Tailwind CSS](https://tailwindcss.com/) – Styling (or your preferred CSS framework)
* \[Prisma / SQLite / PostgreSQL] – Database for storing questions & scores
* \[Chart.js / Recharts] – Visualizations for student dashboard

---

## 📦 Installation & Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/alevel-economics-mvp.git
   cd alevel-economics-mvp
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## 📊 Adaptive Engine Logic

1. Students start with baseline questions.
2. As they score higher, the system serves progressively harder questions.
3. Weak areas are flagged and revisited in future sessions.

---

## 📚 References

* [AQA Paper 3 Economics MCQs](https://www.physicsandmathstutor.com/past-papers/a-level-economics/aqa-paper-3/)

---



---

## 👨‍💻 Author

Developed as an MVP project using Next.js.

---



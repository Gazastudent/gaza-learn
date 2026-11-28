'use client';

import Link from 'next/link';
import { useState } from 'react';
import { quizzes, getLesson } from '../../../lib/data';
import { markLessonDone } from '../../../lib/offline';

export default function QuizClient({ id }) {
  const quiz = quizzes.find((q) => q.id === id);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!quiz) {
    return (
      <div className="container">
        <div className="card">الاختبار غير موجود</div>
      </div>
    );
  }

  const lesson = getLesson(quiz.lessonId);
  const question = quiz.questions[index];

  function pick(i) {
    if (picked !== null) return;
    setPicked(i);
    if (i === question.correct) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 < quiz.questions.length) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      markLessonDone(quiz.lessonId, Math.round((score / quiz.questions.length) * 100));
      setFinished(true);
    }
  }

  if (finished) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="container">
        <div className="app-header">
          <h1>النتيجة 🎯</h1>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>
            {score} من {quiz.questions.length} ({pct}%)
          </h3>
          <p className="meta">
            {pct >= 60 ? 'أحسنت! الدرس اتسجل كمكتمل ✅' : 'راجع الدرس وجرب مرة ثانية 💪'}
          </p>
        </div>
        <Link className="btn" href={`/course/${lesson.courseId}/`}>
          رجوع للمادة
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>اختبار: {lesson.title}</h1>
        <p>
          سؤال {index + 1} من {quiz.questions.length}
        </p>
      </div>
      <div className="card">
        <h3>{question.q}</h3>
        {question.options.map((opt, i) => (
          <button
            key={i}
            className={
              'quiz-option' +
              (picked === null
                ? ''
                : i === question.correct
                  ? ' correct'
                  : i === picked
                    ? ' wrong'
                    : '')
            }
            onClick={() => pick(i)}
          >
            {opt}
          </button>
        ))}
      </div>
      {picked !== null && (
        <button className="btn" onClick={next}>
          {index + 1 < quiz.questions.length ? 'السؤال التالي' : 'شوف النتيجة'}
        </button>
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getLesson, getQuizForLesson } from '../../../lib/data';
import { downloadLesson, isLessonDownloaded } from '../../../lib/offline';

export default function LessonClient({ id }) {
  const lesson = getLesson(id);
  const quiz = lesson ? getQuizForLesson(lesson.id) : null;
  const [downloaded, setDownloaded] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDownloaded(isLessonDownloaded(id));
  }, [id]);

  if (!lesson) {
    return (
      <div className="container">
        <div className="card">الدرس غير موجود</div>
      </div>
    );
  }

  async function onDownload() {
    setBusy(true);
    const ok = await downloadLesson(lesson.id);
    setDownloaded(ok);
    setBusy(false);
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>{lesson.title}</h1>
        <p>
          {lesson.type} · {lesson.sizeMb} ميجا
        </p>
      </div>
      <div className="card" style={{ whiteSpace: 'pre-line', lineHeight: 1.9 }}>
        {lesson.body}
      </div>
      {downloaded ? (
        <div className="offline-note">الدرس محمّل على جهازك ✅ ما بتحتاج نت لتشوفه</div>
      ) : (
        <button className="btn" onClick={onDownload} disabled={busy}>
          {busy ? 'جاري التحميل...' : `⬇ حمّل الدرس بدون نت (${lesson.sizeMb} ميجا)`}
        </button>
      )}
      {quiz && (
        <Link className="btn" href={`/quiz/${quiz.id}/`}>
          ابدأ الاختبار
        </Link>
      )}
      <Link className="nav-back" href={`/course/${lesson.courseId}/`}>
        ← رجوع للمادة
      </Link>
    </div>
  );
}

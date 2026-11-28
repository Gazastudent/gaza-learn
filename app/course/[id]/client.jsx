'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getCourse, getCourseLessons } from '../../../lib/data';
import { isLessonDone, isLessonDownloaded } from '../../../lib/offline';

export default function CourseClient({ id }) {
  const course = getCourse(id);
  const lessons = getCourseLessons(id);
  const [, setTick] = useState(0);

  useEffect(() => setTick((t) => t + 1), []);

  if (!course) {
    return (
      <div className="container">
        <div className="card">المادة غير موجودة</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>📚 {course.title}</h1>
        <p>{course.description}</p>
      </div>
      {lessons.map((l) => (
        <Link className="lesson-row" key={l.id} href={`/lesson/${l.id}/`}>
          <div>
            <div>{l.title}</div>
            <div className="meta">
              {l.type} · حجم التحميل {l.sizeMb} ميجا
              {isLessonDownloaded(l.id) ? ' · محمّل ⬇' : ''}
            </div>
          </div>
          {isLessonDone(l.id) ? (
            <span className="badge done">✅ خلصت</span>
          ) : (
            <span className="badge todo">ابدأ</span>
          )}
        </Link>
      ))}
      <Link className="nav-back" href="/home/">
        ← رجوع لموادي
      </Link>
    </div>
  );
}

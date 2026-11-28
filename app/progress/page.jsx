'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { courses, getCourseLessons } from '../../lib/data';
import { getProfile, getProgress, courseProgress } from '../../lib/offline';

export default function Progress() {
  const [profile, setProfile] = useState(null);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    setProfile(getProfile());
    const p = getProgress();
    setRows(
      courses.map((c) => {
        const lessonIds = getCourseLessons(c.id).map((l) => l.id);
        const doneScores = lessonIds
          .map((id) => p[id]?.score)
          .filter((s) => s !== undefined);
        const avg = doneScores.length
          ? Math.round(doneScores.reduce((a, b) => a + b, 0) / doneScores.length)
          : null;
        return { course: c, pct: courseProgress(lessonIds), avg };
      })
    );
  }, []);

  return (
    <div className="container">
      <div className="app-header">
        <h1>📊 تقدمي</h1>
        <p>{profile?.name || ''}</p>
      </div>
      {rows.map((r) => (
        <div className="card" key={r.course.id}>
          <h3>
            {r.course.title} ({r.course.level})
          </h3>
          <div className="progress-bar">
            <div style={{ width: `${r.pct}%` }} />
          </div>
          <p className="meta">
            الإنجاز {r.pct}%
            {r.avg !== null ? ` · معدل الدرجات ${r.avg}%` : ''}
          </p>
        </div>
      ))}
      <Link className="nav-back" href="/home/">
        ← رجوع
      </Link>
    </div>
  );
}

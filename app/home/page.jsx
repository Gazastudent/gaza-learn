'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { courses, getCourseLessons } from '../../lib/data';
import { getProfile, courseProgress, syncProgressFromCloud } from '../../lib/offline';

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState({});
  const [online, setOnline] = useState(true);

  function recompute() {
    const map = {};
    courses.forEach((c) => {
      map[c.id] = courseProgress(getCourseLessons(c.id).map((l) => l.id));
    });
    setProgress(map);
  }

  useEffect(() => {
    setProfile(getProfile());
    recompute();
    // المرحلة 3: سحب تقدم المستخدم من السيرفر (مزامنة بين الأجهزة)
    syncProgressFromCloud().then((changed) => {
      if (changed) recompute();
    });
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const shown = profile ? courses.filter((c) => c.level === profile.level) : courses;
  const icons = { 'tawjihi-math': '📐', 'tawjihi-arabic': '📖' };

  return (
    <div className="container">
      <div className="app-header">
        <h1>أهلًا {profile?.name || ''} 👋</h1>
        <p>{profile?.level || ''} - اختر المادة وابدأ</p>
      </div>
      <div className="student-strip">
        <img src="/gaza-learn/images/students-2.webp" width="720" height="480" alt="طالب جامعي يذاكر على اللابتوب" loading="lazy" decoding="async" />
        <img src="/gaza-learn/images/students-1.webp" width="720" height="480" alt="طالبات جامعيات يذاكرن" loading="lazy" decoding="async" />
      </div>
      {!online && (
        <div className="offline-note">أنت بدون نت هسا. الدروس المحمّلة شغالة عادي ✅</div>
      )}
      <div className="grid">
        {shown.map((c) => (
          <div className="card" key={c.id}>
            <div className="course-icon">{icons[c.id] || '📚'}</div>
            <h3>{c.title}</h3>
            <p className="meta">{c.description}</p>
            <div className="progress-bar">
              <div style={{ width: `${progress[c.id] || 0}%` }} />
            </div>
            <p className="meta">الإنجاز: {progress[c.id] || 0}%</p>
            <Link className="btn" href={`/course/${c.id}/`}>
              متابعة
            </Link>
          </div>
        ))}
      </div>
      <div className="quick-links">
        <Link className="quick-link" href="/account/">
          <span className="ql-icon">👤</span>
          حسابي
        </Link>
        <Link className="quick-link" href="/subscribe/">
          <span className="ql-icon">⭐</span>
          الاشتراك
        </Link>
        <Link className="quick-link" href="/progress/">
          <span className="ql-icon">📊</span>
          تقدمي
        </Link>
      </div>
    </div>
  );
}

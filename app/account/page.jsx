'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { courses, getCourseLessons } from '../../lib/data';
import { getProfile, courseProgress, logout } from '../../lib/offline';

// صفحة حسابي: المساحة الشخصية لكل مستخدم (نموذج أولي - محلي على الجهاز)
export default function Account() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState({});
  const [sub, setSub] = useState(null);

  useEffect(() => {
    const p = getProfile();
    if (!p) {
      router.replace('/login');
      return;
    }
    setProfile(p);
    const map = {};
    courses.forEach((c) => {
      map[c.id] = courseProgress(getCourseLessons(c.id).map((l) => l.id));
    });
    setProgress(map);
    try {
      setSub(JSON.parse(localStorage.getItem('gazalearn_subscription') || 'null'));
    } catch {
      setSub(null);
    }
  }, [router]);

  if (!profile) return null;

  const shown = courses.filter((c) => c.level === profile.level);

  function doLogout() {
    logout();
    router.push('/login');
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>👤 حسابي</h1>
        <p>مساحتك الشخصية</p>
      </div>

      <div className="card">
        <h3>{profile.name}</h3>
        <div className="detail-row">
          <span>الإيميل</span>
          <strong dir="ltr">{profile.email || '-'}</strong>
        </div>
        <div className="detail-row">
          <span>المستوى الدراسي</span>
          <strong>{profile.level}</strong>
        </div>
        <div className="detail-row">
          <span>الاشتراك</span>
          <strong>
            {sub
              ? sub.status === 'pending'
                ? 'قيد المراجعة'
                : sub.plan === 'free'
                  ? 'مجانية'
                  : sub.plan === 'student'
                    ? 'طالب'
                    : 'معلم'
              : 'مجانية'}
          </strong>
        </div>
        <Link className="btn secondary" href="/subscribe/">
          ⭐ إدارة الاشتراك
        </Link>
      </div>

      <div className="card">
        <h3>📊 تقدمي بالمواد</h3>
        {shown.map((c) => (
          <div key={c.id} style={{ marginTop: 10 }}>
            <p className="meta">
              {c.title}: {progress[c.id] || 0}%
            </p>
            <div className="progress-bar">
              <div style={{ width: `${progress[c.id] || 0}%` }} />
            </div>
          </div>
        ))}
      </div>

      <button className="btn secondary" onClick={doLogout}>
        تسجيل الخروج
      </button>

      <Link className="nav-back" href="/home/">
        🏠 الرئيسية
      </Link>
    </div>
  );
}

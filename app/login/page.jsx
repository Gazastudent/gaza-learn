'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveProfile } from '../../lib/offline';

// المرحلة 1: دخول محلي بسيط - الاسم والمستوى بينحفظوا على الجهاز
// المرحلة 3: ربط تسجيل الدخول الحقيقي برقم الموبايل عبر Supabase
export default function Login() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [level, setLevel] = useState('توجيهي');

  function start() {
    if (!name.trim()) return;
    saveProfile({ name: name.trim(), level });
    router.push('/home');
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>غزة تتعلم 🎓</h1>
        <p>ذاكر بأي وقت، حتى بدون نت</p>
      </div>
      <div className="card">
        <h3>شو اسمك؟</h3>
        <input
          className="input"
          placeholder="اكتب اسمك"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <h3 style={{ marginTop: 16 }}>مستواك الدراسي؟</h3>
        <button
          className={level === 'توجيهي' ? 'btn' : 'btn secondary'}
          onClick={() => setLevel('توجيهي')}
        >
          توجيهي
        </button>
        <button
          className={level === 'جامعة' ? 'btn' : 'btn secondary'}
          onClick={() => setLevel('جامعة')}
        >
          جامعة
        </button>
        <button className="btn" onClick={start} disabled={!name.trim()}>
          ابدأ التعلّم
        </button>
      </div>
    </div>
  );
}

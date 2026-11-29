'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveProfile, registerUser, loginUser } from '../../lib/offline';

// المرحلة 1 (نموذج أولي): حسابات بالإيميل وكلمة سر، محفوظة محليًا على الجهاز فقط
// المرحلة 3: حسابات حقيقية وآمنة على السيرفر (Supabase) مع مزامنة بين الأجهزة
export default function Login() {
  const router = useRouter();
  const [tab, setTab] = useState('register'); // register | login
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState('توجيهي');
  const [error, setError] = useState('');

  function doRegister() {
    setError('');
    if (!name.trim() || !email.trim() || !password) return;
    const res = registerUser({ name, email, password, level });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    saveProfile({ name: res.user.name, email: res.user.email, level: res.user.level });
    router.push('/home');
  }

  function doLogin() {
    setError('');
    if (!email.trim() || !password) return;
    const res = loginUser(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    saveProfile({ name: res.user.name, email: res.user.email, level: res.user.level });
    router.push('/home');
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>غزة تتعلم 🎓</h1>
        <p>ذاكر بأي وقت، حتى بدون نت</p>
      </div>

      <div className="demo-banner">
        ⚠️ نسخة تجريبية: الحسابات بتنحفظ على هالجهاز بس، وبدون تشفير حقيقي لكلمة السر.
        الحسابات الآمنة والمزامنة بين الأجهزة بتصير بالمرحلة 3.
      </div>

      <div className="card">
        <div className="tabs">
          <button
            className={tab === 'register' ? 'tab active' : 'tab'}
            onClick={() => { setTab('register'); setError(''); }}
          >
            حساب جديد
          </button>
          <button
            className={tab === 'login' ? 'tab active' : 'tab'}
            onClick={() => { setTab('login'); setError(''); }}
          >
            تسجيل الدخول
          </button>
        </div>

        {tab === 'register' && (
          <>
            <input
              className="input"
              placeholder="الاسم الكامل"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </>
        )}

        <input
          className="input"
          type="email"
          dir="ltr"
          placeholder="الإيميل"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="input"
          type="password"
          dir="ltr"
          placeholder="كلمة السر"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {tab === 'register' && (
          <>
            <h3 style={{ marginTop: 16 }}>مستواك الدراسي؟</h3>
            <div className="level-row">
              <button
                className={level === 'توجيهي' ? 'level-btn selected' : 'level-btn'}
                onClick={() => setLevel('توجيهي')}
              >
                توجيهي
              </button>
              <button
                className={level === 'جامعة' ? 'level-btn selected' : 'level-btn'}
                onClick={() => setLevel('جامعة')}
              >
                جامعة
              </button>
            </div>
          </>
        )}

        {error && <p className="form-error">{error}</p>}

        {tab === 'register' ? (
          <button
            className="btn"
            onClick={doRegister}
            disabled={!name.trim() || !email.trim() || !password}
          >
            إنشاء الحساب
          </button>
        ) : (
          <button className="btn" onClick={doLogin} disabled={!email.trim() || !password}>
            دخول
          </button>
        )}
      </div>
    </div>
  );
}

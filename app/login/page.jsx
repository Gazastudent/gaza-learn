'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveProfile, registerUser, loginUser, syncProgressFromCloud } from '../../lib/offline';
import { canUseCloud, cloudRegister, cloudLogin } from '../../lib/cloud';

// المرحلة 3: حسابات حقيقية على السيرفر (Supabase) مع مزامنة بين الأجهزة.
// بدون نت: نرجع للحسابات المحلية على الجهاز.
export default function Login() {
  const router = useRouter();
  const [tab, setTab] = useState('register'); // register | login
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState('توجيهي');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function doRegister() {
    setError('');
    if (!name.trim() || !email.trim() || !password || busy) return;
    setBusy(true);
    let res = null;
    if (canUseCloud()) {
      res = await cloudRegister({ name, email, password, level });
      if (!res.ok && res.error === 'NETWORK') res = null; // نت ضعيف: نرجع محلي
    }
    if (!res) res = registerUser({ name, email, password, level });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    saveProfile({ name: res.user.name, email: res.user.email, level: res.user.level });
    router.push('/home');
  }

  async function doLogin() {
    setError('');
    if (!email.trim() || !password || busy) return;
    setBusy(true);
    let res = null;
    if (canUseCloud()) {
      res = await cloudLogin(email, password);
      if (!res.ok && res.error === 'NETWORK') res = null;
    }
    if (!res) res = loginUser(email, password);
    if (res.ok) {
      saveProfile({ name: res.user.name, email: res.user.email, level: res.user.level });
      await syncProgressFromCloud();
    }
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.push('/home');
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>غزة تتعلم 🎓</h1>
        <p>ذاكر بأي وقت، حتى بدون نت</p>
      </div>
      <img className="hero-img" src="/gaza-learn/images/students-1.webp" width="720" height="480" alt="طالبات جامعيات يذاكرن" decoding="async" />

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
            disabled={busy || !name.trim() || !email.trim() || !password}
          >
            {busy ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          </button>
        ) : (
          <button className="btn" onClick={doLogin} disabled={busy || !email.trim() || !password}>
            {busy ? 'جاري الدخول...' : 'دخول'}
          </button>
        )}
      </div>
    </div>
  );
}

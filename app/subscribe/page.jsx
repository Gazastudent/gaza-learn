'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// صفحة الاشتراك - المرحلة الأولى (نموذج أولي)
// تنبيه مهم: هاي نسخة تجريبية للعرض فقط، ما فيها دفع حقيقي ولا بيانات بنكية.
// الدفع الحقيقي بينضاف لاحقًا بعد ما نربط بوابة دفع رسمية (المرحلة 3).

const PLANS = [
  {
    id: 'free',
    name: 'مجانية',
    price: '0$',
    period: 'دائمًا',
    features: ['دروس أساسية محدودة', 'بدون تحميل للأوفلاين'],
  },
  {
    id: 'student',
    name: 'طالب',
    price: '3$',
    period: 'شهريًا',
    features: ['كل الدروس', 'تحميل للمذاكرة بدون نت', 'الاختبارات والتقدم'],
  },
  {
    id: 'teacher',
    name: 'معلم',
    price: '10$',
    period: 'شهريًا',
    features: ['كل ميزات الطالب', 'أدوات إدارة الصفوف', 'متابعة الطلاب'],
  },
];

// طرق الدفع المعروضة تجريبيًا (بنك فلسطين، جوال باي، بال باي + كوبون كفالة)
// لاحقًا بنربطها ببوابة دفع حقيقية بعد اتفاقية تاجر مع الشركة المختارة
const METHODS = [
  { id: 'bop', name: 'بنك فلسطين', note: 'بطاقة بنكية / حساب' },
  { id: 'jawwalpay', name: 'جوال باي', note: 'محفظة الموبايل' },
  { id: 'palpay', name: 'محفظة بال باي', note: 'PalPay' },
  { id: 'coupon', name: 'كوبون كفالة', note: 'كود من متبرع أو منظمة' },
];

const SUB_KEY = 'gazalearn_subscription';

function getSubscription() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(SUB_KEY) || 'null');
  } catch {
    return null;
  }
}

export default function Subscribe() {
  const [current, setCurrent] = useState(null);
  const [step, setStep] = useState('plans'); // plans | method | proof | done
  const [picked, setPicked] = useState(null);
  const [method, setMethod] = useState(null);
  const [refNumber, setRefNumber] = useState('');
  const [receiptName, setReceiptName] = useState('');

  useEffect(() => {
    setCurrent(getSubscription());
  }, []);

  const choosePlan = (plan) => {
    if (plan.id === 'free') {
      const sub = { plan: 'free', demo: true, since: Date.now() };
      localStorage.setItem(SUB_KEY, JSON.stringify(sub));
      setCurrent(sub);
      return;
    }
    setPicked(plan);
    setMethod(null);
    setStep('method');
  };

  const confirmDemo = () => {
    // بعد اختيار طريقة الدفع: خطوة إثبات الدفع (صورة إشعار أو رقم مرجعي)
    setRefNumber('');
    setReceiptName('');
    setStep('proof');
  };

  const submitProof = () => {
    // حفظ تجريبي محلي فقط - لا يوجد رفع حقيقي ولا تحقق من الدفع هنا.
    // بالمرحلة 3 (مع السيرفر): الصورة/الرقم بيروحوا للمراجعة وبعدها بيتفعل الاشتراك.
    const sub = {
      plan: picked.id,
      method: method.id,
      proof: receiptName ? 'receipt-image' : 'reference-number',
      reference: refNumber || null,
      demo: true,
      since: Date.now(),
    };
    localStorage.setItem(SUB_KEY, JSON.stringify(sub));
    setCurrent(sub);
    setStep('done');
  };

  const currentPlan = PLANS.find((p) => p.id === (current?.plan || 'free'));

  return (
    <div className="container">
      <div className="app-header">
        <h1>⭐ الاشتراك</h1>
        <p>اختر الباقة المناسبة لك</p>
      </div>

      <div className="demo-banner">
        ⚠️ نسخة تجريبية للعرض: ما في دفع حقيقي هون، ولا راح ينخصم أي مبلغ.
        الدفع الحقيقي بينضاف بالمرحلة 3.
      </div>

      {step === 'plans' && (
        <>
          {current && (
            <div className="card">
              <h3>باقتك الحالية: {currentPlan?.name}</h3>
              <p className="meta">اشتراك تجريبي محفوظ على جهازك</p>
            </div>
          )}
          {PLANS.map((p) => (
            <div className="card" key={p.id}>
              <h3>
                {p.name}{' '}
                <span className="plan-price">
                  {p.price} / {p.period}
                </span>
              </h3>
              <ul className="plan-features">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <button
                className={`btn ${current?.plan === p.id ? 'secondary' : ''}`}
                onClick={() => choosePlan(p)}
                disabled={current?.plan === p.id}
              >
                {current?.plan === p.id ? '✅ باقتك الحالية' : p.id === 'free' ? 'اختر المجانية' : 'اشترك (تجريبي)'}
              </button>
            </div>
          ))}
        </>
      )}

      {step === 'method' && picked && (
        <div className="card">
          <h3>
            باقة {picked.name} - {picked.price} {picked.period}
          </h3>
          <p className="meta">اختر طريقة الدفع (عرض تجريبي فقط، بدون إدخال أي بيانات بنكية):</p>
          {METHODS.map((m) => (
            <button
              key={m.id}
              className={`method-row ${method?.id === m.id ? 'selected' : ''}`}
              onClick={() => setMethod(m)}
            >
              <span>
                <strong>{m.name}</strong>
                <span className="meta"> {m.note}</span>
              </span>
              <span>{method?.id === m.id ? '✅' : '⬜'}</span>
            </button>
          ))}
          <button className="btn" onClick={confirmDemo} disabled={!method}>
            متابعة لتأكيد الدفع
          </button>
          <button className="btn secondary" onClick={() => setStep('plans')}>
            رجوع
          </button>
        </div>
      )}

      {step === 'proof' && picked && method && (
        <div className="card">
          <h3>إثبات الدفع — باقة {picked.name}</h3>
          <p className="meta">
            ادفع من تطبيق {method.name}، وبعدها أكّد الدفع بأحد الخيارين (واحد منهم بيكفي):
          </p>

          <div className="proof-option">
            <h4>الخيار 1: صورة إشعار الدفع 📷</h4>
            <p className="meta">لازم يكون الرقم المرجعي للعملية واضح بالصورة</p>
            <input
              type="file"
              accept="image/*"
              className="file-input"
              onChange={(e) => setReceiptName(e.target.files?.[0]?.name || '')}
            />
            {receiptName && <p className="meta">✅ تم اختيار: {receiptName}</p>}
          </div>

          <div className="proof-option">
            <h4>الخيار 2: الرقم المرجعي يدويًا ✍️</h4>
            <input
              type="text"
              inputMode="numeric"
              className="input"
              placeholder="اكتب الرقم المرجعي هون"
              value={refNumber}
              onChange={(e) => setRefNumber(e.target.value.trim())}
            />
          </div>

          <button
            className="btn"
            onClick={submitProof}
            disabled={!receiptName && !refNumber}
          >
            إرسال إثبات الدفع (تجريبي)
          </button>
          <button className="btn secondary" onClick={() => setStep('method')}>
            رجوع
          </button>
        </div>
      )}

      {step === 'done' && (
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>🎉 تم استلام طلبك (تجريبي)</h3>
          <p className="meta">
            باقة {currentPlan?.name} — بالنسخة الحقيقية بيروح إثبات الدفع للمراجعة، وبعد التأكد
            منه بيتفعل اشتراكك. هسا محفوظ على جهازك كعرض تجريبي بس.
          </p>
          <Link className="btn" href="/home/">
            العودة للمواد
          </Link>
        </div>
      )}

      <Link className="nav-back" href="/home/">
        🏠 الرئيسية
      </Link>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { canUseCloud, cloudSubmitSubscription, cloudGetMySubscription } from '../../lib/cloud';

// صفحة الاشتراك - المرحلة الأولى (نموذج أولي)
// تنبيه مهم: هاي نسخة تجريبية للعرض فقط، ما فيها دفع حقيقي ولا بيانات بنكية.
// الدفع يدوي حاليًا (تحويل + إثبات) مع مراجعة من الأدمن. بوابة الدفع التلقائية بتنضاف لاحقًا باتفاق تجاري.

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
  const [step, setStep] = useState('plans'); // plans | method | proof | status
  const [picked, setPicked] = useState(null);
  const [method, setMethod] = useState(null);
  const [refNumber, setRefNumber] = useState('');
  const [receiptName, setReceiptName] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    setCurrent(getSubscription());
    // المرحلة 3: لو في حساب حقيقي ونت، نجيب حالة آخر طلب من السيرفر
    if (canUseCloud()) {
      cloudGetMySubscription().then((row) => {
        if (row) {
          const sub = {
            requestId: row.id.slice(0, 8).toUpperCase(),
            plan: row.plan,
            method: row.method,
            reference: row.reference,
            status: row.status === 'approved' ? 'active' : row.status === 'rejected' ? 'rejected' : 'pending',
            cloud: true,
            since: new Date(row.created_at).getTime(),
          };
          localStorage.setItem(SUB_KEY, JSON.stringify(sub));
          setCurrent(sub);
        }
      });
    }
  }, []);

  const choosePlan = (plan) => {
    if (plan.id === 'free') {
      const sub = { plan: 'free', status: 'active', demo: true, since: Date.now() };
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

  const submitProof = async () => {
    if (busy) return;
    setBusy(true);
    setSubmitError('');
    // المرحلة 3: إرسال حقيقي للسيرفر (صورة الإشعار + الرقم المرجعي للمراجعة)
    if (canUseCloud()) {
      const res = await cloudSubmitSubscription({
        plan: picked.id,
        method: method.id,
        reference: refNumber || null,
        receiptFile,
      });
      if (res.ok) {
        const sub = {
          requestId: res.requestId,
          plan: picked.id,
          method: method.id,
          proof: receiptFile ? 'receipt-image' : 'reference-number',
          reference: refNumber || null,
          receiptName: receiptFile?.name || null,
          status: 'pending',
          cloud: true,
          since: Date.now(),
        };
        localStorage.setItem(SUB_KEY, JSON.stringify(sub));
        setCurrent(sub);
        setBusy(false);
        setStep('status');
        return;
      }
      // ما في حساب سيرفر أو خطأ شبكة: نكمل محلي مثل قبل
      if (res.error && !res.error.includes('حساب')) {
        setSubmitError(res.error);
        setBusy(false);
        return;
      }
    }
    const sub = {
      requestId: 'REQ-' + String(Date.now()).slice(-6),
      plan: picked.id,
      method: method.id,
      proof: receiptName ? 'receipt-image' : 'reference-number',
      reference: refNumber || null,
      receiptName: receiptName || null,
      status: 'pending',
      demo: true,
      since: Date.now(),
    };
    localStorage.setItem(SUB_KEY, JSON.stringify(sub));
    setCurrent(sub);
    setBusy(false);
    setStep('status');
  };

  // زر تجريبي لعرض شكل الشاشة بعد تفعيل الاشتراك (بالنسخة الحقيقية التفعيل بصير بعد مراجعة الإشعار)
  const simulateActivation = () => {
    const sub = { ...current, status: 'active' };
    localStorage.setItem(SUB_KEY, JSON.stringify(sub));
    setCurrent(sub);
  };

  const planOf = (id) => PLANS.find((p) => p.id === id);
  const methodOf = (id) => METHODS.find((m) => m.id === id);
  const currentPlan = planOf(current?.plan || 'free');

  return (
    <div className="container">
      <div className="app-header">
        <h1>⭐ الاشتراك</h1>
        <p>اختر الباقة المناسبة لك</p>
      </div>

      <div className="demo-banner">
        🧪 تجربة أولية (Pilot): نظام الدفع اليدوي وإثبات الدفع لسا قيد التجربة.
        لا تحوّل أي مبلغ حقيقي هلأ، لأنه ما في حساب أو محفظة دفع معتمدة بعد. ما في أي خصم تلقائي.
      </div>

      {step === 'plans' && (
        <>
          {current && (
            <div className="card">
              <h3>
                باقتك الحالية: {currentPlan?.name}{' '}
                {current.status === 'pending' ? (
                  <span className="badge todo">قيد المراجعة</span>
                ) : (
                  <span className="badge done">فعّالة</span>
                )}
              </h3>
              <p className="meta">اشتراك تجريبي محفوظ على جهازك</p>
              {current.requestId && (
                <button className="btn secondary" onClick={() => setStep('status')}>
                  عرض شاشة تأكيد الاشتراك
                </button>
              )}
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
          <p className="meta">اختر طريقة الدفع (تجربة أولية فقط، بدون إدخال أي بيانات بنكية):</p>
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
            (تجربة فقط، لا تحوّل أي مبلغ حقيقي) لو دفعت من {method.name}، بتقدر تجرّب رفع الإثبات بأحد الخيارين (واحد منهم بيكفي):
          </p>

          <div className="proof-option">
            <h4>الخيار 1: صورة إشعار الدفع 📷</h4>
            <p className="meta">لازم يكون الرقم المرجعي للعملية واضح بالصورة</p>
            <input
              type="file"
              accept="image/*"
              className="file-input"
              onChange={(e) => {
                setReceiptName(e.target.files?.[0]?.name || '');
                setReceiptFile(e.target.files?.[0] || null);
              }}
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

          {submitError && <p className="form-error">{submitError}</p>}
          <button
            className="btn"
            onClick={submitProof}
            disabled={busy || (!receiptName && !refNumber)}
          >
            {busy ? 'جاري الإرسال...' : 'إرسال إثبات الدفع'}
          </button>
          <button className="btn secondary" onClick={() => setStep('method')}>
            رجوع
          </button>
        </div>
      )}

      {step === 'status' && current && (
        <>
          <div className="card" style={{ textAlign: 'center' }}>
            {current.status === 'rejected' ? (
              <>
                <h3>❌ تم رفض الطلب</h3>
                <span className="badge todo">مرفوض</span>
              </>
            ) : current.status === 'pending' ? (
              <>
                <h3>🎉 تم استلام طلب الاشتراك</h3>
                <span className="badge todo">قيد المراجعة</span>
              </>
            ) : (
              <>
                <h3>✅ اشتراكك فعّال</h3>
                <span className="badge done">مفعّل</span>
              </>
            )}
          </div>

          <div className="card">
            <h3>تفاصيل الاشتراك</h3>
            <div className="detail-row">
              <span>رقم الطلب</span>
              <strong>{current.requestId || '-'}</strong>
            </div>
            <div className="detail-row">
              <span>الباقة</span>
              <strong>
                {currentPlan?.name} - {currentPlan?.price} {currentPlan?.period}
              </strong>
            </div>
            <div className="detail-row">
              <span>طريقة الدفع</span>
              <strong>{methodOf(current.method)?.name || '-'}</strong>
            </div>
            <div className="detail-row">
              <span>إثبات الدفع</span>
              <strong>
                {current.proof === 'receipt-image'
                  ? `صورة إشعار (${current.receiptName || 'مرفقة'})`
                  : `رقم مرجعي: ${current.reference || '-'}`}
              </strong>
            </div>
            <div className="detail-row">
              <span>التاريخ</span>
              <strong>{new Date(current.since).toLocaleString('ar')}</strong>
            </div>
          </div>

          {current.status === 'rejected' ? (
            <div className="card">
              <p className="meta" style={{ textAlign: 'center' }}>
                للأسف انرفض الطلب. تأكد من الرقم المرجعي أو صورة الإشعار وأعد المحاولة.
              </p>
            </div>
          ) : current.status === 'pending' ? (
            <div className="card">
              <p className="meta" style={{ textAlign: 'center' }}>
                {current.cloud
                  ? 'وصل طلبك للإدارة. بعد مراجعة إثبات الدفع بيتفعل اشتراكك، وراح تلاقي الحالة هون محدثة.'
                  : 'طلبك محفوظ على جهازك (عرض تجريبي). سجّل دخول بحساب حقيقي مع إنترنت عشان يوصل للمراجعة.'}
              </p>
              {!current.cloud && (
                <button className="btn" onClick={simulateActivation}>
                  محاكاة تفعيل الاشتراك (للعرض التجريبي)
                </button>
              )}
            </div>
          ) : (
            <div className="card">
              <h3>ميزات باقتك الفعّالة</h3>
              <ul className="plan-features">
                {currentPlan?.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link className="btn" href="/home/">
                ابدأ التعلّم
              </Link>
            </div>
          )}

          <button className="btn secondary" onClick={() => setStep('plans')}>
            عرض الباقات
          </button>
        </>
      )}

      <Link className="nav-back" href="/home/">
        🏠 الرئيسية
      </Link>
    </div>
  );
}

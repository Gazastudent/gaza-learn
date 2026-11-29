'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getProfile } from '../../lib/offline';
import {
  canUseCloud,
  cloudIsAdmin,
  cloudListRequests,
  cloudSetRequestStatus,
  cloudReceiptUrl,
} from '../../lib/cloud';

// صفحة الإدارة: مراجعة طلبات الاشتراك (صاحب المشروع فقط)
const PLANS = { free: 'مجانية', student: 'طالب', teacher: 'معلم' };
const METHODS = { bop: 'بنك فلسطين', jawwalpay: 'جوال باي', palpay: 'بال باي', coupon: 'كوبون كفالة' };

export default function Admin() {
  const [state, setState] = useState('loading'); // loading | denied | ready
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');

  async function load() {
    const list = await cloudListRequests();
    if (list.ok) setRows(list.rows);
  }

  useEffect(() => {
    const profile = getProfile();
    if (!profile || !canUseCloud()) {
      setState('denied');
      return;
    }
    cloudIsAdmin().then(async (isAdmin) => {
      if (!isAdmin) {
        setState('denied');
        return;
      }
      setState('ready');
      await load();
    });
  }, []);

  async function setStatus(id, status) {
    setMsg('');
    const ok = await cloudSetRequestStatus(id, status);
    if (ok) {
      setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    } else {
      setMsg('ما قدرنا نحدّث الحالة، جرّب مرة تانية');
    }
  }

  async function openReceipt(path) {
    const url = await cloudReceiptUrl(path);
    if (url) window.open(url, '_blank');
  }

  if (state === 'loading') {
    return (
      <div className="container">
        <div className="app-header">
          <h1>🛠️ الإدارة</h1>
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (state === 'denied') {
    return (
      <div className="container">
        <div className="app-header">
          <h1>🛠️ الإدارة</h1>
          <p>هالصفحة لصاحب المشروع بس</p>
        </div>
        <div className="card">
          <p className="meta">سجّل دخول بحساب الإدارة ومع إنترنت عشان تشوف طلبات الاشتراك.</p>
        </div>
        <Link className="nav-back" href="/home/">
          🏠 الرئيسية
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="app-header">
        <h1>🛠️ طلبات الاشتراك</h1>
        <p>{rows.length} طلب</p>
      </div>

      {msg && <p className="form-error">{msg}</p>}

      {rows.length === 0 && (
        <div className="card">
          <p className="meta">ما في طلبات لسا.</p>
        </div>
      )}

      {rows.map((r) => (
        <div className="card" key={r.id}>
          <h3>
            {PLANS[r.plan] || r.plan}{' '}
            {r.status === 'pending' ? (
              <span className="badge todo">قيد المراجعة</span>
            ) : r.status === 'approved' ? (
              <span className="badge done">مقبول</span>
            ) : (
              <span className="badge todo">مرفوض</span>
            )}
          </h3>
          <div className="detail-row">
            <span>المشترك</span>
            <strong>
              {r.profiles?.name || '-'} ({r.profiles?.level || '-'})
            </strong>
          </div>
          <div className="detail-row">
            <span>الإيميل</span>
            <strong dir="ltr">{r.profiles?.email || '-'}</strong>
          </div>
          <div className="detail-row">
            <span>طريقة الدفع</span>
            <strong>{METHODS[r.method] || r.method}</strong>
          </div>
          <div className="detail-row">
            <span>الرقم المرجعي</span>
            <strong dir="ltr">{r.reference || '-'}</strong>
          </div>
          <div className="detail-row">
            <span>التاريخ</span>
            <strong>{new Date(r.created_at).toLocaleString('ar')}</strong>
          </div>
          {r.receipt_path && (
            <button className="btn secondary" onClick={() => openReceipt(r.receipt_path)}>
              📷 عرض صورة الإشعار
            </button>
          )}
          {r.status === 'pending' && (
            <div className="level-row">
              <button className="btn" onClick={() => setStatus(r.id, 'approved')}>
                ✅ قبول
              </button>
              <button
                className="btn secondary"
                style={{ background: 'var(--red-soft)', color: 'var(--red)' }}
                onClick={() => setStatus(r.id, 'rejected')}
              >
                ❌ رفض
              </button>
            </div>
          )}
        </div>
      ))}

      <Link className="nav-back" href="/home/">
        🏠 الرئيسية
      </Link>
    </div>
  );
}

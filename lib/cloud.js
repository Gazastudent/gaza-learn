// المرحلة 3: حسابات حقيقية ومزامنة عبر Supabase (مع بقاء النسخة المحلية كاحتياط بدون نت)
import { supabase, supabaseEnabled } from './supabaseClient';

export function isOnline() {
  return typeof navigator !== 'undefined' && navigator.onLine;
}

export function canUseCloud() {
  return supabaseEnabled && isOnline();
}

function translateAuthError(error) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('already registered')) return 'هالإيميل مسجل من قبل، جرّب تسجيل الدخول';
  if (msg.includes('invalid login')) return 'الإيميل أو كلمة السر غلط';
  if (msg.includes('at least 6')) return 'كلمة السر لازم تكون 6 أحرف أو أكثر';
  if (msg.includes('invalid') && msg.includes('email')) return 'الإيميل مش صحيح';
  if (msg.includes('network') || msg.includes('fetch')) return 'NETWORK';
  return 'صار خطأ بالاتصال بالسيرفر، جرّب مرة تانية';
}

export async function cloudRegister({ name, email, password, level }) {
  const key = email.trim().toLowerCase();
  try {
    const { data, error } = await supabase.auth.signUp({
      email: key,
      password,
      options: { data: { name: name.trim(), level } },
    });
    if (error) return { ok: false, error: translateAuthError(error) };
    if (data.user) {
      await supabase
        .from('profiles')
        .upsert({ id: data.user.id, name: name.trim(), level, email: key });
    }
    return { ok: true, user: { name: name.trim(), email: key, level } };
  } catch {
    return { ok: false, error: 'NETWORK' };
  }
}

export async function cloudLogin(email, password) {
  const key = email.trim().toLowerCase();
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: key, password });
    if (error) return { ok: false, error: translateAuthError(error) };
    let profile = { name: key, email: key, level: 'توجيهي' };
    const { data: row } = await supabase
      .from('profiles')
      .select('name, level')
      .eq('id', data.user.id)
      .single();
    if (row) profile = { name: row.name, email: key, level: row.level };
    supabase.from('profiles').upsert({ id: data.user.id, email: key });
    return { ok: true, user: profile };
  } catch {
    return { ok: false, error: 'NETWORK' };
  }
}

export async function cloudLogout() {
  try {
    await supabase?.auth.signOut();
  } catch {}
}

// سحب التقدم من السيرفر (للمزامنة بين الأجهزة)
export async function cloudPullProgress() {
  try {
    const { data: u } = await supabase.auth.getUser();
    if (!u?.user) return null;
    const { data, error } = await supabase.from('progress').select('lesson_id, completed, score');
    if (error) return null;
    return data || [];
  } catch {
    return null;
  }
}

// رفع إنجاز درس للسيرفر
export async function cloudPushProgress(lessonId, score) {
  try {
    const { data: u } = await supabase.auth.getUser();
    if (!u?.user) return;
    await supabase.from('progress').upsert({
      user_id: u.user.id,
      lesson_id: lessonId,
      completed: true,
      score: score ?? null,
      updated_at: new Date().toISOString(),
    });
  } catch {}
}

// ===== طلبات الاشتراك (إثبات الدفع) =====
export async function cloudSubmitSubscription({ plan, method, reference, receiptFile }) {
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return { ok: false, error: 'سجّل دخول بحساب حقيقي أول' };
  let receiptPath = null;
  if (receiptFile) {
    receiptPath = u.user.id + '/' + Date.now() + '_' + receiptFile.name.replace(/[^\w.\-]/g, '_');
    const { error: upErr } = await supabase.storage
      .from('receipts')
      .upload(receiptPath, receiptFile, { upsert: false });
    if (upErr) return { ok: false, error: 'ما قدرنا نرفع الصورة، جرّب مرة تانية' };
  }
  const { data, error } = await supabase
    .from('subscription_requests')
    .insert({
      user_id: u.user.id,
      plan,
      method,
      reference: reference || null,
      receipt_path: receiptPath,
    })
    .select('id')
    .single();
  if (error) return { ok: false, error: 'صار خطأ بالإرسال، جرّب مرة تانية' };
  return { ok: true, requestId: data.id.slice(0, 8).toUpperCase() };
}

// آخر طلب اشتراك للمستخدم الحالي (لعرض حالته على أي جهاز)
export async function cloudGetMySubscription() {
  try {
    const { data: u } = await supabase.auth.getUser();
    if (!u?.user) return null;
    const { data } = await supabase
      .from('subscription_requests')
      .select('id, plan, method, reference, status, created_at')
      .order('created_at', { ascending: false })
      .limit(1);
    return data && data[0] ? data[0] : null;
  } catch {
    return null;
  }
}

// ===== صفحة الإدارة (صاحب المشروع فقط) =====
export async function cloudIsAdmin() {
  try {
    const { data: u } = await supabase.auth.getUser();
    return u?.user?.email?.toLowerCase() === 'sondosawesam@gmail.com';
  } catch {
    return false;
  }
}

export async function cloudListRequests() {
  const { data, error } = await supabase
    .from('subscription_requests')
    .select('id, plan, method, reference, receipt_path, status, created_at, profiles(name, email, level)')
    .order('created_at', { ascending: false });
  if (error) return { ok: false, error: error.message };
  return { ok: true, rows: data || [] };
}

export async function cloudSetRequestStatus(id, status) {
  const { error } = await supabase
    .from('subscription_requests')
    .update({ status })
    .eq('id', id);
  return !error;
}

export async function cloudReceiptUrl(path) {
  const { data, error } = await supabase.storage.from('receipts').createSignedUrl(path, 3600);
  return error ? null : data.signedUrl;
}

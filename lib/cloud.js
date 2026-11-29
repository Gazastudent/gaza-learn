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
      await supabase.from('profiles').upsert({ id: data.user.id, name: name.trim(), level });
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

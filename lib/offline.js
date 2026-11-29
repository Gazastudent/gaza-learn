// أدوات العمل بدون اتصال وحفظ التقدم على الجهاز
// كل شي بينحفظ محليًا (localStorage + Cache API) وبعدين منزامن مع السيرفر لما يرجع النت

const PROFILE_KEY = 'gazalearn_profile';
const USERS_KEY = 'gazalearn_users';

// التقدم بينحفظ لكل مستخدم لحاله (حسب إيميله) على نفس الجهاز
function progressKey() {
  const email = getProfile()?.email || 'guest';
  return 'gazalearn_progress_' + email;
}

export function getProfile() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function logout() {
  localStorage.removeItem(PROFILE_KEY);
}

// ===== حسابات المستخدمين (تجريبية، محلية على الجهاز فقط) =====
// تنبيه: كلمات السر هون محفوظة بدون تشفير حقيقي لأنها نسخة عرض أولية.
// الحسابات الآمنة والمشفرة والمزامنة بين الأجهزة بتصير بالمرحلة 3 مع السيرفر.

function getUsers() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function registerUser({ name, email, password, level }) {
  const users = getUsers();
  const key = email.trim().toLowerCase();
  if (users[key]) return { ok: false, error: 'هالإيميل مسجل من قبل، جرّب تسجيل الدخول' };
  users[key] = { name: name.trim(), email: key, password, level, createdAt: Date.now() };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return { ok: true, user: users[key] };
}

export function loginUser(email, password) {
  const users = getUsers();
  const key = email.trim().toLowerCase();
  const user = users[key];
  if (!user) return { ok: false, error: 'ما في حساب بهالإيميل، اعمل حساب جديد' };
  if (user.password !== password) return { ok: false, error: 'كلمة السر غلط' };
  return { ok: true, user };
}

export function getProgress() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(progressKey()) || '{}');
  } catch {
    return {};
  }
}

function saveProgress(p) {
  localStorage.setItem(progressKey(), JSON.stringify(p));
}

export function markLessonDone(lessonId, score) {
  const p = getProgress();
  p[lessonId] = { done: true, score, synced: false, updatedAt: Date.now() };
  localStorage.setItem(progressKey(), JSON.stringify(p));
}

export function isLessonDone(lessonId) {
  return !!getProgress()[lessonId]?.done;
}

export function courseProgress(lessonIds) {
  if (!lessonIds.length) return 0;
  const p = getProgress();
  const done = lessonIds.filter((id) => p[id]?.done).length;
  return Math.round((done / lessonIds.length) * 100);
}

// تحميل درس للاستخدام بدون نت: بنخزن صفحة الدرس بكاش المتصفح
export async function downloadLesson(lessonId) {
  if (!('caches' in window)) return false;
  try {
    const cache = await caches.open('gazalearn-lessons');
    await cache.add(`/lesson/${lessonId}/`);
    const p = getProgress();
    p[lessonId] = { ...(p[lessonId] || {}), downloaded: true };
    saveProgress(p);
    return true;
  } catch {
    return false;
  }
}

export function isLessonDownloaded(lessonId) {
  return !!getProgress()[lessonId]?.downloaded;
}

// مكان المزامنة مع Supabase لاحقًا: نبعت كل عنصر synced=false

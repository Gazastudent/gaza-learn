// أدوات العمل بدون اتصال وحفظ التقدم على الجهاز
// كل شي بينحفظ محليًا (localStorage + Cache API) وبعدين منزامن مع السيرفر لما يرجع النت

const PROGRESS_KEY = 'gazalearn_progress';
const PROFILE_KEY = 'gazalearn_profile';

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

export function getProgress() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function markLessonDone(lessonId, score) {
  const p = getProgress();
  p[lessonId] = { done: true, score, synced: false, updatedAt: Date.now() };
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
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
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function isLessonDownloaded(lessonId) {
  return !!getProgress()[lessonId]?.downloaded;
}

// مكان المزامنة مع Supabase لاحقًا: نبعت كل عنصر synced=false

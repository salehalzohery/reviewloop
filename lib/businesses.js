// إعدادات المنشآت. الإنتاج: متغير البيئة BUSINESSES_JSON (مصفوفة JSON).
// مثال (بيانات وهمية):
// [{"slug":"demo","name":"مطعم تجريبي","placeId":"PLACE_ID_HERE","managerEmail":"manager@example.com","color":"#1B6B5A"}]
// placeId: معرّف المكان من قوقل (Place ID Finder). أو ضع reviewUrl كامل بدلاً منه.

const DEMO = [{
  slug: 'demo',
  name: 'مطعم تجريبي',
  placeId: 'PLACE_ID_HERE',
  managerEmail: process.env.DEMO_MANAGER_EMAIL || '',
  color: '#1B6B5A',
}];

function load() {
  const raw = process.env.BUSINESSES_JSON;
  if (!raw) return DEMO;
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : DEMO;
  } catch (e) {
    return DEMO;
  }
}

function findBusiness(slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,40}$/.test(slug)) return null;
  const b = load().find((x) => x && x.slug === slug);
  return b || null;
}

function reviewLink(b) {
  if (b.reviewUrl && /^https:\/\//.test(b.reviewUrl)) return b.reviewUrl;
  return 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(b.placeId || '');
}

function safeColor(c) {
  return typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#1B6B5A';
}

module.exports = { findBusiness, reviewLink, safeColor };

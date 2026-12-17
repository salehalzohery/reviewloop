const { findBusiness } = require('../lib/businesses');
const { esc } = require('../lib/page');

// حدّ بسيط في الذاكرة (يكفي للـ MVP): 5 ملاحظات لكل IP كل 10 دقائق
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 600000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 5;
}

function clean(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

function json(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });

  // نفس الموقع فقط
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin) {
    let oh = '';
    try { oh = new URL(origin).host; } catch (e) {}
    if (oh !== host) return json(res, 403, { error: 'origin' });
  }

  const ip = String((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket.remoteAddress || 'x').trim();
  if (limited(ip)) return json(res, 429, { error: 'rate' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return json(res, 400, { error: 'body' });

  if (body.website) return json(res, 200, { ok: true }); // فخ الروبوتات: نتجاهل بصمت

  const b = findBusiness(body.slug);
  if (!b || !b.managerEmail) return json(res, 404, { error: 'business' });

  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json(res, 400, { error: 'rating' });
  const message = clean(body.message, 1000);
  if (message.length < 3) return json(res, 400, { error: 'message' });
  const name = clean(body.name, 60);
  const contact = clean(body.contact, 60);

  const key = process.env.RESEND_API_KEY;
  const from = process.env.FROM_EMAIL;
  if (!key || !from) return json(res, 503, { error: 'setup' });

  const html = `<div dir="rtl" style="font-family:system-ui,Arial,sans-serif;line-height:1.7">
<h3>ملاحظة جديدة من عميل — ${esc(b.name)}</h3>
<p><b>التقييم:</b> ${rating} من 5</p>
<p><b>الملاحظة:</b><br>${esc(message).replace(/\n/g, '<br>')}</p>
<p><b>الاسم:</b> ${esc(name) || '—'}<br><b>للتواصل:</b> ${esc(contact) || '—'}</p>
</div>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [b.managerEmail],
        subject: `ملاحظة عميل (${rating}/5) — ${b.name}`,
        html,
      }),
    });
    if (!r.ok) return json(res, 502, { error: 'send' });
  } catch (e) {
    return json(res, 502, { error: 'send' });
  }
  return json(res, 200, { ok: true });
};

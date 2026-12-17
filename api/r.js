const { findBusiness } = require('../lib/businesses');
const { renderPage } = require('../lib/page');

module.exports = (req, res) => {
  let slug = req.query && req.query.slug;
  if (!slug && req.url) {
    const m = /\/r\/([^/?#]+)/.exec(req.url);
    slug = m && m[1];
  }
  const b = findBusiness(slug);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!b) {
    res.statusCode = 404;
    res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><p dir="rtl" style="font-family:system-ui;padding:24px">الرابط غير صحيح.</p>');
    return;
  }
  res.statusCode = 200;
  res.end(renderPage(b));
};

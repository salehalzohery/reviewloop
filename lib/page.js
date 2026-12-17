const { reviewLink, safeColor } = require('./businesses');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderPage(b) {
  const color = safeColor(b.color);
  const link = reviewLink(b);
  const data = JSON.stringify({ slug: b.slug, link }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(b.name)} — رأيك يهمنا</title>
<style>
:root{--bg:#F6F5F1;--card:#FFFFFF;--ink:#1A1A1A;--mute:#6B6B66;--line:#E4E2DA;--accent:${color};--on-accent:#FFFFFF;--star-off:#D9D7CF;--star-on:#F2A900;--err:#B3261E}
@media (prefers-color-scheme:dark){:root{--bg:#141414;--card:#1E1E1E;--ink:#F2F2EE;--mute:#A3A39C;--line:#333330;--star-off:#3C3C38}}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;line-height:1.6;min-height:100vh;display:flex;justify-content:center;padding:24px 16px}
main{width:100%;max-width:440px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px 20px}
h1{font-size:1.3rem;margin:0 0 4px}
.sub{color:var(--mute);margin:0 0 20px}
.stars{display:flex;gap:6px;justify-content:center}
.star{appearance:none;border:0;background:none;padding:4px;cursor:pointer;font-size:2.6rem;line-height:1;color:var(--star-off);transition:transform .08s}
.star.on{color:var(--star-on)}
.star:active{transform:scale(.92)}
.star:focus-visible,.btn:focus-visible,.link:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.lbl{display:flex;justify-content:space-between;color:var(--mute);font-size:.8rem;margin:6px 8px 0}
.hide{display:none}
.res{margin-top:22px;border-top:1px solid var(--line);padding-top:20px}
.btn{display:block;width:100%;text-align:center;text-decoration:none;border:0;border-radius:12px;padding:14px 16px;font-size:1rem;font-weight:600;background:var(--accent);color:var(--on-accent);cursor:pointer}
.btn[disabled]{opacity:.6;cursor:default}
.link{background:none;border:0;color:var(--accent);padding:12px 0 0;font-size:.95rem;cursor:pointer;text-decoration:underline;width:100%;text-align:center}
.note{margin:0 0 12px}
form{margin-top:18px}
label{display:block;font-size:.9rem;margin:10px 0 4px}
textarea,input[type=text]{width:100%;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;background:var(--bg);color:var(--ink)}
textarea{min-height:110px;resize:vertical}
.fine{color:var(--mute);font-size:.8rem;margin:10px 0 0}
.err{color:var(--err);font-size:.9rem;margin:8px 0 0}
.ok{text-align:center;font-weight:600;margin:18px 0 0}
.hp{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);opacity:0;pointer-events:none}
</style>
</head>
<body>
<main>
<div class="card">
  <h1>${esc(b.name)}</h1>
  <p class="sub">كيف كانت تجربتك اليوم؟</p>
  <div class="stars" role="group" aria-label="التقييم">
    <button class="star" type="button" data-n="1" aria-label="نجمة واحدة">★</button>
    <button class="star" type="button" data-n="2" aria-label="نجمتان">★</button>
    <button class="star" type="button" data-n="3" aria-label="ثلاث نجوم">★</button>
    <button class="star" type="button" data-n="4" aria-label="أربع نجوم">★</button>
    <button class="star" type="button" data-n="5" aria-label="خمس نجوم">★</button>
  </div>
  <div class="lbl"><span>سيئة</span><span>ممتازة</span></div>

  <section id="res" class="res hide" aria-live="polite">
    <p id="thanks" class="note"></p>
    <a id="g" class="btn" href="#" target="_blank" rel="noopener noreferrer">انشر رأيك في خرائط قوقل</a>
    <button id="toggle" class="link hide" type="button">أو أرسل ملاحظة للمدير مباشرة</button>

    <form id="f" class="hide" novalidate>
      <p class="note" id="fnote">نأسف إن التجربة ما كانت بمستوى توقعك. اكتب لنا ما حصل ويصل للمدير مباشرة.</p>
      <label for="m">ملاحظتك</label>
      <textarea id="m" maxlength="1000" required></textarea>
      <label for="n">اسمك (اختياري)</label>
      <input id="n" type="text" maxlength="60" autocomplete="name">
      <label for="c">جوالك أو إيميلك إن أردت أن نتواصل معك (اختياري)</label>
      <input id="c" type="text" maxlength="60" inputmode="email" autocomplete="off">
      <div class="hp" aria-hidden="true"><label>لا تملأ هذا الحقل<input id="w" type="text" tabindex="-1" autocomplete="off"></label></div>
      <p id="e" class="err hide" role="alert"></p>
      <button id="s" class="btn" type="submit" style="margin-top:14px">إرسال للمدير</button>
      <p class="fine">تصل ملاحظتك لإدارة المنشأة فقط. الاسم ووسيلة التواصل اختياريان.</p>
    </form>
    <p id="ok" class="ok hide">وصلت ملاحظتك للمدير. شكراً لك.</p>
  </section>
</div>
</main>
<script>
(function(){
var D=${data};
var $=function(i){return document.getElementById(i)};
var stars=[].slice.call(document.querySelectorAll('.star'));
var rating=0;
$('g').href=D.link;
function paint(n){stars.forEach(function(s,i){s.classList.toggle('on',i<n)})}
function pick(n){
  rating=n;paint(n);
  $('res').classList.remove('hide');
  var low=n<=3;
  $('thanks').textContent=low?'شكراً لصدقك. يمكنك نشر رأيك في قوقل، أو إخبار المدير مباشرة لنعالج الموضوع.':'يسعدنا هذا! لو تفضلت، شاركنا رأيك في قوقل ليستفيد غيرك.';
  $('f').classList.toggle('hide',!low);
  $('toggle').classList.toggle('hide',low);
  $('ok').classList.add('hide');
  $('e').classList.add('hide');
}
stars.forEach(function(s){s.addEventListener('click',function(){pick(+s.getAttribute('data-n'))})});
$('toggle').addEventListener('click',function(){
  $('fnote').textContent='اكتب لنا ملاحظتك وتصل للمدير مباشرة.';
  $('f').classList.remove('hide');$('toggle').classList.add('hide');$('m').focus();
});
$('f').addEventListener('submit',function(ev){
  ev.preventDefault();
  var m=$('m').value.trim();
  var er=$('e');er.classList.add('hide');
  if(m.length<3){er.textContent='اكتب ملاحظتك أولاً.';er.classList.remove('hide');return}
  var b=$('s');b.disabled=true;b.textContent='جارٍ الإرسال...';
  fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:D.slug,rating:rating,message:m,name:$('n').value.trim(),contact:$('c').value.trim(),website:$('w').value})})
  .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,j:j}})})
  .then(function(x){
    if(x.ok){$('f').classList.add('hide');$('ok').classList.remove('hide');return}
    throw new Error(x.j&&x.j.error||'x');
  })
  .catch(function(){
    b.disabled=false;b.textContent='إرسال للمدير';
    er.textContent='تعذّر الإرسال. حاول مرة ثانية بعد قليل.';er.classList.remove('hide');
  });
});
})();
</script>
</body>
</html>`;
}

module.exports = { renderPage, esc };

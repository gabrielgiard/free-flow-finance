/* FreeFlow Finance — For teachers (#/class).

     #/class            set up a quiz; three lesson plans
     #/class/quiz       what students open: name, then the companies one by one
     #/class/results    where the teacher pastes the codes students get
     #/class/lesson-1   a printable lesson (also 2 and 3)

   There is no account and no server. The quiz lives in its link, a student's
   result is a short code ("Maya-2k9x"), and the teacher's table is worked out
   in the teacher's browser. Nothing about a student is sent anywhere.

   FF_CLASS is plain arithmetic: the codes and the QR picture. class_test.js
   checks it under Node. */

const FF_CLASS = (() => {
  'use strict';
  function hash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; }
  const tidyName = n => String(n || '').normalize('NFC').replace(/[^\p{L}\p{M}\d .'’]/gu, ' ').trim().replace(/\s+/g, '_').slice(0, 24);
  const sign = (quiz, name, bits) => (hash(`${quiz}|${name}|${bits}`) % 1296).toString(36).padStart(2, '0');
  /* name-<answers><check>: answers in base 36 with a leading 1 so none are lost */
  function encode(quiz, name, marks) {
    const n = tidyName(name), bits = parseInt('1' + marks.map(m => (m ? 1 : 0)).join(''), 2).toString(36);
    return `${n}-${bits}${sign(quiz, n, bits)}`;
  }
  function decode(quiz, code) {
    const m = String(code).trim().match(/^(.+)-([0-9a-z]+)([0-9a-z]{2})$/i);
    if (!m) return null;
    const n = tidyName(m[1].replace(/_/g, ' ')), bits = m[2].toLowerCase();
    if (sign(quiz, n, bits) !== m[3].toLowerCase()) return null;
    return { name: n.replace(/_/g, ' '), marks: [...parseInt(bits, 36).toString(2).slice(1)].map(Number) };
  }

  /* ---- QR code, byte mode, level L, versions 1 to 10 (271 characters) ---- */
  const QR = [null, [19, 7, 1], [34, 10, 1], [55, 15, 1], [80, 20, 1], [108, 26, 1], [136, 18, 2], [156, 20, 2], [194, 24, 2], [232, 30, 2], [274, 18, 4]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; }
  const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
  function ecc(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) { const h = g.concat(0); g.forEach((c, j) => { h[j + 1] ^= mul(c, EXP[i]); }); g = h; }
    const r = data.concat(Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) g.forEach((c, j) => { r[i + j] ^= mul(c, f); }); }
    return r.slice(data.length);
  }
  function bch(v, poly, len) { let d = v << len; const top = 31 - Math.clz32(poly); while (d && 31 - Math.clz32(d) >= top) d ^= poly << (31 - Math.clz32(d) - top); return (v << len) | d; }
  function qr(text) {
    const bytes = [...new TextEncoder().encode(text)];
    let v = 1; while (v <= 10 && bytes.length + (v > 9 ? 3 : 2) > QR[v][0]) v++;
    if (v > 10) return null;
    const [cap, ne, blocks] = QR[v], N = 17 + 4 * v;
    let bits = '0100' + bytes.length.toString(2).padStart(v > 9 ? 16 : 8, '0') + bytes.map(b => b.toString(2).padStart(8, '0')).join('');
    bits += '0'.repeat(Math.min(4, cap * 8 - bits.length)); bits += '0'.repeat((8 - bits.length % 8) % 8);
    const data = bits.match(/.{8}/g).map(b => parseInt(b, 2));
    for (let p = 0; data.length < cap; p++) data.push(p % 2 ? 17 : 236);
    const small = Math.floor(cap / blocks), extra = cap % blocks, D = [], E = [];
    for (let b = 0, at = 0; b < blocks; b++) { const n = small + (b >= blocks - extra ? 1 : 0); D.push(data.slice(at, at + n)); at += n; E.push(ecc(D[b], ne)); }
    const out = [];
    for (let i = 0; i <= small; i++) D.forEach(d => { if (i < d.length) out.push(d[i]); });
    for (let i = 0; i < ne; i++) E.forEach(e => out.push(e[i]));
    const stream = out.map(b => b.toString(2).padStart(8, '0')).join('');
    const M = Array.from({ length: N }, () => Array(N).fill(null)), F = M.map(r => r.slice());
    const put = (r, c, x) => { if (r >= 0 && c >= 0 && r < N && c < N) { M[r][c] = x ? 1 : 0; F[r][c] = 1; } };
    for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) put(r0 + r, c0 + c, r >= 0 && r < 7 && c >= 0 && c < 7 && (r % 6 === 0 || c % 6 === 0 || (r > 1 && r < 5 && c > 1 && c < 5)));
    for (const r of ALIGN[v]) for (const c of ALIGN[v]) if (!F[r][c]) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) put(r + a, c + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
    for (let i = 8; i < N - 8; i++) { put(6, i, i % 2 === 0); put(i, 6, i % 2 === 0); }
    put(N - 8, 8, 1);
    for (let i = 0; i < 9; i++) { if (M[8][i] == null) put(8, i, 0); if (M[i][8] == null) put(i, 8, 0); if (i < 8) { put(8, N - 1 - i, 0); if (i < 7) put(N - 1 - i, 8, 0); } }
    if (v > 6) { const w = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const r = Math.floor(i / 3), c = N - 11 + i % 3; put(r, c, w >> i & 1); put(c, r, w >> i & 1); } }
    let k = 0;
    for (let c = N - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const cc of [c, c - 1]) if (!F[r][cc]) M[r][cc] = k < stream.length ? +stream[k++] : 0; } }
    const RULE = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
    let best = null;
    RULE.forEach((rule, m) => {
      const Q = M.map((row, r) => row.map((x, c) => (F[r][c] ? x : x ^ (rule(r, c) === 0 ? 1 : 0))));
      const w = bch((1 << 3) | m, 0x537, 10) ^ 0x5412, bit = i => w >> i & 1;
      for (let i = 0; i < 15; i++) {
        if (i < 6) Q[i][8] = bit(i); else if (i < 8) Q[i + 1][8] = bit(i); else Q[N - 15 + i][8] = bit(i);
        if (i < 8) Q[8][N - 1 - i] = bit(i); else if (i < 9) Q[8][7] = bit(i); else Q[8][14 - i] = bit(i);
      }
      let pen = 0, dark = 0;
      for (let a = 0; a < N; a++) for (const line of [Q[a], Q.map(r => r[a])]) { let run = 1; for (let b = 1; b <= N; b++) { if (b < N && line[b] === line[b - 1]) run++; else { if (run > 4) pen += run - 2; run = 1; } } }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { dark += Q[r][c]; if (r && c && Q[r][c] === Q[r - 1][c] && Q[r][c] === Q[r][c - 1] && Q[r][c] === Q[r - 1][c - 1]) pen += 3; }
      pen += Math.floor(Math.abs(dark / N / N - 0.5) * 20) * 10;
      if (!best || pen < best.pen) best = { pen, Q };
    });
    return best.Q;
  }
  const api = { encode, decode, qr, tidyName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();

/* ------------------------------------------------------------------ pages --- */
const KL = { name: '', set: 'known', n: 8, link: null };
const KL_SITE = 'https://free-flow-finance.pages.dev/';
const klParams = () => new URLSearchParams(location.hash.split('?')[1] || '');
const klBase = () => (location.protocol === 'file:' ? KL_SITE : location.origin + location.pathname.replace(/index\.html$/, ''));
function klQuiz() {
  const p = klParams(), t = (p.get('t') || '').split(',').filter(x => byT(x) && dcfOf(byT(x)).fv > 0).slice(0, 12);
  return { name: (p.get('n') || '').slice(0, 40), t, id: t.join(',') };
}
const klQ = (t, name) => `t=${t.map(encodeURIComponent).join(',')}${name ? `&n=${encodeURIComponent(name)}` : ''}`;
function klPool(set) {
  let L = FF_DATA.companies;
  if (set === 'known') L = [...L].filter(c => !/^\d/.test(c.t)).sort((a, b) => b.mcap - a.mcap).slice(0, 110);
  else if (set === 'sp') L = L.filter(c => c.sp);
  else if (set !== 'all') L = L.filter(c => c.sec === set);
  return L.map(c => { const d = dcfOf(c); return { t: c.t, mcap: c.mcap, up: d.fv > 0 && c.price > 0 ? d.upside : null }; });
}
function klQrSVG(text) {
  const Q = FF_CLASS.qr(text); if (!Q) return '';
  const n = Q.length; let d = '';
  Q.forEach((r, y) => r.forEach((x, i) => { if (x) d += `M${i + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="kl-qr" viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR code that opens the quiz" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#120a24"/></svg>`;
}

const KL_LESSONS = [
  { h: 'What is a company worth?', aim: 'Students can explain why the price of a share and the value of a company are two different things.',
    need: 'One screen for every two students.',
    plan: [['8 min', 'Ask: a lemonade stand makes $100 a year. What would you pay for it? Write every answer on the board. Then ask why nobody said $1 million.'],
      ['7 min', 'Explain two ideas. A company is worth the cash its owner can expect from it. And cash that comes later is worth less: at 8% a year, $100 in one year is worth $92.59 today, and $100 in ten years is worth $46.32.'],
      ['15 min', 'In pairs, open <a href="#/start?t=MCD">Your first valuation</a> and value McDonald’s. Each pair writes down its three guesses and its answer.'],
      ['10 min', 'Put the answers on the board. Who is highest, who is lowest, and which guess made the difference?'],
      ['5 min', 'Exit question, on paper: a share falls 20% in one day. Did the company lose 20% of its value?']],
    qa: [['Why did pairs get different answers from the same company?', 'They made different guesses about growth and profit. Professionals differ for the same reason.'],
      ['Is the site’s number the right answer?', 'No. It is one careful estimate. A good reply says which guess you disagree with, and why.'],
      ['The exit question', 'Not necessarily. The price is what buyers paid that day. The value changes only if the cash people can expect has changed.']],
    home: 'Pick a company you buy from. Write three sentences: what it sells, whether you expect it to grow, and what could go wrong.' },
  { h: 'What is the price betting on?', aim: 'Students can turn a share price into a claim about the future, and judge whether they believe it.',
    need: 'One screen for every two students, and a class quiz with five companies made on this page.',
    plan: [['10 min', 'Play the class quiz. Students decide whether each share costs more or less than our estimate, then compare scores.'],
      ['10 min', 'Open <a href="#/expectations">Expectations</a> together. Explain it backwards: instead of guessing growth to get a value, start from the price and ask how much growth it needs.'],
      ['15 min', 'Each pair picks one company and writes: “The price makes sense if sales grow about __% a year. We believe it / do not believe it, because __.”'],
      ['10 min', 'Three pairs read theirs aloud. The class votes on each: believable or not?']],
    qa: [['Can a great company be a bad purchase?', 'Yes, if the price already assumes an even greater one.'],
      ['What makes fast growth hard to keep up?', 'Size, competition and running out of new customers. Doubling $1 billion of sales is easier than doubling $400 billion.'],
      ['Does “costs more than our value” mean the price will fall?', 'No. Prices can stay above or below an estimate for years, and the estimate can be wrong.']],
    home: 'Find one sentence in a company’s last results that supports the growth its price needs, or one that casts doubt on it.' },
  { h: 'Build a model, then break it', aim: 'Students can say which guess matters most in a valuation, and show it with numbers.',
    need: 'One screen for every two students, and paper for a four-row table.',
    plan: [['10 min', 'Open the <a href="#/build?t=KO">DCF Builder</a> with Coca-Cola. Read the five steps aloud and ask what each number means in plain words.'],
      ['15 min', 'Change one number at a time, write down the value of a share, then put it back. Try: discount rate up 1 point; growth down 2 points every year; cash margin in year 5 down 3 points; growth forever down 0.5 points.'],
      ['10 min', 'Rank the four changes from biggest to smallest. Why is the winner so strong?'],
      ['10 min', 'Finish with a class quiz, and paste the codes into the results page to see which company fooled the most people.']],
    qa: [['Which change usually matters most?', 'Usually the discount rate: one point more takes about a sixth off Coca-Cola’s value. More than half of a company’s value typically comes from the years after year ten, and the discount rate shrinks those years the most. Growth forever looks small here only because it moved by half a point.'],
      ['Why not pick the numbers that give the answer you want?', 'You can, and people do. That is why a model should show its guesses, and why you should change them before you trust it.'],
      ['When is this kind of model a bad idea?', 'For banks, whose borrowing is their raw material, and for young companies with no profit to project.']],
    home: 'Change the Coca-Cola model until its value equals today’s price. Which numbers did you need? Are they reasonable?' },
];

function klLessonHTML(i) {
  const L = KL_LESSONS[i];
  return `<section class="co-hero"><div class="wrap kl-doc">
      ${crumbs({ href: '#/', label: 'Home' }, { href: '#/class', label: 'For teachers' }, { label: `Lesson ${i + 1}` })}
      <h1>${L.h}</h1><p class="kl-aim">${L.aim}</p>
      <p class="kl-meta">${L.plan.reduce((a, r) => a + parseInt(r[0], 10), 0)} minutes. ${L.need}</p>
      <button type="button" class="btn btn-violet kl-print" onclick="print()">Print or save as PDF</button>
      <h2>Plan</h2><table class="kl-plan"><tbody>${L.plan.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</tbody></table>
      <h2>Questions that come up</h2><dl>${L.qa.map(q => `<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('')}</dl>
      <h2>Homework</h2><p>${L.home}</p>
      <p class="kl-fine">The values on this site are estimates from one model, made for learning. They are not advice to buy or sell anything.</p>
      <p class="kl-nextl">${i < 2 ? `<a class="section-link" href="#/class/lesson-${i + 2}">Next: ${KL_LESSONS[i + 1].h}</a>` : '<a class="section-link" href="#/class">Make a class quiz</a>'}</p>
  </div></section>`;
}

function klHomeHTML() {
  const mail = typeof FF_OPTIONS !== 'undefined' && /^(https:\/\/|mailto:)/.test(FF_OPTIONS.contact || '') ? FF_OPTIONS.contact : 'https://www.linkedin.com/in/gabriel-giard-95694a406';
  const opt = (v, l) => `<option value="${v}"${KL.set === v ? ' selected' : ''}>${escapeHtml(l)}</option>`;
  return `<section class="co-hero"><div class="wrap">
      ${crumbs({ href: '#/', label: 'Home' }, { label: 'For teachers' })}
      <h1 class="kl-h1">Teach valuation with real companies</h1>
      <p style="max-width:62ch;font-size:16px;">A quiz your class can play on their phones, and three 45-minute lessons. Free, with no accounts. Nothing about your students leaves their screens.</p>
  </div></section>
  <section style="padding-top:14px;"><div class="wrap" data-class>
    <div class="card kl-make"><div><h2>Make a class quiz</h2>
        <p>Everyone gets the same companies. For each one, students decide whether the share costs more or less than our estimate, then see why.</p>
        <div class="kl-f"><label for="kl-n">Class name</label><input class="scr-input" id="kl-n" maxlength="40" placeholder="Economics, period 3" value="${escapeHtml(KL.name)}"></div>
        <div class="kl-f"><label for="kl-s">Companies</label><select class="scr-input" id="kl-s">${opt('known', 'Well-known names')}${opt('sp', 'S&P 500')}${opt('all', 'Everything we cover')}${FF_DATA.sectors.filter(s => s.count > 14).map(s => opt(s.k, s.n)).join('')}</select></div>
        <div class="kl-f"><label for="kl-c">How many</label><select class="scr-input" id="kl-c">${[5, 8, 10, 12].map(n => `<option${KL.n === n ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
        <button type="button" class="btn btn-violet" data-kl-make>Make the quiz</button></div>
      <div class="kl-out" data-kl-out aria-live="polite">${klOutHTML()}</div></div>
    <h2 class="kl-h2">Three lessons</h2>
    <div class="kl-less">${KL_LESSONS.map((L, i) => `<a class="card" href="#/class/lesson-${i + 1}"><b>${i + 1}</b><h3>${L.h}</h3><p>${L.aim}</p></a>`).join('')}</div>
    <p class="kl-ask">Used it with a class? <a href="${escapeHtml(mail)}" ${/^https/.test(mail) ? 'target="_blank" rel="noopener"' : ''}>Tell me what worked and what didn’t.</a></p>
  </div></section>`;
}
function klOutHTML() {
  if (!KL.link) return `<p class="kl-empty">The QR code and link appear here.</p>`;
  return `${klQrSVG(KL.link.quiz)}<div><b>${escapeHtml(KL.link.name || 'Class quiz')}</b><p>Show this code on the board, or send the link.</p>
    <div class="kl-btns"><button type="button" class="btn btn-violet" data-kl-copy="${escapeHtml(KL.link.quiz)}">Copy the link</button><a class="btn btn-ghost" href="${escapeHtml(KL.link.quizHash)}">Try it yourself</a><a class="btn btn-ghost" href="${escapeHtml(KL.link.resHash)}">Collect results</a></div><p class="kl-msg" role="status"></p></div>`;
}

function klQuizHTML() {
  const q = klQuiz();
  if (q.t.length < 3) return `<section class="co-hero"><div class="wrap"><h1>This quiz link is incomplete</h1><p>Ask your teacher to send it again, or <a href="#/play">play today’s ten</a>.</p></div></section>`;
  return `<section class="co-hero"><div class="wrap"><h1 style="font-size:32px;max-width:680px;">${escapeHtml(q.name || 'Class quiz')}</h1>
      <p style="max-width:600px;font-size:15px;">${q.t.length} companies. For each one, decide whether the share costs more or less than our estimate of its value.</p></div></section>
    <section style="padding-top:8px;"><div class="wrap" data-class-quiz>
      <form class="card kl-join"><label for="kl-me">Your first name</label><div><input class="scr-input" id="kl-me" maxlength="24" autocomplete="given-name" required><button class="btn btn-violet">Start</button></div>
        <p>Your name goes into the code you get at the end. It is not sent anywhere.</p></form>
      <div class="pl" data-play hidden></div></div></section>`;
}
/* the last screen of a class quiz: play.js calls this instead of its own */
function classResultHTML(run) {
  const score = run.marks.filter(Boolean).length, code = FF_CLASS.encode(run.klass.id, run.klass.me, run.marks);
  return `<div class="pl-result"><div class="pl-top"><span>${escapeHtml(run.klass.name || 'Class quiz')}</span><span>${escapeHtml(run.klass.me)}</span></div>
    <div class="pl-score"><b>${score}</b><span>/ ${run.picks.length}</span></div>
    <div class="pl-squares" role="img" aria-label="${score} right out of ${run.picks.length}">${run.marks.map(m => `<i class="${m ? 'ok' : 'no'}"></i>`).join('')}</div>
    <div class="kl-code"><span>Give your teacher this code</span><b>${escapeHtml(code)}</b><button type="button" class="btn btn-violet" data-kl-copy="${escapeHtml(code)}">Copy the code</button><p class="kl-msg" role="status"></p></div>
    <div class="pl-rows">${run.picks.map((t, i) => { const c = byT(t), d = dcfOf(c), under = playTruth(c) === 'under'; return `<a class="pl-row" href="#/company/${encodeURIComponent(t)}"><i class="${run.marks[i] ? 'ok' : 'no'}">${run.marks[i] ? '✓' : '✕'}</i><b>${escapeHtml(t)}</b><span class="nm">${escapeHtml(shortName(c))}</span><span class="${under ? 'upside-pos' : 'upside-neg'}">${under ? 'costs less' : 'costs more'} than our ${FMT.usd(d.fv, 0)}</span></a>`; }).join('')}</div></div>`;
}

const klKey = q => 'freeflow.class.' + FF_PLAY.hash(q.id).toString(36);
function klResultsHTML() {
  const q = klQuiz();
  let saved = ''; try { saved = localStorage.getItem(klKey(q)) || ''; } catch (e) { /* nothing saved */ }
  return `<section class="co-hero"><div class="wrap">${crumbs({ href: '#/', label: 'Home' }, { href: '#/class', label: 'For teachers' }, { label: 'Results' })}
      <h1 style="font-size:36px;">${escapeHtml(q.name || 'Class quiz')}: results</h1>
      <p style="max-width:62ch;font-size:15px;">Each student gets a code at the end, such as Maya-2k9x. Paste the codes here, one per line. They stay in this browser.</p></div></section>
    <section style="padding-top:8px;"><div class="wrap kl-res" data-class-res>
      <div><label for="kl-codes">Codes</label><textarea id="kl-codes" class="scr-input" rows="12" spellcheck="false" placeholder="Maya-2k9x">${escapeHtml(saved)}</textarea></div>
      <div data-kl-table>${klTableHTML(q, saved)}</div></div></section>`;
}
function klTableHTML(q, text) {
  const raw = text.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean), good = new Map(), bad = [];
  raw.forEach(s => { const r = FF_CLASS.decode(q.id, s.replace(/\s+/g, '_')); if (r && r.marks.length === q.t.length) good.set(r.name.toLowerCase(), r); else bad.push(s); });
  const R = [...good.values()].map(r => ({ ...r, s: r.marks.filter(Boolean).length })).sort((a, b) => b.s - a.s || a.name.localeCompare(b.name));
  const warn = bad.length ? `<p class="kl-bad">${bad.length === 1 ? 'This code does' : `These ${bad.length} codes do`} not match this quiz: ${bad.slice(0, 6).map(escapeHtml).join(', ')}. Check for a typing mistake.</p>` : '';
  if (!R.length) return warn || `<p class="kl-empty">Scores appear here as you paste.</p>`;
  const avg = R.reduce((a, r) => a + r.s, 0) / R.length;
  const per = q.t.map((t, i) => ({ c: byT(t), p: R.filter(r => r.marks[i]).length / R.length })).sort((a, b) => a.p - b.p);
  return `${warn}<p class="kl-sum"><b>${avg.toFixed(1)}</b> out of ${q.t.length} on average, from ${R.length} ${R.length === 1 ? 'student' : 'students'}.</p>
    <div class="kl-two"><div><h2>Students</h2><ol class="kl-rank">${R.map(r => `<li><span>${escapeHtml(r.name)}</span><i class="kl-sq" aria-hidden="true">${r.marks.map(m => `<u class="${m ? 'ok' : 'no'}"></u>`).join('')}</i><b>${r.s}</b></li>`).join('')}</ol></div>
      <div><h2>Hardest first</h2><ul class="kl-rank">${per.map(x => { const d = dcfOf(x.c); return `<li><span><a href="#/company/${encodeURIComponent(x.c.t)}">${escapeHtml(shortName(x.c))}</a><small>costs ${d.upside > 0 ? 'less' : 'more'} than our value</small></span><b>${Math.round(x.p * 100)}% right</b></li>`; }).join('')}</ul></div></div>
    <p class="kl-talk"><b>Talk about ${escapeHtml(shortName(per[0].c))}.</b> Ask someone who got it wrong what they saw, then open its page and find the guess that explains our number.</p>`;
}

function viewClass(arg) {
  const m = /^lesson-([123])$/.exec(arg || '');
  return m ? klLessonHTML(+m[1] - 1) : arg === 'quiz' ? klQuizHTML() : arg === 'results' ? klResultsHTML() : klHomeHTML();
}
function klCopy(e) {
  const b = e.target.closest('[data-kl-copy]'); if (!b) return false;
  const msg = b.closest('.kl-code, .kl-out, div').parentElement.querySelector('.kl-msg') || b.parentElement.querySelector('.kl-msg'), s = b.dataset.klCopy;
  const no = () => window.prompt('Copy this:', s);
  if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => { if (msg) msg.textContent = 'Copied.'; }, no); else no();
  return true;
}
function mountClass(root) {
  const h = root.querySelector('[data-class]'), z = root.querySelector('[data-class-quiz]'), r = root.querySelector('[data-class-res]');
  if (h) h.addEventListener('click', e => {
    if (klCopy(e) || !e.target.closest('[data-kl-make]')) return;
    KL.name = h.querySelector('#kl-n').value.trim(); KL.set = h.querySelector('#kl-s').value; KL.n = +h.querySelector('#kl-c').value;
    const q = klQ(FF_PLAY.pick(klPool(KL.set), 'class-' + Date.now() + Math.random(), KL.n), KL.name);
    KL.link = { name: KL.name, quiz: `${klBase()}#/class/quiz?${q}`, quizHash: `#/class/quiz?${q}`, resHash: `#/class/results?${q}` };
    h.querySelector('[data-kl-out]').innerHTML = klOutHTML();
  });
  if (z) {
    const f = z.querySelector('form'), box = z.querySelector('[data-play]');
    if (!f) return;
    f.addEventListener('submit', e => {
      e.preventDefault();
      const me = FF_CLASS.tidyName(z.querySelector('#kl-me').value).replace(/_/g, ' '), q = klQuiz(); if (!me) return;
      PLAY.run = { practice: true, klass: { ...q, me }, day: FF_PLAY.day(), picks: q.t, marks: [], calls: [], answered: false };
      f.hidden = true; box.hidden = false; box.replaceChildren(); box._pl = false; mountPlay(z);
    });
    z.addEventListener('click', klCopy);
  }
  if (r) r.addEventListener('input', () => {
    const q = klQuiz(), v = r.querySelector('#kl-codes').value;
    r.querySelector('[data-kl-table]').innerHTML = klTableHTML(q, v);
    try { localStorage.setItem(klKey(q), v); } catch (e) { /* storage blocked: the table still works */ }
  });
}

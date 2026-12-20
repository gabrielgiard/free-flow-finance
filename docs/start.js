/* FreeFlow Finance — "Your first valuation" (#/start).

   A five-step DCF for someone who has never seen one. The visitor picks a
   company, makes three guesses, and gets a value per share from the same engine
   as the rest of the site. Our forecast and the share price stay hidden until
   the end so they do not steer the guesses. In English, French and Spanish. */

const ST = { t: '', step: 0, g: 5, m: 0, w: 9, lang: '' };
const ST_PICKS = ['AAPL', 'NVDA', 'MSFT', 'KO', 'NFLX', 'MCD', 'NKE', 'TSLA', 'MC', 'AIR', 'SPOT', 'DIS'];
const ST_TXT = {
  en: {
    title: 'Your first valuation', h1: 'What is a company worth? Work it out yourself.', sub: 'Five steps, three guesses, about three minutes. No finance needed.',
    steps: ['Pick a company', 'The cash today', 'Growth', 'Margin', 'Patience'], next: 'Next', back: 'Back', show: 'Show me the answer', again: 'Try another company', tweak: 'Change my guesses',
    pickH: 'Start with a company you know', pickP: 'You will guess better about a business you have seen from the inside, even as a customer.', find: 'Search by name or ticker', none: 'Nothing found. Try another name.',
    bank: n => `${n} cannot be used here. This walkthrough needs a company that already earns cash from its sales, and it leaves out banks and insurers, which are valued differently.`,
    cashH: n => `${n} keeps a slice of every sale`, cashP: (n, r, f, p) => `Over the past year customers paid ${n} ${r}. After wages, suppliers, taxes, interest and new equipment, ${f} was left. That is free cash flow: ${p} out of every $100 sold.`,
    cashP2: 'A company is worth all the cash it will ever produce for its owners. So the job is to guess that future cash.',
    gH: 'How fast will sales grow?', gP: n => `Your guess for ${n}, on average, for each of the next five years. After that we slow it down gently, because nothing grows fast forever.`, gL: 'Sales growth per year',
    gT: [[0, 'Shrinking. Fewer customers or lower prices.'], [3, 'About as fast as prices rise. A mature business.'], [8, 'Healthy. Faster than the economy.'], [15, 'Strong. Few large companies manage this for five years.'], [99, 'Exceptional. Sales at least double in five years.']],
    mH: 'How much of each sale will it keep?', mP: p => `Today it keeps ${p}. Competition pushes this down. Scale, strong brands and software push it up.`, mL: 'Cash margin in five years',
    mT: ['Lower than today. Rivals or costs bite.', 'About the same as today.', 'Higher than today. The business gets more efficient.'],
    wH: 'How much must waiting pay you?', wP: r => `Cash in ten years is worth less than cash now. A US government bond pays about ${r} a year with almost no risk, so a share should pay you more. The riskier the company, the more you should ask for.`, wL: 'Return you ask for, per year',
    wT: [[7, 'Low. Only for the steadiest businesses.'], [10, 'Typical for a large, solid company.'], [99, 'High. Right for something risky or hard to predict.']],
    chart: 'Cash the company makes each year', c1: 'Cash that year', c2: 'What it is worth to you today', yr: 'Year', now: 'Today',
    ansH: n => `You say one ${n} share is worth`, price: 'Share price', you: 'You', us: 'FreeFlow', neg: 'nothing',
    hi: p => `That is ${p} more than it costs. If your guesses are right, the share is cheap.`, lo: p => `That is ${p} less than it costs. Buyers today expect more than you do.`, eq: 'That is very close to the share price. You and the market agree.',
    negS: 'With these guesses the cash does not even cover the company’s debts. Buyers today expect much more than you do.',
    bridge: 'Where your number comes from', b1: 'Cash from the next ten years', b2: 'Cash from every year after', b3: ['Minus its debts, net of cash', 'Plus its cash, net of debts'], b4: 'Divided by the number of shares',
    cmp: 'Your guesses beside ours', cg: 'Growth per year', cm: 'Margin in five years', cw: 'Return asked for', cf: 'Value per share',
    les: 'Now move one guess a little and watch the answer. That is the real lesson: a valuation is only as good as its guesses. Professionals get this wrong all the time, which is why we show a range and not just one number.',
    full: n => `See our full research on ${n}`, caseL: 'Open my guesses in the full model', copy: 'Copy my result', copied: 'Copied.', noCopy: 'Your browser blocked copying.',
    share: (n, v, p, u) => `I think one ${n} share is worth ${v}. It costs ${p}. Can you do better? ${u}`, note: 'For learning only. This is not investment advice. The rate of growth after year ten comes from our model.',
  },
  fr: {
    title: 'Votre première valorisation', h1: 'Combien vaut une entreprise ? À vous de le calculer.', sub: 'Cinq étapes, trois hypothèses, environ trois minutes. Aucune connaissance en finance n’est nécessaire.',
    steps: ['Choisir', 'L’argent aujourd’hui', 'Croissance', 'Marge', 'Patience'], next: 'Suivant', back: 'Retour', show: 'Voir la réponse', again: 'Essayer une autre entreprise', tweak: 'Changer mes hypothèses',
    pickH: 'Commencez par une entreprise que vous connaissez', pickP: 'On devine mieux l’avenir d’une entreprise que l’on connaît, même seulement comme client.', find: 'Chercher par nom ou symbole', none: 'Aucun résultat. Essayez un autre nom.',
    bank: n => `${n} ne convient pas ici. Il faut une entreprise dont les ventes rapportent déjà de l’argent. Les banques et les assureurs sont exclus, car ils se valorisent autrement.`,
    cashH: n => `${n} garde une part de chaque vente`, cashP: (n, r, f, p) => `Depuis un an, les clients ont versé ${r} à ${n}. Après les salaires, les fournisseurs, les impôts, les intérêts et les nouveaux équipements, il reste ${f}. C’est le flux de trésorerie disponible : ${p} pour 100 $ de ventes.`,
    cashP2: 'Une entreprise vaut tout l’argent qu’elle rapportera un jour à ses propriétaires. Il faut donc estimer cet argent futur.',
    gH: 'À quelle vitesse les ventes vont-elles croître ?', gP: n => `Votre estimation pour ${n}, en moyenne, pour chacune des cinq prochaines années. Ensuite, nous ralentissons la croissance en douceur : rien ne croît vite pour toujours.`, gL: 'Croissance des ventes par an',
    gT: [[0, 'En recul. Moins de clients ou des prix plus bas.'], [3, 'Au rythme de l’inflation. Une entreprise mûre.'], [8, 'Saine. Plus rapide que l’économie.'], [15, 'Forte. Peu de grandes entreprises tiennent ce rythme cinq ans.'], [99, 'Exceptionnelle. Les ventes doublent au moins en cinq ans.']],
    mH: 'Quelle part de chaque vente va-t-elle garder ?', mP: p => `Aujourd’hui, elle garde ${p}. La concurrence fait baisser ce chiffre. La taille, une marque forte ou le logiciel le font monter.`, mL: 'Marge de trésorerie dans cinq ans',
    mT: ['Plus basse qu’aujourd’hui. La concurrence ou les coûts pèsent.', 'À peu près comme aujourd’hui.', 'Plus haute qu’aujourd’hui. L’entreprise gagne en efficacité.'],
    wH: 'Combien l’attente doit-elle vous rapporter ?', wP: r => `L’argent reçu dans dix ans vaut moins que l’argent reçu maintenant. Une obligation d’État américaine rapporte environ ${r} par an, presque sans risque. Une action doit donc rapporter davantage. Plus l’entreprise est risquée, plus il faut demander.`, wL: 'Rendement demandé par an',
    wT: [[7, 'Bas. Réservé aux entreprises les plus stables.'], [10, 'Habituel pour une grande entreprise solide.'], [99, 'Élevé. Adapté à une entreprise risquée ou difficile à prévoir.']],
    chart: 'L’argent que l’entreprise gagne chaque année', c1: 'Argent de l’année', c2: 'Ce qu’il vaut pour vous aujourd’hui', yr: 'Année', now: 'Auj.',
    ansH: n => `Selon vous, une action ${n} vaut`, price: 'Cours de l’action', you: 'Vous', us: 'FreeFlow', neg: 'rien',
    hi: p => `C’est ${p} de plus que son cours. Si vos hypothèses sont justes, l’action est bon marché.`, lo: p => `C’est ${p} de moins que son cours. Les acheteurs d’aujourd’hui en attendent plus que vous.`, eq: 'C’est très proche du cours. Vous êtes d’accord avec le marché.',
    negS: 'Avec ces hypothèses, l’argent gagné ne couvre même pas les dettes. Les acheteurs d’aujourd’hui en attendent bien plus que vous.',
    bridge: 'D’où vient votre chiffre', b1: 'Argent des dix prochaines années', b2: 'Argent de toutes les années suivantes', b3: ['Moins les dettes, nettes de la trésorerie', 'Plus la trésorerie, nette des dettes'], b4: 'Divisé par le nombre d’actions',
    cmp: 'Vos hypothèses et les nôtres', cg: 'Croissance par an', cm: 'Marge dans cinq ans', cw: 'Rendement demandé', cf: 'Valeur par action',
    les: 'Changez maintenant un peu une hypothèse et regardez la réponse. C’est la vraie leçon : une valorisation ne vaut que ce que valent ses hypothèses. Les professionnels se trompent souvent, et c’est pourquoi nous montrons une fourchette et pas un seul chiffre.',
    full: n => `Voir notre étude complète de ${n} (en anglais)`, caseL: 'Ouvrir mes hypothèses dans le modèle complet (en anglais)', copy: 'Copier mon résultat', copied: 'Copié.', noCopy: 'Votre navigateur a bloqué la copie.',
    share: (n, v, p, u) => `Selon moi, une action ${n} vaut ${v}. Elle coûte ${p}. Vous faites mieux ? ${u}`, note: 'À but éducatif uniquement. Ceci n’est pas un conseil en investissement. La croissance après la dixième année vient de notre modèle.',
  },
  es: {
    title: 'Tu primera valoración', h1: '¿Cuánto vale una empresa? Calcúlalo tú.', sub: 'Cinco pasos, tres estimaciones, unos tres minutos. No hace falta saber de finanzas.',
    steps: ['Elige', 'El dinero hoy', 'Crecimiento', 'Margen', 'Paciencia'], next: 'Siguiente', back: 'Atrás', show: 'Ver la respuesta', again: 'Probar otra empresa', tweak: 'Cambiar mis estimaciones',
    pickH: 'Empieza por una empresa que conozcas', pickP: 'Se acierta más con un negocio que has visto de cerca, aunque solo sea como cliente.', find: 'Busca por nombre o símbolo', none: 'No hay resultados. Prueba otro nombre.',
    bank: n => `${n} no sirve aquí. Hace falta una empresa que ya gane dinero con sus ventas. Los bancos y las aseguradoras quedan fuera porque se valoran de otra forma.`,
    cashH: n => `${n} se queda con una parte de cada venta`, cashP: (n, r, f, p) => `En el último año los clientes pagaron ${r} a ${n}. Después de sueldos, proveedores, impuestos, intereses y nuevos equipos quedaron ${f}. Es el flujo de caja libre: ${p} de cada 100 $ vendidos.`,
    cashP2: 'Una empresa vale todo el dinero que dará a sus dueños en el futuro. Así que hay que estimar ese dinero.',
    gH: '¿A qué ritmo crecerán las ventas?', gP: n => `Tu estimación para ${n}, de media, en cada uno de los próximos cinco años. Después frenamos el crecimiento poco a poco, porque nada crece rápido para siempre.`, gL: 'Crecimiento de las ventas al año',
    gT: [[0, 'En retroceso. Menos clientes o precios más bajos.'], [3, 'Al ritmo de los precios. Un negocio maduro.'], [8, 'Sano. Más rápido que la economía.'], [15, 'Fuerte. Pocas grandes empresas lo logran cinco años seguidos.'], [99, 'Excepcional. Las ventas al menos se duplican en cinco años.']],
    mH: '¿Con cuánto se quedará de cada venta?', mP: p => `Hoy se queda con ${p}. La competencia lo baja. El tamaño, una marca fuerte o el software lo suben.`, mL: 'Margen de caja dentro de cinco años',
    mT: ['Más bajo que hoy. Pesan los rivales o los costes.', 'Más o menos como hoy.', 'Más alto que hoy. El negocio gana eficiencia.'],
    wH: '¿Cuánto debe pagarte la espera?', wP: r => `El dinero de dentro de diez años vale menos que el de ahora. Un bono del Estado de EE. UU. paga cerca del ${r} al año casi sin riesgo, así que una acción debería darte más. Cuanto más riesgo, más hay que pedir.`, wL: 'Rentabilidad que pides al año',
    wT: [[7, 'Baja. Solo para los negocios más estables.'], [10, 'Normal para una empresa grande y sólida.'], [99, 'Alta. Adecuada para algo arriesgado o difícil de prever.']],
    chart: 'El dinero que gana la empresa cada año', c1: 'Dinero de ese año', c2: 'Lo que vale hoy para ti', yr: 'Año', now: 'Hoy',
    ansH: n => `Según tú, una acción de ${n} vale`, price: 'Precio de la acción', you: 'Tú', us: 'FreeFlow', neg: 'nada',
    hi: p => `Es un ${p} más de lo que cuesta. Si aciertas, la acción está barata.`, lo: p => `Es un ${p} menos de lo que cuesta. Quienes compran hoy esperan más que tú.`, eq: 'Está muy cerca del precio. El mercado y tú estáis de acuerdo.',
    negS: 'Con estas estimaciones el dinero no cubre ni las deudas. Quienes compran hoy esperan mucho más que tú.',
    bridge: 'De dónde sale tu número', b1: 'Dinero de los próximos diez años', b2: 'Dinero de todos los años siguientes', b3: ['Menos sus deudas, descontada la caja', 'Más su caja, descontadas las deudas'], b4: 'Dividido entre el número de acciones',
    cmp: 'Tus estimaciones y las nuestras', cg: 'Crecimiento al año', cm: 'Margen en cinco años', cw: 'Rentabilidad pedida', cf: 'Valor por acción',
    les: 'Ahora cambia un poco una estimación y mira la respuesta. Esa es la verdadera lección: una valoración es tan buena como sus estimaciones. Los profesionales se equivocan a menudo, y por eso mostramos un rango y no un solo número.',
    full: n => `Ver nuestro análisis completo de ${n} (en inglés)`, caseL: 'Abrir mis estimaciones en el modelo completo (en inglés)', copy: 'Copiar mi resultado', copied: 'Copiado.', noCopy: 'Tu navegador ha bloqueado la copia.',
    share: (n, v, p, u) => `Creo que una acción de ${n} vale ${v}. Cuesta ${p}. ¿Lo haces mejor? ${u}`, note: 'Solo para aprender. No es un consejo de inversión. El crecimiento después del año diez viene de nuestro modelo.',
  },
};
const ST_LOC = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' };
const stL = () => ST_TXT[ST.lang];
const stN = (v, d) => v.toLocaleString(ST_LOC[ST.lang], { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const stPct = (v, d = 0) => stN(v, d).replace('-', '−') + (ST.lang === 'en' ? '%' : '\u00a0%');
const stUsd = (v, d = 2) => ST.lang === 'en' ? '$' + stN(v, d) : stN(v, d) + '\u00a0$';
function stBig(v, plain) {                                   // v in billions; plain = a count, not money
  const W = { en: ['trillion', 'billion', 'million'], fr: ['billions', 'milliards', 'millions'], es: ['billones', 'mil millones', 'millones'] }[ST.lang];
  const [x, w] = v >= 1000 ? [v / 1000, W[0]] : v >= 1 ? [v, W[1]] : [v * 1000, W[2]], n = stN(x, x < 10 ? 1 : 0);
  if (plain) return `${n} ${w}`;
  return ST.lang === 'en' ? `$${n} ${w}` : `${n} ${w} ${ST.lang === 'fr' ? 'de dollars' : 'de dólares'}`;
}
const stOk = c => c && !c.ri && c.m0 >= 0.01 && c.growth && c.shares > 0;
const stCase = c => ({ dg: ST.g / 100 - c.cagr5, m1: ST.m / 100, wacc: ST.w / 100, tg: c.tg });
function stModel(c) {
  const s = stCase(c), i = caseInputs(c, s), w = Math.max(s.wacc, c.tg + 0.01), d = FF_ENGINE.dcf(c.rev, i.growth, c.m0, i.m1, s.wacc, c.tg, c.netdebt, c.shares);
  return { v: d.perShare, ev: d.ev, after: d.pvTv, ten: d.ev - d.pvTv, rows: FF_ENGINE.project(c.rev, i.growth, c.m0, i.m1, c.tg).map(r => ({ ...r, pv: r.fcf / Math.pow(1 + w, r.year - 0.5) })) };
}
function stPickCo(t) { const c = byT(t); ST.t = t; ST.g = 5; ST.m = Math.round(c.m0 * 200) / 2; ST.w = 9; ST.step = 1; }
function stRead() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  let l = q.get('l'); if (!ST_TXT[l]) { try { l = localStorage.getItem('freeflow.lang'); } catch (e) { l = ''; } }
  if (!ST_TXT[l]) l = (navigator.language || 'en').slice(0, 2);
  ST.lang = ST.lang && !ST_TXT[q.get('l')] ? ST.lang : ST_TXT[l] ? l : 'en';
  const c = q.get('t') && byT(q.get('t')); if (stOk(c) && c.t !== ST.t) stPickCo(c.t);
}
function stChips(list) { return list.map(c => `<button type="button" data-st-pick="${escapeHtml(c.t)}"><span>${escapeHtml(shortName(c))}</span><small>${escapeHtml(c.t)}</small></button>`).join(''); }
function stChart(c) {
  const L = stL(), M = stModel(c), pvOn = ST.step >= 4, now = c.rev * c.m0, top = Math.max(now, ...M.rows.map(r => r.fcf), 0.0001);
  const bar = (f, pv, l) => `<div><span style="height:${Math.max(1, Math.max(0, f) / top * 100).toFixed(1)}%">${pv != null && pvOn ? `<i style="height:${Math.min(100, Math.max(0, pv / f * 100)).toFixed(1)}%"></i>` : ''}</span><small>${l}</small></div>`;
  return `<figure class="sv-fig" role="img" aria-label="${L.chart}: ${stBig(now)}, ${L.yr} 10: ${stBig(Math.max(0, M.rows[9].fcf))}"><figcaption>${L.chart}</figcaption><div class="sv-bars">${bar(now, null, L.now)}${ST.step >= 2 ? M.rows.map(r => bar(r.fcf, r.pv, r.year)).join('') : Array.from({ length: 10 }, (_, i) => `<div class="q"><span>?</span><small>${i + 1}</small></div>`).join('')}</div>
    <p><span><i></i>${L.c1}</span>${pvOn ? `<span><i class="g"></i>${L.c2}</span>` : ''}</p></figure>`;
}
const stTip = (T, v) => T.find(([k]) => v < k || (k === 99))[1];
function stHint(k, c) { const L = stL(); return k === 'g' ? stTip(L.gT, ST.g) : k === 'w' ? stTip(L.wT, ST.w) : L.mT[ST.m < c.m0 * 100 - 0.75 ? 0 : ST.m > c.m0 * 100 + 0.75 ? 2 : 1]; }
function stSlider(k, c) {
  const L = stL(), m0 = c.m0 * 100, R = { g: [-10, 40, 0.5], m: [0, Math.max(10, Math.min(75, Math.ceil(m0 * 2.2))), 0.5], w: [5, 15, 0.25] }[k];
  return `<div class="lab-dial sv-dial" style="--z:-9%"><label for="sv-${k}">${L[k + 'L']}</label><output for="sv-${k}" data-st-o="${k}">${stPct(ST[k], ST[k] % 1 ? (ST[k] * 10 % 1 ? 2 : 1) : 0)}</output>
    <input type="range" id="sv-${k}" data-st-d="${k}" min="${R[0]}" max="${R[1]}" step="${R[2]}" value="${ST[k]}"></div>`;
}
function stAnswer(c) {
  const L = stL(), M = stModel(c), n = escapeHtml(shortName(c)), d = c._dcf || c, v = M.v, up = v / c.price - 1, pts = [['you', L.you, v], ['us', L.us, d.fv], ['px', L.price, c.price]].filter(p => p[2] > 0);
  const hi = Math.max(...pts.map(p => p[2])) * 1.08, b3 = c.netdebt >= 0 ? L.b3[0] : L.b3[1], B = x => stBig(Math.abs(x));
  const row = (a, me, us) => `<tr><th scope="row">${a}</th><td>${me}</td><td>${us}</td></tr>`;
  return `<div class="sv-ans"><p>${L.ansH(n)}</p><b data-st-v>${v > 0 ? stUsd(v) : L.neg}</b><p class="sv-vs">${v <= 0 ? L.negS : Math.abs(up) < 0.05 ? L.eq : up > 0 ? L.hi(stPct(up * 100)) : L.lo(stPct(-up * 100))}</p></div>
    <div class="sv-line">${pts.map(([k, l, x]) => `<div class="${k}"><span>${l}</span><i><u style="width:${(x / hi * 100).toFixed(1)}%"></u></i><b>${stUsd(x)}</b></div>`).join('')}</div>
    <div class="sv-two"><div><h3>${L.bridge}</h3><dl><div><dt>${L.b1}</dt><dd>${B(M.ten)}</dd></div><div><dt>${L.b2}</dt><dd>${B(M.after)}</dd></div><div><dt>${b3}</dt><dd>${B(c.netdebt)}</dd></div><div><dt>${L.b4}</dt><dd>${stBig(c.shares, true)}</dd></div></dl></div>
      <div><h3>${L.cmp}</h3><table><thead><tr><th></th><th scope="col">${L.you}</th><th scope="col">${L.us}</th></tr></thead><tbody>${row(L.cg, stPct(ST.g, 1), stPct(c.cagr5 * 100, 1))}${row(L.cm, stPct(ST.m, 1), stPct(c.m1 * 100, 1))}${row(L.cw, stPct(ST.w, 1), stPct(c.wacc * 100, 1))}${row(L.cf, v > 0 ? stUsd(v) : L.neg, d.fv > 0 ? stUsd(d.fv) : L.neg)}</tbody></table></div></div>`;
}
function stBody() {
  const L = stL(), c = byT(ST.t), s = ST.step, n = c ? escapeHtml(shortName(c)) : '';
  const nav = (last) => `<div class="sv-nav"><button type="button" class="btn btn-ghost" data-st-go="${s - 1}">${L.back}</button><button type="button" class="btn btn-violet" data-st-go="${s + 1}">${last ? L.show : L.next}</button></div>`;
  const prog = s < 5 ? `<ol class="sv-prog">${L.steps.map((x, i) => `<li class="${i < s ? 'done' : i === s ? 'on' : ''}"${i === s ? ' aria-current="step"' : ''}><span>${x}</span></li>`).join('')}</ol>` : '';
  if (s === 0 || !c) return `${prog}<div class="card sv-card"><h2 tabindex="-1">${L.pickH}</h2><p>${L.pickP}</p><input type="text" class="scr-input" data-st-find aria-label="${L.find}" placeholder="${L.find}" autocomplete="off"><p class="sv-err" role="status" data-st-err></p><div class="sv-chips" data-st-chips>${stChips(ST_PICKS.map(byT).filter(stOk))}</div></div>`;
  if (s === 5) return `<div class="card sv-card">${`<div data-st-ans>${stAnswer(c)}</div>`}<p class="sv-les">${L.les}</p><div class="sv-three">${['g', 'm', 'w'].map(k => stSlider(k, c)).join('')}</div>
      <div class="sv-nav"><button type="button" class="btn btn-violet" data-st-go="0">${L.again}</button><button type="button" class="btn btn-ghost" data-st-copy>${L.copy}</button><span role="status" data-st-msg></span></div>
      <p class="sv-links"><a href="#/company/${encodeURIComponent(c.t)}">${L.full(n)}</a><a data-st-case href="#/company/${encodeURIComponent(c.t)}?case=${caseEncode(stCase(c))}">${L.caseL}</a></p><p class="tr-note">${L.note}</p></div>`;
  const T = { 1: `<h2 tabindex="-1">${L.cashH(n)}</h2><p>${L.cashP(n, stBig(c.rev), stBig(c.rev * c.m0), stUsd(c.m0 * 100, c.m0 < 0.1 ? 1 : 0))}</p><p>${L.cashP2}</p>`,
    2: `<h2 tabindex="-1">${L.gH}</h2><p>${L.gP(n)}</p>`, 3: `<h2 tabindex="-1">${L.mH}</h2><p>${L.mP(stPct(c.m0 * 100, 1))}</p>`, 4: `<h2 tabindex="-1">${L.wH}</h2><p>${L.wP(stPct(FF_DATA.meta.rf * 100, 1))}</p>` }[s], k = { 2: 'g', 3: 'm', 4: 'w' }[s];
  return `${prog}<div class="card sv-card sv-split"><div>${T}${k ? `${stSlider(k, c)}<p class="sv-hint" data-st-hint role="status">${stHint(k, c)}</p>` : ''}${nav(s === 4)}</div><div data-st-chart>${stChart(c)}</div></div>`;
}
function viewStart() {
  stRead(); const L = stL();
  return `<section class="co-hero sv-top"><div class="wrap" data-nogloss lang="${ST.lang}"><div class="sv-lang pc-ranges" role="group" aria-label="Language">${[['en', 'English'], ['fr', 'Français'], ['es', 'Español']].map(([k, l]) => `<button type="button" class="pc-range${k === ST.lang ? ' on' : ''}" lang="${k}" data-st-l="${k}" aria-pressed="${k === ST.lang}">${l}</button>`).join('')}</div>
      <h1>${L.h1}</h1><p>${L.sub}</p></div></section>
    <section style="padding-top:8px"><div class="wrap" data-st data-nogloss lang="${ST.lang}">${stBody()}</div></section>`;
}
function mountStart(root) {
  const box = root.querySelector('[data-st]'); if (!box) return;
  const fill = () => box.querySelectorAll('[data-st-d]').forEach(i => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%'));
  const url = () => { try { history.replaceState(null, '', `#/start?l=${ST.lang}${ST.t && ST.step ? '&t=' + encodeURIComponent(ST.t) : ''}`); } catch (e) { /* embedded */ } };
  const go = n => { ST.step = n; box.innerHTML = stBody(); fill(); url(); const h = box.querySelector('h2, .sv-ans'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } const y = box.getBoundingClientRect().top; if (y < 60) window.scrollTo({ top: Math.max(0, window.scrollY + y - 90), behavior: 'instant' }); };
  root.querySelectorAll('[data-st-l]').forEach(b => b.addEventListener('click', () => { ST.lang = b.dataset.stL; try { localStorage.setItem('freeflow.lang', ST.lang); } catch (e) { /* private mode */ } url(); renderRoute({ swap: true, keepScroll: true }); }));
  box.addEventListener('input', e => {
    const L = stL(), k = e.target.dataset.stD;
    if (k) {
      const c = byT(ST.t); ST[k] = +e.target.value; fill();
      const t = stPct(ST[k], ST[k] % 1 ? (ST[k] * 10 % 1 ? 2 : 1) : 0); box.querySelector(`[data-st-o="${k}"]`).textContent = t; e.target.setAttribute('aria-valuetext', t);
      const h = box.querySelector('[data-st-hint]'), ch = box.querySelector('[data-st-chart]'), a = box.querySelector('[data-st-ans]'), x = box.querySelector('[data-st-case]');
      if (h) h.textContent = stHint(k, c); if (ch) ch.innerHTML = stChart(c); if (a) a.innerHTML = stAnswer(c); if (x) x.href = `#/company/${encodeURIComponent(c.t)}?case=${caseEncode(stCase(c))}`;
    } else if (e.target.matches('[data-st-find]')) {
      const q = e.target.value.trim(), r = q ? searchCompanies(q, 12) : ST_PICKS.map(byT).filter(stOk);
      box.querySelector('[data-st-chips]').innerHTML = r.length ? stChips(r) : `<p>${L.none}</p>`; box.querySelector('[data-st-err]').textContent = '';
    }
  });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-st-find]')) { const b = box.querySelector('[data-st-pick]'); if (b && e.target.value.trim()) b.click(); } });
  box.addEventListener('click', e => {
    const p = e.target.closest('[data-st-pick]'), g = e.target.closest('[data-st-go]'), L = stL();
    if (p) { const c = byT(p.dataset.stPick); if (!stOk(c)) { box.querySelector('[data-st-err]').textContent = L.bank(shortName(c)); return; } stPickCo(c.t); go(1); }
    else if (g) go(+g.dataset.stGo);
    else if (e.target.closest('[data-st-copy]')) {
      const c = byT(ST.t), v = stModel(c).v, msg = box.querySelector('[data-st-msg]'), no = () => { msg.textContent = L.noCopy; };
      const t = L.share(shortName(c), v > 0 ? stUsd(v) : L.neg, stUsd(c.price), `${CASE_SITE}#/start?l=${ST.lang}&t=${encodeURIComponent(c.t)}`);
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => { msg.textContent = L.copied; }, no); else no();
    }
  });
  fill();
}
/* Homepage: one band that opens the walkthrough with a company already chosen. */
function homeStartHTML() {
  return `<section class="home-band"><div class="wrap"><div class="card sv-home"><div><h2>New to this? Value a company yourself.</h2><p>Three guesses, three minutes. You see how close you land to our number and to the market’s.</p><a class="btn btn-violet" href="#/start">Start the walkthrough</a></div>
    <div><p>Or go straight to one you know</p><div class="sv-chips">${['AAPL', 'NFLX', 'MCD', 'NKE', 'MC', 'SPOT'].map(byT).filter(stOk).map(c => `<a href="#/start?t=${encodeURIComponent(c.t)}"><span>${escapeHtml(shortName(c))}</span><small>${escapeHtml(c.t)}</small></a>`).join('')}</div>
      <p class="sv-lg"><a href="#/start?l=fr" lang="fr">En français</a><a href="#/start?l=es" lang="es">En español</a></p></div></div></div></section>`;
}

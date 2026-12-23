/* Психофитнес: самостоятельная проработка телесного дискомфорта (блок-схема владельца 23.12.2026).
   Открывается кнопкой «Психофитнес» в шапке пути участника. Видео — с Vimeo, финальная песня — с Rutube.
   Ответы сохраняются в браузере (можно продолжить или начать заново) и уходят в таблицу владельца
   через Apps Script (apps_script/psyfitnes.gs). На сайте ответы не показываются: наружу отдаются только
   ник и даты пройденных кругов — они рисуются на пути отдельной точкой. */
(() => {
  // ссылка веб-приложения apps_script/psyfitnes.gs (…/exec). Пусто — всё хранится только в браузере.
  const PF_URL = 'https://script.google.com/macros/s/AKfycbxae0Z8WH1ImTfgTKSRy-34QpqRVYm6sAJZdHi0o-_zE_tvnqNvLFbv3yfEdTCksfd-/exec';
  const VM = id => `https://player.vimeo.com/video/${id}?dnt=1&title=0&byline=0&portrait=0`;
  const RT = 'https://rutube.ru/play/embed/99d95bcccbe904e89f16870d5d312ae5/?p=WiXcjEYWbA9_-tVX7usTBg';
  // g(f, m): слово в женском/мужском роде по полу участника
  const N = {
    start: { n: 1, q: 'Где в теле центр дискомфорта?', hint: 'Запишите, где и как он ощущается в теле', key: 'Центр дискомфорта', btn: 'Записать ответ', next: '1' },
    1: { n: 2, v: VM(1017932382), q: g => `${g('Какая', 'Какой')} ты с этим чувством?`, hint: g => `Что с тобой не так (умственно, физически, социально). Например: с этим чувством в груди я ${g('ничтожная', 'ничтожный')}.`, key: 'Негативное самоопределение', next: '2' },
    2: { n: 3, v: VM(1017932285), q: 'В чём помогает чувство?', key: 'Помощь чувства', next: '31' },
    31: { n: 4, v: VM(1017932146), q: 'Вне зависимости от того, реальная или вымышленная ситуация вам пришла, опишите её. Сколько вам там лет (можно примерно), где вы находитесь и что является причиной того, что у вас рождается дискомфорт?', key: 'Ситуация начала', next: '4' },
    4: { n: 5, v: VM(1017932030), q: 'Хочешь научиться реагировать по-новому?', btns: [['Хочу!', '51'], ['Не, не хочу', 'stop']] },
    51: { n: 6, v: VM(1017931771), q: 'Остаётся дискомфорт?', btns: [['Дискомфорт остаётся', '6'], ['Дискомфорта нет', '7']] },
    // «Да» снова показывает то же видео (на схеме — блоки 6 и 71 по кругу), пока в теле не станет спокойно
    6: { n: 7, v: VM(1017931356), q: 'Есть ли в теле какой-то дискомфорт, который мешает вам искренне простить и глубоко и полно принять и полюбить того человека или ситуацию, благодаря которому вы научились чувствовать себя по-новому?', btns: [['Да (дискомфорт в теле)', '6'], ['Нет (в теле полное спокойствие)', '7']] },
    7: { n: 8, v: VM(1017931654), q: g => `${g('Какой', 'Каким')} вы никогда бы не стали без этого человека или ситуации?`, key: 'Кем стал(а) благодаря', next: '8' },
    8: { n: 9, v: VM(1017931510), q: 'Где в вашем теле центр ресурсного состояния и как оно выглядит?', hint: 'Например: лёгкость в груди. Опишите это чувство как можно подробнее.', key: 'Ресурсный паттерн', next: '9' },
    9: { n: 10, q: 'Как вы решаете себя вести по-новому в жизни с этим новым чувством в теле?', key: 'Ресурсный паттерн 2', next: '10' },
    10: { n: 11, rt: RT, q: 'Круг пройден. Обнимашки!', btns: [['Завершить', 'done']] }
  };
  const TOTAL = 11, LS = 'pf:', QK = 'pf:queue';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  const ev = n => { try { window.PFH && PFH.ev(n) } catch (e) {} };
  // отправка в таблицу: text/plain без CORS-предзапроса; не ушло — лежит в очереди до следующего открытия
  const send = rec => { const q = get(QK, []); q.push(rec); put(QK, q.slice(-200)); flush() };
  let busy = false;
  const flush = async () => {
    if (!PF_URL || busy) return; busy = true;
    try { for (let q = get(QK, []); q.length; q = get(QK, [])) { await fetch(PF_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(q[0]) }); put(QK, get(QK, []).slice(1)) } }
    catch (e) {} finally { busy = false }
  };
  // пройденные круги всех участников: {ник: ['гггг-мм-дд', …]} — из таблицы и из этого браузера
  const DONE = {};
  const addDone = (nick, d) => { (DONE[nick] = DONE[nick] || []).includes(d) || DONE[nick].push(d) };
  Object.keys(localStorage).forEach(k => { if (k.startsWith(LS) && k !== QK) (get(k, {}).done || []).forEach(d => addDone(k.slice(LS.length), d)) });
  const redraw = () => { try { window.PFH && PFH.redraw() } catch (e) {} };
  if (PF_URL) fetch(PF_URL).then(r => r.ok ? r.json() : {}).then(o => { Object.entries(o.done || {}).forEach(([n, ds]) => (ds || []).forEach(d => /^\d{4}-\d\d-\d\d$/.test(d) && addDone(n, d))); redraw() }).catch(() => {});
  const today = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); // по Москве, как эфиры
  window.PF = { done: n => (DONE[n] || []).slice().sort() };

  const css = document.createElement('style');
  css.textContent = `.pf{position:fixed;inset:0;z-index:2147483000;background:rgba(20,20,30,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.pf .pc{position:relative;width:min(640px,100%);max-height:100%;overflow:auto;background:var(--bg,#fbfaf5);color:var(--ink,#2a2a35);border:2px solid var(--ink,#2a2a35);border-radius:18px;padding:18px 18px 20px;font:16px/1.45 Inter,system-ui,sans-serif}
.pf .ph{display:flex;align-items:center;gap:10px;margin:0 0 12px}.pf .ph b{font-size:18px}.pf .ph span{color:var(--mute,#5d5d6c);font-size:14px}
.pf .px{margin-left:auto;flex:none;width:44px;height:44px;border:2px solid var(--ink,#2a2a35);border-radius:50%;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer}
.pf .bar{height:6px;border-radius:3px;background:rgba(0,0,0,.08);margin:0 0 14px;overflow:hidden}.pf .bar i{display:block;height:100%;background:#1D9E75;border-radius:3px}
.pf .vd{position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#111;margin:0 0 14px}.pf .vd iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.pf h3{font-size:17px;margin:0 0 6px}.pf .hn{color:var(--mute,#5d5d6c);font-size:14px;margin:0 0 10px}
.pf textarea{display:block;width:100%;box-sizing:border-box;min-height:110px;padding:10px 12px;border:2px solid var(--ink,#2a2a35);border-radius:12px;background:#fff;color:#2a2a35;font:16px/1.4 Inter,system-ui,sans-serif;resize:vertical}
.pf .er{color:#c0392b;font-size:14px;margin:6px 0 0;min-height:1em}
.pf .bs{display:flex;flex-direction:column;gap:10px;margin:12px 0 0}.pf .bs button,.pf .go{min-height:48px;padding:0 18px;border:2px solid var(--ink,#2a2a35);border-radius:999px;background:#fff;color:#2a2a35;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}
.pf .bs button.pr{background:#b7e4d3}.pf .bk{margin:14px 0 0;border:0;background:none;color:var(--mute,#5d5d6c);font:14px Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:8px 0}
.pf p{margin:0 0 10px}
@media(max-width:600px){.pf{padding:0}.pf .pc{width:100%;height:100%;max-height:none;border:0;border-radius:0}}`;
  document.head.append(css);

  let ov = null, S = null, P = null;
  const key = () => LS + P.name;
  const save = () => { const all = get(key(), {}); all.cur = S; put(key(), all) };
  const g = (f, m) => P.g === 'm' ? m : f;
  const tx = v => typeof v === 'function' ? v(g) : v || '';
  const close = () => { if (!ov) return; ov.remove(); ov = null; document.removeEventListener('keydown', esc) };
  const esc = e => { if (e.key === 'Escape') close() };
  const shell = (title, sub, pc) => {
    if (!ov) { ov = document.createElement('div'); ov.className = 'pf'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Психофитнес'); ov.addEventListener('click', e => { if (e.target === ov) close() }); document.body.append(ov); document.addEventListener('keydown', esc) }
    ov.innerHTML = `<div class="pc"><div class="ph"><b></b><span></span><button class="px" type="button" aria-label="Закрыть">×</button></div>${pc == null ? '' : `<div class="bar"><i style="width:${Math.round(pc * 100)}%"></i></div>`}<div class="pb"></div></div>`;
    ov.querySelector('.ph b').textContent = title; ov.querySelector('.ph span').textContent = sub || '';
    ov.querySelector('.px').onclick = close;
    return ov.querySelector('.pb');
  };
  const btn = (box, label, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.onclick = fn; box.append(b); return b };

  const intro = () => {
    const all = get(key(), {}), cur = all.cur, done = (all.done || []).length;
    const b = shell('Психофитнес', P.name);
    const p = document.createElement('p');
    p.textContent = 'Самостоятельная проработка телесного дискомфорта: короткие видео и вопросы к себе. Ответы видишь только ты и тренеры, на сайте они не появятся.' + (done ? ` Пройдено кругов: ${done}.` : '');
    b.append(p);
    const bs = document.createElement('div'); bs.className = 'bs'; b.append(bs);
    if (cur && N[cur.node]) {
      const q = document.createElement('p'); q.textContent = `Ты ${g('остановилась', 'остановился')} на шаге ${N[cur.node].n} из ${TOTAL}.`; b.insertBefore(q, bs);
      btn(bs, 'Продолжить', () => { ev('продолжить'); step() }, 'pr');
      btn(bs, 'Начать заново', () => { ev('заново'); fresh() });
    } else btn(bs, 'Начать', () => { ev('старт'); fresh() }, 'pr');
  };
  const fresh = () => { S = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), node: 'start', hist: [], ans: {}, t0: new Date().toISOString() }; save(); step() };

  const go = to => {
    const from = S.node;
    if (to === 'stop') { S.node = '4'; save(); return stopped() } // ответы сохранены, продолжит с блока 4
    if (to === 'done') return finish();
    S.hist.push(from); S.node = to; save(); step();
  };
  const step = () => {
    const nd = N[S.node]; if (!nd) return fresh();
    const b = shell('Психофитнес', `шаг ${nd.n} из ${TOTAL}`, (nd.n - 1) / (TOTAL - 1));
    if (nd.v || nd.rt) { const w = document.createElement('div'); w.className = 'vd'; const f = document.createElement('iframe'); f.src = nd.v || nd.rt; f.title = nd.rt ? 'Песня' : 'Видео'; f.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; f.allowFullscreen = true; w.append(f); b.append(w) }
    const h = document.createElement('h3'); h.textContent = tx(nd.q); b.append(h);
    if (nd.hint) { const hn = document.createElement('p'); hn.className = 'hn'; hn.textContent = tx(nd.hint); b.append(hn) }
    const bs = document.createElement('div'); bs.className = 'bs';
    if (nd.key) {
      const ta = document.createElement('textarea'); ta.maxLength = 2000; ta.setAttribute('aria-label', tx(nd.q)); ta.value = S.ans[nd.key] || ''; b.append(ta);
      const er = document.createElement('p'); er.className = 'er'; er.setAttribute('aria-live', 'polite'); b.append(er);
      ta.oninput = () => { er.textContent = ''; S.ans[nd.key] = ta.value; save() };
      btn(bs, nd.btn || 'Отправить ответ', () => {
        const a = ta.value.trim(); if (!a) { er.textContent = 'Напиши ответ, хотя бы пару слов'; ta.focus(); return }
        S.ans[nd.key] = a; send({ nick: P.name, id: S.id, node: S.node, key: nd.key, q: tx(nd.q), a }); go(nd.next);
      }, 'pr');
    } else (nd.btns || []).forEach(([l, to], i) => btn(bs, l, () => {
      if (nd.btns.length > 1) send({ nick: P.name, id: S.id, node: S.node, key: 'выбор', q: tx(nd.q), a: l });
      go(to);
    }, i ? '' : 'pr'));
    b.append(bs);
    if (S.hist.length) btn(b, '← назад', () => { S.node = S.hist.pop(); save(); step() }, 'bk');
    ov.querySelector('.pc').scrollTop = 0;
  };
  const stopped = () => {
    const b = shell('Психофитнес', '');
    const p = document.createElement('p'); p.textContent = 'Хорошо. Ответы сохранены: когда захочешь, продолжишь с этого места.'; b.append(p);
    const bs = document.createElement('div'); bs.className = 'bs'; b.append(bs); btn(bs, 'Закрыть', close, 'pr'); ev('не хочу');
  };
  const finish = () => {
    const d = today(), all = get(key(), {});
    all.done = [...(all.done || []), d]; delete all.cur; put(key(), all); addDone(P.name, d);
    send({ nick: P.name, id: S.id, node: 'done', key: 'круг пройден', q: '', a: d }); ev('круг');
    close(); redraw();
  };
  window.pfOpen = p => { if (!p || !p.name) return; P = p; flush(); const all = get(key(), {}); S = all.cur || null; intro() };
})();

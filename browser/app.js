// Twenty, Business packs: the Crowd. One file, no framework. Plan: plan/build-app.md
(() => {
'use strict';
const BASE = window.TWENTY_BASE || '../';            // export sets this to './'
const WEB = BASE + 'assets/web/', AUD = BASE + 'audio/';
const SZ = window.ASSET_SIZES, SL = window.SLOTS.business, PACKS = window.BUSINESS_PACKS;
const $app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N2 = i => String(i + 1).padStart(2, '0');
const ezh = s => esc(s).replace(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+/g, m => `<span class="zh">${m}</span>`);

// ---------------- state ----------------
const KEY = 'twenty.biz.v1';
const fresh = () => ({ onboarded: false, city: null, voice: 'f', slow: .8, guide: 'show', english: true, size: 1, ambient: true, cities: {} });
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const prog = () => (S.cities[S.city] ||= { said: [], used: {} });
// ?demo=1 seeds the same progress as the wireframes (portfolio + checks)
const Q = new URLSearchParams(location.search);
if (Q.get('demo')) {
  S.onboarded = true; S.city = Q.get('city') === 'shanghai' ? 'shanghai-biz' : Q.get('city') === 'cdmx' ? 'cdmx-biz' : (S.city || 'shanghai-biz');
  const zh = S.city === 'shanghai-biz';
  S.cities[S.city] = { said: [0, 1, 3, 4, 6, 8], used: {
    6: { where: zh ? "Lujiazui, Manager Wang's office" : "Santa Fe, Daniela's office", who: 'host', how: zh ? 'Two hands, a little bow. He smiled and showed me his WeChat code.' : 'She read it properly, then asked about our Monterrey office.', at: Date.now() - 864e5 },
    0: { where: zh ? 'Pudong airport' : 'AICM, Terminal 1', who: 'driver', how: zh ? 'Showed the address. He nodded, said forty minutes.' : 'Said the colonia too. He took Reforma, forty minutes.', at: Date.now() - 2 * 864e5 } } };
  if (Q.get('demo') === '20') S.cities[S.city].said = [...Array(20).keys()];
}

// ---------------- pack helpers ----------------
let P, C, PH, ZH, CX;
const CXS = {
  'shanghai-biz': { name: 'Shanghai', local: '上海', head: 'Shang<br>hai', sub: '<span class="zh">上海</span>', day: 'Lujiazui', where0: 'Lujiazui',
    blurb: "Six people teach your twenty phrases, from the driver at Pudong to the server in Jing'an. Two hands for the card, 您 for the host, and WeChat for everything after.",
    names: { host: 'Manager Wang', colleague: 'Li Na' }, guide: 'Pinyin', poster: n => `Twenty phrases said out loud in Shanghai, ${n} used for real, from Pudong arrivals to a round table in Jing'an.` },
  'cdmx-biz': { name: 'Mexico City', local: 'CDMX', head: 'Mexico<br>City', sub: 'CDMX', day: 'Santa Fe', where0: 'Santa Fe',
    blurb: 'Six people teach your twenty phrases, from the driver at the airport to the waiter in Polanco. Usted until they say tú, ahorita means anything, and dinner is where it gets decided.',
    names: { host: 'Daniela' }, guide: 'Say-it guide', poster: n => `Twenty phrases said out loud in Mexico City, ${n} used for real, from airport arrivals to the tequila toast in Polanco.` },
};
function usePack() {
  P = PACKS[S.city]; C = P.crew; PH = P.phrases; ZH = !!P.py || P.rom === 'pinyin'; CX = CXS[S.city];
  document.body.classList.toggle('es', !ZH);
  document.documentElement.style.setProperty('--zh-scale', S.size);
}
const rom = ph => ph.py || ph.pr;
const eng = r => r[r.length - 1];
const roleShort = c => c.role.split(/,| at /)[0];
const nameOf = k => (CX.names && CX.names[k]) || roleShort(C[k]);
const pron = g => g === 'f' ? ['she', 'her'] : ['he', 'him'];
const crewImg = k => `people/${S.city}-${k}.webp`;
const sceneUrl = i => `${WEB}scenes/${S.city}/${N2(i)}.jpg`;
const met = k => PH.some((p, i) => p.w === k && prog().said.includes(i));
const nextUnsaid = () => { const s = prog().said; for (let i = 0; i < 20; i++) if (!s.includes(i)) return i; return -1; };
const guideOn = () => S.guide === 'show';

// ---------------- seeded random ----------------
let seed = 1; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const seedFrom = str => { seed = 7; for (const ch of str) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647 || 7; R(); };
const pick = a => a[Math.floor(R() * a.length)];
const EXTRAS = Array.from({ length: 30 }, (_, i) => `people/x${String(i + 1).padStart(2, '0')}.webp`);
const FACES_LEFT = new Set(['people/x23.webp']);   // everyone else walks left-to-right

// ---------------- the crowd (DOM, so it can walk) ----------------
// people: walkers drift across; h in px; y = feet line in px from stage top
function crowd({ n, top, height, h0 = 46, h1 = 74, walk = true, op = 1, key = 'c' }) {
  seedFrom(key + S.city);
  const L = [];
  for (let i = 0; i < n; i++) {
    const t = R(), y = top + t * height, h = h0 + (h1 - h0) * t + R() * 8, src = pick(EXTRAS);
    const speed = h * (.32 + R() * .18);           // px per second, scaled by size (depth)
    const dur = (430 * 1.35) / speed, delay = -R() * dur;
    L.push({ y, h, src, dur, delay, rx: `${(R() * 100).toFixed(1)}cqw` });
  }
  L.sort((a, b) => a.y - b.y);
  return L.map(p => `<div class="walker${FACES_LEFT.has(p.src) ? ' flip' : ''}" style="top:${(p.y - p.h).toFixed(0)}px;height:${p.h.toFixed(0)}px;z-index:${Math.round(p.y)};opacity:${op};animation-duration:${p.dur.toFixed(1)}s;animation-delay:${p.delay.toFixed(1)}s;--rx:${p.rx};${walk ? '' : 'animation:none;transform:translateX(var(--rx))'}"><img src="${WEB}${p.src}" alt="" loading="lazy" decoding="async"></div>`).join('');
}
const still = (src, x, yFeet, h, cls = '', extra = '') => `<div class="still ${cls}" style="left:${x};top:${yFeet - h}px;height:${h}px;${extra}"><img src="${WEB}${src}" alt=""></div>`;

// ---------------- audio ----------------
const BED_LUFS = { 'cdmx-biz': { driver: -22.5, desk: -36.4, lobby: -21, host: -25.1, colleague: -24.2, server: -12.8 }, 'shanghai-biz': { driver: -28.1, desk: -40.1, lobby: -31.9, host: -40.2, colleague: -31.2, server: -21.3 } };
const UI_LUFS = { punch: -25.1, stamp: -20, card: -44 };
const gainFor = (lufs, target) => Math.min(1, Math.pow(10, (target - lufs) / 20));
let clip = null, bed = null, bedKey = '';
function stopClip() { if (clip) { clip.pause(); clip.onended = null; clip = null; } document.querySelectorAll('.playing').forEach(e => e.classList.remove('playing')); }
function play(url, el, rate = 1) {
  stopClip();
  const a = new Audio(url); a.playbackRate = rate; a.preservesPitch = true; clip = a;
  if (el) { el.classList.add('playing'); a.onended = () => el.classList.remove('playing'); }
  a.play().catch(() => el && el.classList.remove('playing'));
  return a;
}
const lineUrl = (i, slow) => `${AUD}${S.city}/${N2(i)}${S.voice === 'm' ? 'm' : ''}${slow ? 's' : ''}.mp3`;
const replyUrl = (i, j) => `${AUD}${S.city}/r/${N2(i)}${'ab'[j]}.mp3`;
function playLine(i, slow, el) { play(lineUrl(i, slow), el, slow ? S.slow / .78 : 1); }
function ui(name) { if (!S.ambient && name !== 'punch' && name !== 'stamp') return; const a = new Audio(`${AUD}ui/${name}.mp3`); a.volume = gainFor(UI_LUFS[name], -26) ; a.play().catch(() => {}); }
function setBed(k) {
  const want = S.ambient && k ? `${S.city}/${k}` : '';
  if (want === bedKey) return;
  if (bed) { const b = bed; let v = b.volume; const f = setInterval(() => { v -= .04; if (v <= 0) { clearInterval(f); b.pause(); } else b.volume = v; }, 40); }
  bed = null; bedKey = want;
  if (!want) return;
  const a = new Audio(`${AUD}${S.city}/sfx/${k}.mp3`); a.loop = true; a.volume = 0;
  const target = gainFor(BED_LUFS[S.city][k], -36) * .7;
  a.play().then(() => { let v = 0; const f = setInterval(() => { v = Math.min(target, v + .02); a.volume = v; if (v >= target) clearInterval(f); }, 50); }).catch(() => {});
  bed = a;
}

// ---------------- chrome ----------------
const ICON = {
  back: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  close: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  you: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-4 4-5.5 7-5.5s5.8 1.5 7 5.5"/></svg>',
  play: '<svg class="ico" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
};
const tabs = on => `<nav class="tabs">${[['crowd', 'Crowd'], ['crossing', 'Crossing'], ['twenty', 'Twenty'], ['log', 'Log']].map(([r, t]) => `<a href="#/${r}" class="${r === on ? 'on' : ''}">${t}</a>`).join('')}</nav>`;
const wave = n => { let s = ''; for (let i = 0; i < n; i++) s += `<i style="height:${4 + ((i * 7) % 11)}px"></i>`; return `<span class="wave">${s}</span>`; };
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $app.appendChild(t); setTimeout(() => t.remove(), 1800); }

// ---------------- screens ----------------
const screens = {};

screens.welcome = () => ({ bg: 'var(--yellow)', html: `
  <div class="top label"><span>Twenty</span><span>Business</span></div>
  <div style="padding:30px 22px 0;position:relative;z-index:2">
    <div class="disp" style="font-size:clamp(96px,32vw,140px)">Twen<br>ty</div>
    <p style="font-size:18px;line-height:1.3;margin-top:22px;max-width:15em;text-wrap:balance">Twenty phrases.<br>Taught by the people you'll say them to.</p>
  </div>
  <div class="stage" style="top:52%;height:40%">${crowd({ n: 30, top: 30, height: 230, h0: 54, h1: 96, key: 'welcome' })}</div>
  <div style="margin-top:auto;padding:0 22px calc(24px + env(safe-area-inset-bottom));position:relative;z-index:500"><a class="btn" href="#/trip">Start</a></div>` });

screens.trip = () => ({ bg: 'var(--yellow)', html: `
  <div class="top label"><a href="#/welcome">${ICON.back}</a><span>1 / 2</span></div>
  <div class="scroll" style="padding:18px 22px 0">
    <div class="disp" style="font-size:52px">What kind<br>of trip?</div>
    <a href="#/city" class="card" style="display:block;margin-top:26px;height:210px;background:var(--navy);border-color:var(--navy);position:relative;overflow:hidden;text-decoration:none;color:#fff">
      <div class="disp" style="position:absolute;left:16px;top:14px;font-size:40px">Business</div>
      <div style="position:absolute;left:16px;top:56px;font-size:11px;opacity:.85">Arrive · meet · the room · dinner · leave</div>
      <div class="stage" style="bottom:0;height:120px">${crowd({ n: 9, top: 70, height: 30, h0: 62, h1: 76, key: 'biz' })}</div></a>
    <div class="card" style="margin-top:14px;height:150px;position:relative;overflow:hidden;opacity:.6">
      <div class="disp" style="position:absolute;left:16px;top:14px;font-size:40px">Travel</div>
      <div style="position:absolute;left:16px;top:56px;font-size:11px" class="mute">Cafés, trains, markets, small talk · coming soon</div>
      <div class="stage" style="bottom:0;height:84px">${crowd({ n: 7, top: 50, height: 22, h0: 46, h1: 56, walk: false, key: 'travel' })}</div></div>
  </div>
  <div style="padding:16px 22px calc(24px + env(safe-area-inset-bottom))"><a class="btn" href="#/city">Business →</a></div>` });

screens.city = () => {
  const row = (id, name, zh, lang, blurb) => `<button data-city="${id}" class="card" style="display:block;width:100%;text-align:left;margin-top:14px;padding:14px 16px 16px;${S.city === id ? 'background:var(--ink);color:var(--yellow);border-color:var(--ink)' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="disp" style="font-size:32px">${name} ${zh ? `<span class="zh" style="font-size:20px">${zh}</span>` : ''}</span><span class="label">${lang}</span></div>
      <div style="font-size:12px;line-height:1.45;margin-top:8px;opacity:.85">${ezh(blurb)}</div></button>`;
  return { bg: 'var(--yellow)', html: `
  <div class="top label"><a href="#/trip">${ICON.back}</a><span>2 / 2</span></div>
  <div class="scroll" style="padding:18px 22px 0">
    <div class="disp" style="font-size:52px">Where are<br>you headed?</div>
    ${row('shanghai-biz', 'Shanghai', '上海', 'Mandarin', PACKS['shanghai-biz'].blurb)}
    ${row('cdmx-biz', 'Mexico City', '', 'Spanish', PACKS['cdmx-biz'].blurb)}
    ${['Seoul · Korean', 'São Paulo · Portuguese'].map(s => `<div class="card" style="margin-top:14px;padding:14px 16px;border-style:dashed;background:transparent;opacity:.5;display:flex;justify-content:space-between"><span class="disp" style="font-size:26px">${s.split(' · ')[0]}</span><span class="label">${s.split(' · ')[1]} · soon</span></div>`).join('')}
  </div>
  <div style="padding:16px 22px calc(24px + env(safe-area-inset-bottom))"><button class="btn" id="go" ${S.city ? '' : 'disabled'}>Meet the crowd →</button></div>`,
  mount(el) {
    el.querySelectorAll('[data-city]').forEach(b => b.onclick = () => { S.city = b.dataset.city; save(); render(); });
    el.querySelector('#go').onclick = () => { S.onboarded = true; save(); go('crowd'); };
  } };
};

screens.crowd = () => {
  // the crowd fills whatever height the phone has, above the city name
  const appH = $app.clientHeight || window.innerHeight, stageH = Math.max(300, appH - 62 - 210), k2 = stageH / 430;
  const spots = [[6, 150], [56, 128], [30, 238], [62, 268], [6, 330], [48, 372]];
  const crewHtml = Object.entries(C).map(([k, c], i) => {
    const x = spots[i][0], y = Math.round(spots[i][1] * k2), h = Math.round(104 * Math.min(1.25, k2));
    const [w0, h0] = SZ[crewImg(k)] || [1, 3];
    return `<a class="crewbtn cut" href="#/crew/${k}" style="left:${x}%;top:${y - h}px;height:${h}px;width:${(h * w0 / h0).toFixed(0)}px;z-index:${1000 + i}"><img src="${WEB}${crewImg(k)}" alt="${esc(c.role)}" style="height:100%;display:block"></a><a class="crewtag tag" href="#/crew/${k}" style="left:${x}%;top:${y - 2}px"><span class="zh">${esc(c.k)}</span> · ${esc(roleShort(c))}</a>`;
  }).join('');
  return { bg: 'var(--yellow)', html: `
  <div class="top label"><span>Business · ${CX.name}</span><span style="display:flex;gap:14px;align-items:center"><span>${prog().said.length} / 20</span><a href="#/you" aria-label="You">${ICON.you}</a></span></div>
  <div class="stage" style="top:40px;height:${stageH}px;pointer-events:auto">${crowd({ n: Math.round(36 * k2), top: 70, height: stageH - 100, h0: 44, h1: Math.round(70 * Math.min(1.3, k2)), key: 'home' })}${crewHtml}</div>
  <div style="margin-top:auto;display:flex;align-items:flex-end;gap:14px;padding:0 20px 16px;position:relative;z-index:600">
    <div><div class="disp" style="font-size:62px">${CX.head}</div><div class="disp" style="font-size:34px;margin-top:6px">${CX.sub}</div></div>
    <div style="flex:1;font-size:10.5px;line-height:1.4;padding-bottom:4px">${ezh(CX.blurb)} <a href="#/crew" style="color:inherit;font-weight:800;white-space:nowrap">Meet the crew →</a></div>
  </div>${tabs('crowd')}` };
};

screens.crossing = () => {
  const said = prog().said, used = prog().used, nx = nextUnsaid();
  let circles = '';
  for (let i = 0; i < 20; i++) {
    const row = Math.floor(i / 4), col = row % 2 ? 3 - i % 4 : i % 4;
    const x = 14 + col * 24, y = 30 + row * 92;
    const done = said.includes(i);
    circles += `<a class="circ${i === nx ? ' next' : ''}" href="#/phrase/${i + 1}" style="left:${x}%;top:${y}px;${done ? `background-image:url(${sceneUrl(i)})` : ''}" aria-label="${esc(SL[i].en)}">${done ? '' : i + 1}${used[i] ? '<span class="u">U</span>' : ''}</a>`;
  }
  const n = said.length, all = n === 20;
  return { bg: 'var(--paper)', html: `
  <div style="background:var(--paper);padding:max(18px,env(safe-area-inset-top)) 20px 14px;position:relative;z-index:3">
    <div class="label mute">${CX.name} · ${CX.day}</div>
    <div class="serif" style="font-size:32px;line-height:1.02;margin-top:8px">${all ? 'Twenty said out loud.<br>The crossing is done.' : n ? `${['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'][n]} said out loud.<br>${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'][20 - n]} to go.` : 'Twenty circles.<br>Start at the airport.'}</div>
  </div>
  <div class="scroll hatch" style="position:relative">
    <div style="position:relative;height:${30 + 4 * 92 + 150}px;overflow:hidden">
      <svg style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="none" viewBox="0 0 100 100"><g transform="rotate(-24 50 50)">${Array.from({ length: 9 }, (_, i) => `<rect x="${-30 + i * 17}" y="-10" width="10" height="120" fill="#F6D84A"/>`).join('')}</g></svg>
      ${circles}
    </div>
  </div>
  <div style="position:absolute;left:20px;right:20px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:4;display:flex;justify-content:center">
    ${all ? `<a class="btn" href="#/done" style="width:auto;padding:0 24px">Twenty for twenty →</a>` : `<a class="torn" href="#/phrase/${nx + 1}" style="text-decoration:none;color:inherit;transform:rotate(-2deg);${ZH ? '' : 'font-size:16px'}">next: <span class="zh" style="font-style:normal">${esc(PH[nx].t)}</span></a>`}
  </div>${tabs('crossing')}` };
};

screens.twenty = () => {
  const arcs = { arrive: 'Arrive', meet: 'Meet', room: 'In the room', dinner: 'The dinner', leave: 'Leave' };
  const said = prog().said, used = prog().used; let html = '', last = '';
  PH.forEach((ph, i) => {
    const a = SL[i].arc; if (a !== last) { html += `<div class="sec">${arcs[a]}</div>`; last = a; }
    html += `<a class="li" href="#/phrase/${i + 1}"><span class="n">${N2(i)}</span><span class="o ${used[i] ? 'u' : said.includes(i) ? 'f' : ''}"></span><span class="t"><b class="zh">${esc(ph.t)}</b><span>${guideOn() && ZH ? esc(ph.py) + ' · ' : ''}${esc(ph.en)}</span></span><span class="label mute" style="font-size:9px">${esc(C[ph.w].k)}</span></a>`;
  });
  return { bg: 'var(--paper)', html: `<div class="top label"><span>The Twenty · ${CX.name}</span><span>${said.length} / 20</span></div><div class="scroll" style="padding-bottom:10px">${html}</div>${tabs('twenty')}` };
};

screens.crew = () => {
  const tiles = Object.entries(C).map(([k, c]) => {
    const n = PH.filter(p => p.w === k).length, s = PH.filter((p, j) => p.w === k && prog().said.includes(j)).length, m = met(k);
    return `<a href="#/crew/${k}" style="text-decoration:none;color:inherit;display:block">
      <div style="height:150px;border-radius:36px;${m ? 'background:var(--hi);border:1.5px solid var(--ink)' : 'background:url(&quot;data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%274%27 height=%274%27%3E%3Ccircle cx=%272%27 cy=%272%27 r=%271.3%27 fill=%27%236b6a5c%27/%3E%3C/svg%3E&quot;) #e2e1dc'};display:flex;align-items:flex-end;justify-content:center;overflow:hidden;padding-top:12px" class="${m ? '' : 'ghost'}"><img src="${WEB}${crewImg(k)}" alt="" style="height:128px;display:block"></div>
      <div style="font-size:11px;line-height:1.3;margin-top:8px"><b style="font-size:12px">${esc(roleShort(c))}</b><br>${esc(c.where)}<br><span class="mute">${s} of ${n} said</span></div></a>`;
  }).join('');
  return { bg: 'var(--gray)', html: `
  <div class="top label"><a href="#/crowd">${ICON.back} Crowd</a><span>${Object.keys(C).filter(met).length} / 6 met</span></div>
  <div class="scroll" style="padding:12px 20px 20px">
    <div style="font-size:44px;font-weight:800;font-stretch:80%;line-height:.95;letter-spacing:-.01em">People<br>you've met</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;margin-top:22px">${tiles}</div>
  </div>${tabs('crowd')}` };
};

screens.member = k => {
  const c = C[k]; if (!c) return screens.crew();
  const mine = PH.map((p, i) => [p, i]).filter(([p]) => p.w === k);
  const name = nameOf(k), title = CX.names && CX.names[k] ? c.role.replace(', ' + CX.names[k], '').replace(/^Your client, /, 'Your client, ') : c.role;
  const said = prog().said, used = prog().used;
  return { bg: 'var(--yellow)', bed: k, html: `
  <div class="top label"><a href="#/crowd">${ICON.back} Crowd</a><span>teaches ${mine.length}</span></div>
  <div style="position:relative;height:330px;flex:none">
    <div class="stage" style="top:150px;height:170px">${crowd({ n: 10, top: 90, height: 70, h0: 40, h1: 56, op: .45, key: 'mem' + k })}</div>
    ${still(crewImg(k), '52%', 322, 300, 'cut', 'z-index:400')}
    <div style="position:relative;z-index:500;padding:14px 20px 0;max-width:60%">
      <div class="disp" style="font-size:38px">${esc(name)}</div>
      <div style="font-size:11px;margin-top:6px;line-height:1.4">${esc(title || c.role)}<br><span class="mute">${esc(c.where)}</span></div>
      <div class="bubble" style="margin-top:18px;font-size:13px;max-width:100%">“${esc(c.line)}”</div>
    </div>
  </div>
  <div class="scroll" style="background:var(--paper)">${mine.map(([p, i]) => `<a class="li" href="#/phrase/${i + 1}"><span class="n">${N2(i)}</span><span class="o ${used[i] ? 'u' : said.includes(i) ? 'f' : ''}"></span><span class="t"><b class="zh">${esc(p.t)}</b><span>${esc(p.en)}</span></span></a>`).join('')}</div>${tabs('crowd')}` };
};

screens.phrase = n => {
  const i = n - 1, ph = PH[i]; if (!ph) return screens.crossing();
  const c = C[ph.w], said = prog().said.includes(i), used = prog().used[i];
  const g = S.guide !== 'hide' ? `<small class="gd" style="${S.guide === 'tap' ? 'display:none' : ''}">${esc(rom(ph))}${S.english ? ' · ' + esc(ph.en) : ''}</small>` : (S.english ? `<small>${esc(ph.en)}</small>` : '');
  const rep = (r, j) => `<button class="bubble" data-r="${j}" style="align-self:${j ? 'flex-start' : 'flex-end'};margin-${j ? 'left:10px' : 'right:0'}"><span class="zh mid">${esc(r[0])}</span>${wave(7)}${ZH && S.guide === 'show' ? `<small>${esc(r[1])}</small>` : ''}${S.english ? `<small>${esc(eng(r))}</small>` : ''}</button>`;
  return { bg: 'var(--yellow)', bed: ph.w, html: `
  <div class="top label"><a href="#/crew/${ph.w}">${ICON.back} ${esc(roleShort(c))}</a><span>${N2(i)} / 20 ${used ? '· used' : said ? '· said' : ''}</span></div>
  <div class="stage" style="bottom:62px;height:340px">${crowd({ n: 14, top: 230, height: 90, h0: 40, h1: 58, op: .5, key: 'ph' + i })}</div>
  ${still(crewImg(ph.w), '50%', window.innerHeight - 62 - 8, Math.min(320, window.innerHeight * .4), 'cut', 'z-index:300;position:absolute')}
  <div class="scroll" style="position:relative;z-index:400;padding:6px 18px 140px;display:flex;flex-direction:column;gap:14px">
    <div style="font-size:12px" class="mute">${ezh(ph.scene)}</div>
    <button class="bubble you" id="line" style="align-self:flex-start"><span class="zh big">${esc(ph.t)}</span>${wave(9)}${g}</button>
    ${ph.r.map(rep).join('')}
    ${ph.tip ? `<button class="tag" id="tip" style="align-self:flex-start;font-size:9px;padding:5px 8px;margin-top:4px">ⓘ The line a textbook skips</button>` : ''}
  </div>
  <div class="bar"><span style="display:flex;gap:18px"><button id="hear">${ICON.play} Hear</button><button id="slow">Slow</button></span>${said ? (used ? `<a href="#/practice/${n}">Practice again →</a>` : `<a href="#/used/${n}" style="color:#fff;background:var(--tomato);padding:0 14px;border-radius:20px">Said it for real</a>`) : `<a href="#/practice/${n}">Practice →</a>`}</div>`,
  mount(el) {
    const fig = el.querySelector('.still'), sc = el.querySelector('.scroll');
    if (fig && sc) {   // the crew member stands in the space left under the conversation, never over it
      const last = sc.lastElementChild.getBoundingClientRect(), box = el.getBoundingClientRect(), feet = box.height - 62 - 8;
      const h = Math.max(150, Math.min(320, feet - (last.bottom - box.top) - 6));
      fig.style.height = h + 'px'; fig.style.top = (feet - h) + 'px';
    }
    const line = el.querySelector('#line');
    line.onclick = () => { playLine(i, false, line); if (S.guide === 'tap') { const gd = line.querySelector('.gd'); if (gd) gd.style.display = 'block'; } };
    el.querySelector('#hear').onclick = () => playLine(i, false, line);
    el.querySelector('#slow').onclick = () => playLine(i, true, line);
    el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => play(replyUrl(i, +b.dataset.r), b));
    const tip = el.querySelector('#tip'); if (tip) tip.onclick = () => sheet(`
      <div class="label" style="color:var(--tomato)">The line a textbook skips</div>
      <div class="serif" style="font-size:27px;line-height:1.1;margin:10px 0 12px">${ezh(ph.when)}</div>
      <div style="font-size:14px;line-height:1.55">${ezh(ph.tip)}</div>
      <button class="btn" data-close style="margin-top:20px">Got it</button>`);
    if (!said && !sessionStorage.getItem('heard' + S.city + i)) { sessionStorage.setItem('heard' + S.city + i, 1); setTimeout(() => playLine(i, false, line), 450); }
  } };
};

// practice: two "understand" rounds, then "say it"
screens.practice = n => {
  const i = n - 1, ph = PH[i]; if (!ph) return screens.crossing();
  const c = C[ph.w], pr = pron(c.g);
  seedFrom('opt' + i + Date.now());
  const pool = PH.flatMap((p, j) => j === i ? [] : p.r.map(eng));
  const near = (a, b) => { const x = norm(a), y = norm(b); return x.includes(y) || y.includes(x) || x.split(' ').slice(0, 2).join(' ') === y.split(' ').slice(0, 2).join(' '); };
  const round = r => { const right = eng(ph.r[r]); const opts = [right]; let guard = 0; while (opts.length < 3 && guard++ < 200) { const o = pick(pool); if (!opts.some(x => near(x, o))) opts.push(o); } for (let k = opts.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [opts[k], opts[j]] = [opts[j], opts[k]]; } return { right, opts }; };
  const rounds = [round(0), round(1)];
  return { bg: 'var(--yellow)', bed: ph.w, html: `
  <div class="top label"><a href="#/phrase/${n}">${ICON.close}</a><span id="pstep">Practice · ${N2(i)} · 1 of 3</span></div>
  ${($app.clientHeight || innerHeight) > 740 ? `<div class="stage" style="bottom:0;height:150px;z-index:0">${crowd({ n: 12, top: 70, height: 60, h0: 40, h1: 56, op: .4, key: 'pr' + i })}</div>` : ''}
  <div id="pbody" class="scroll" style="padding:8px 20px 20px;display:flex;flex-direction:column;position:relative;z-index:2"></div>`,
  mount(el) {
    const body = el.querySelector('#pbody'), step = el.querySelector('#pstep');
    const understand = r => {
      step.textContent = `Practice · ${N2(i)} · ${r + 1} of 3`;
      const { right, opts } = rounds[r];
      body.innerHTML = `
        <div style="display:flex;gap:12px;align-items:flex-end;min-height:200px">
          <div class="still cut" style="position:relative;height:190px;flex:none"><img src="${WEB}${crewImg(ph.w)}" alt=""></div>
          <div style="display:flex;flex-direction:column;gap:10px;padding-bottom:24px">
            <div class="bubble you" style="max-width:100%"><span class="zh mid" style="font-weight:700">${esc(ph.t)}</span><small>you say this</small></div>
            <button class="bubble" id="rp" style="max-width:100%;padding-right:16px">${ICON.play}${wave(14).replace('class="wave"', 'class="wave inline"')}<small>${esc(roleShort(c))} replies. Tap to replay.</small></button>
          </div>
        </div>
        <div style="font-size:19px;font-weight:800;margin:18px 0 12px">What did ${pr[0]} say?</div>
        ${opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}
        <div id="reveal" style="font-size:13px;min-height:40px;margin-top:4px"></div>`;
      const rp = body.querySelector('#rp'); rp.onclick = () => play(replyUrl(i, r), rp);
      setTimeout(() => play(replyUrl(i, r), rp), 350);
      body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (b.dataset.o === right) {
          b.classList.add('right'); body.querySelector('#reveal').innerHTML = `<span class="zh" style="font-weight:700;font-size:16px">${esc(ph.r[r][0])}</span>${ZH ? `<div class="mute" style="margin-top:2px">${esc(ph.r[r][1])}</div>` : ''}`;
          body.querySelectorAll('.opt').forEach(x => x.disabled = true);
          setTimeout(() => r === 0 ? understand(1) : say(), 1300);
        } else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); play(replyUrl(i, r), rp); }
      });
    };
    const say = () => {
      step.textContent = `Practice · ${N2(i)} · 3 of 3`;
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      body.innerHTML = `
        <div class="mute" style="font-size:12px">${ezh(ph.scene)}</div>
        <div class="bubble" style="margin-top:14px;align-self:flex-start;font-size:14px">Your turn. Say it to ${pr[1]}.</div>
        <div style="text-align:center;margin-top:34px"><div class="zh" style="font-size:${ZH ? 36 : 28}px;font-weight:900;line-height:1.1">${esc(ph.say || ph.t)}</div><div style="margin-top:8px;font-size:13px">${esc(rom(ph))}</div>
          <button id="ref" class="label" style="margin-top:14px;text-decoration:underline">${ICON.play} hear it first</button></div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:auto;padding-top:30px">
          <div id="heard" style="min-height:44px;text-align:center;font-size:14px;padding:0 10px"></div>
          <button class="mic" id="mic" aria-label="Hold to speak"></button>
          <div class="label" id="miclab">${SR ? 'Hold to speak' : 'Hold to record'}</div>
          <button class="label mute" id="honor" style="text-decoration:underline;margin-top:6px">I said it out loud →</button>
        </div>`;
      body.querySelector('#ref').onclick = () => playLine(i, false, null);
      body.querySelector('#honor').onclick = () => punch(i);
      const mic = body.querySelector('#mic'), heard = body.querySelector('#heard'), lab = body.querySelector('#miclab');
      let rec = null, chunks = [], media = null;
      const start = async e => {
        e.preventDefault(); stopClip(); mic.classList.add('on'); heard.textContent = '';
        if (SR) {
          rec = new SR(); rec.lang = P.lang; rec.interimResults = true; rec.maxAlternatives = 3;
          let best = '';
          rec.onresult = ev => { best = [...ev.results].map(r => r[0].transcript).join(''); heard.innerHTML = `<span class="zh">${esc(best)}</span>`; };
          rec.onerror = ev => { lab.textContent = ev.error === 'not-allowed' ? 'Mic blocked: use "I said it"' : 'Try again'; };
          rec.onend = () => { mic.classList.remove('on'); if (best) judge(best); };
          try { rec.start(); } catch (err) {}
        } else if (navigator.mediaDevices) {
          try { media = await navigator.mediaDevices.getUserMedia({ audio: true }); const mr = new MediaRecorder(media); chunks = []; mr.ondataavailable = d => chunks.push(d.data); mr.onstop = () => { media.getTracks().forEach(t => t.stop()); const url = URL.createObjectURL(new Blob(chunks)); heard.innerHTML = `<button class="label" id="pb" style="text-decoration:underline">${ICON.play} play yours</button> · <button class="label" id="pr" style="text-decoration:underline">${ICON.play} theirs</button><div style="margin-top:10px"><button class="btn" id="ok" style="height:42px">Sounded right · punch it</button></div>`; heard.querySelector('#pb').onclick = () => play(url); heard.querySelector('#pr').onclick = () => playLine(i, false); heard.querySelector('#ok').onclick = () => punch(i); }; mr.start(); rec = mr; } catch (err) { lab.textContent = 'No mic: use "I said it"'; mic.classList.remove('on'); }
        }
      };
      const stop = () => { if (!rec) return; try { rec.stop(); } catch (e) {} rec = null; if (!SR) mic.classList.remove('on'); };
      mic.addEventListener('pointerdown', start); mic.addEventListener('pointerup', stop); mic.addEventListener('pointerleave', stop); mic.addEventListener('pointercancel', stop);
      const judge = said => {
        const score = similarity(said, ph.say || ph.t);
        if (score >= .6) { heard.innerHTML = `<b>Got it.</b> <span class="zh">${esc(said)}</span>`; setTimeout(() => punch(i), 900); }
        else heard.innerHTML = `Close. I heard <span class="zh">“${esc(said)}”</span>. Hold and try again, or tap "I said it".`;
      };
    };
    understand(0);
  } };
};
function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
function similarity(a, b) {
  a = norm(a); b = norm(b);
  if (/[一-鿿]/.test(b)) { a = a.replace(/\s/g, ''); b = b.replace(/\s/g, ''); const set = [...b]; let hit = 0; for (const ch of set) if (a.includes(ch)) hit++; return hit / set.length; }
  const bw = b.split(' '), aw = new Set(a.split(' ')); return bw.filter(w => aw.has(w) || [...aw].some(x => x.length > 3 && (x.startsWith(w.slice(0, 4)) || w.startsWith(x.slice(0, 4))))).length / bw.length;
}
function punch(i) { const s = prog().said; if (!s.includes(i)) s.push(i); save(); go('punched/' + (i + 1)); }

screens.punched = n => {
  const i = n - 1, said = prog().said, nx = nextUnsaid();
  return { bg: 'var(--yellow)', html: `
  <div class="top label"><span></span><span>${said.length} / 20</span></div>
  <div style="padding:20px 28px 0;position:relative;z-index:500">
    <div class="tc"><div class="label" style="display:flex;justify-content:space-between"><span>Time card</span><span>${CX.name}</span></div>
      <div class="g">${Array.from({ length: 20 }, (_, j) => `<div class="s ${said.includes(j) ? 'p' : ''} ${j === i ? 'new' : ''}"><span>${j + 1}</span></div>`).join('')}</div></div>
    <div class="disp" style="font-size:72px;margin-top:34px">Punched.</div>
    <div style="font-size:14px;margin-top:8px"><span class="zh" style="font-weight:700">${esc(PH[i].t)}</span> · ${esc(PH[i].en)}</div>
    <div style="font-size:12px;margin-top:14px" class="mute">Say it for real out there, then stamp it on the phrase.</div>
  </div>
  <div class="stage" style="bottom:0;height:300px">${crowd({ n: 26, top: 120, height: 140, h0: 56, h1: 90, key: 'punch' })}</div>
  <div style="margin-top:auto;padding:0 22px calc(24px + env(safe-area-inset-bottom));position:relative;z-index:900;display:flex;gap:10px">
    <a class="btn ghost" href="#/crossing" style="background:var(--yellow)">Crossing</a>
    ${nx >= 0 ? `<a class="btn" href="#/phrase/${nx + 1}">Next phrase →</a>` : `<a class="btn" href="#/done">Twenty for twenty →</a>`}
  </div>`, mount() { setTimeout(() => ui('punch'), 380); } };
};

screens.used = n => {
  const i = n - 1, ph = PH[i]; if (!ph) return screens.crossing();
  const prev = prog().used[i] || {};
  let who = prev.who || ph.w;
  return { bg: 'var(--paper)', html: `
  <div class="top label"><a href="#/phrase/${n}">${ICON.close}</a><span>${N2(i)} · said it for real</span></div>
  <div class="scroll" style="padding:10px 20px 20px;position:relative">
    <div class="zh" style="font-size:${ZH ? 32 : 28}px;font-weight:900;line-height:1.1;max-width:60%">${esc(ph.t)}</div>
    <div style="margin-top:6px;font-size:13px">${esc(ph.en)}</div>
    <div id="stampSlot" style="position:absolute;right:18px;top:30px;height:80px"></div>
    <label class="card" style="display:block;margin-top:34px;padding:12px 14px"><div class="label mute">Where</div><input class="f" id="where" value="${esc(prev.where || C[ph.w].where)}"></label>
    <div class="card" style="margin-top:12px;padding:12px 14px"><div class="label mute">Who</div><div style="display:flex;gap:7px;margin-top:8px;flex-wrap:wrap">${Object.entries(C).map(([k, c]) => `<button class="chip zh ${k === who ? 'on' : ''}" data-who="${k}" title="${esc(c.role)}">${esc(c.k)}</button>`).join('')}<button class="chip ${who === 'other' ? 'on' : ''}" data-who="other" style="width:auto;padding:0 12px;border-radius:19px;font-size:11px">someone else</button></div></div>
    <label class="card" style="display:block;margin-top:12px;padding:12px 14px"><div class="label mute">How it went</div><textarea class="f serif" id="how" rows="3" style="font-size:19px" placeholder="One line. What did they say back?">${esc(prev.how || '')}</textarea></label>
  </div>
  <div style="padding:12px 20px calc(22px + env(safe-area-inset-bottom))"><button class="btn red" id="stampIt">${prev.at ? 'Update the stamp' : 'Stamp it'}</button></div>`,
  mount(el) {
    el.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { who = b.dataset.who; el.querySelectorAll('[data-who]').forEach(x => x.classList.toggle('on', x === b)); });
    if (prev.at) el.querySelector('#stampSlot').innerHTML = stampHtml(prev.at, false);
    el.querySelector('#stampIt').onclick = () => {
      prog().used[i] = { where: el.querySelector('#where').value.trim(), who, how: el.querySelector('#how').value.trim(), at: prev.at || Date.now() };
      if (!prog().said.includes(i)) prog().said.push(i);
      save(); el.querySelector('#stampSlot').innerHTML = stampHtml(prog().used[i].at, true); ui('stamp');
      setTimeout(() => go('log'), 1300);
    };
  } };
};
const fmtDate = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const stampHtml = (t, land) => `<div class="stamp ${land ? 'land' : ''}" style="font-size:38px;transform:rotate(-9deg)">Used<div style="font-size:10px;letter-spacing:.1em">${CX.name} · ${fmtDate(t)}</div></div>`;

screens.log = () => {
  const used = Object.entries(prog().used).sort((a, b) => b[1].at - a[1].at);
  const practiced = prog().said.filter(i => !prog().used[i]);
  const words = ['No moments', 'One moment', 'Two moments', 'Three moments', 'Four moments', 'Five moments', 'Six moments', 'Seven moments', 'Eight moments', 'Nine moments', 'Ten moments'];
  const entry = ([i, u]) => { i = +i; const ph = PH[i]; return `<a href="#/used/${i + 1}" style="display:flex;gap:14px;padding:12px 20px;text-decoration:none;color:inherit;border-top:1px solid var(--rule)">
    <div style="width:64px;height:64px;border-radius:50%;flex:none;border:1.5px solid var(--ink);background:url(${sceneUrl(i)}) center/cover"></div>
    <div style="flex:1;min-width:0"><div class="label mute" style="font-size:9px">${new Date(u.at).toLocaleDateString('en-US', { weekday: 'short' })} · ${esc(u.where)}</div><div class="zh" style="font-size:16px;font-weight:700;margin-top:3px">${esc(ph.t)}</div>${u.how ? `<div class="serif" style="font-size:16px;line-height:1.2;margin-top:2px">${esc(u.how)}</div>` : ''}<div class="mute" style="font-size:10px;margin-top:3px">${u.who === 'other' ? 'with someone else' : C[u.who] ? 'with ' + esc(CX.names && CX.names[u.who] ? CX.names[u.who] : 'the ' + roleShort(C[u.who]).toLowerCase()) : ''}</div></div>
    <div class="stamp" style="font-size:12px;padding:2px 6px;transform:rotate(-8deg);height:fit-content">Used</div></a>`; };
  return { bg: 'var(--paper)', html: `
  <div class="top label"><span>Log</span><span>${CX.name}</span></div>
  <div class="scroll">
    <div style="padding:10px 20px 16px"><div class="disp" style="font-size:46px">${used.length > 10 ? used.length + ' moments' : words[used.length]}</div><div class="serif" style="font-size:30px">${used.length ? 'so far' : 'yet. Say one for real, then stamp it.'}</div></div>
    ${used.map(entry).join('')}
    ${practiced.length ? `<div class="sec mute" style="margin-top:10px">Practiced, not used yet</div>${practiced.map(i => `<a class="li" href="#/phrase/${i + 1}"><span class="o f"></span><span class="t"><b class="zh">${esc(PH[i].t)}</b><span>${esc(PH[i].en)}</span></span><span class="label" style="font-size:9px;color:var(--tomato)">stamp →</span></a>`).join('')}` : ''}
  </div>${tabs('log')}` };
};

screens.you = () => {
  const seg = (key, opts) => `<span class="seg">${opts.map(([v, l]) => `<button data-k="${key}" data-v="${v}" class="${String(S[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</span>`;
  return { bg: 'var(--paper)', html: `
  <div class="top label"><a href="#/crowd">${ICON.back}</a><span>You</span></div>
  <div class="scroll" style="padding:4px 20px 30px">
    <div class="disp" style="font-size:46px;margin-bottom:16px">You</div>
    <div class="row"><span>Your voice</span>${seg('voice', [['f', 'Her'], ['m', 'Him']])}</div>
    <div class="row"><span>Slow speed</span>${seg('slow', [[.7, '0.7'], [.8, '0.8'], [.9, '0.9']])}</div>
    <div class="row"><span>${CX.guide}</span>${seg('guide', [['show', 'Show'], ['tap', 'Tap'], ['hide', 'Hide']])}</div>
    <div class="row"><span>English</span>${seg('english', [[true, 'Show'], [false, 'Hide']])}</div>
    <div class="row"><span>Phrase size</span>${seg('size', [[1, 'A'], [1.15, 'A+'], [1.3, 'A++']])}</div>
    <div class="row"><span>Ambient sound</span>${seg('ambient', [[true, 'On'], [false, 'Off']])}</div>
    <div class="row"><span>City</span><span class="seg"><button data-city="shanghai-biz" class="${S.city === 'shanghai-biz' ? 'on' : ''}">Shanghai</button><button data-city="cdmx-biz" class="${S.city === 'cdmx-biz' ? 'on' : ''}">Mexico City</button></span></div>
    <div class="row" style="border-bottom:1px solid var(--rule)"><span>Progress in ${CX.name}</span><button class="label" id="reset" style="color:var(--tomato)">Start over</button></div>
    <p class="mute" style="font-size:10px;margin-top:20px;line-height:1.5">Voices and sounds by ElevenLabs. Photos generated with Seedream. Progress stays on this device.</p>
  </div>`,
  mount(el) {
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v; S[k] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v; save(); usePack(); render(); if (k === 'voice') playLine(0, false); });
    el.querySelectorAll('[data-city]').forEach(b => b.onclick = () => { S.city = b.dataset.city; save(); usePack(); render(); });
    const r = el.querySelector('#reset'); r.onclick = () => { if (r.dataset.armed) { S.cities[S.city] = { said: [], used: {} }; save(); toast('Fresh start in ' + CX.name); go('crowd'); } else { r.dataset.armed = 1; r.textContent = 'Tap again to erase'; setTimeout(() => { if (r.isConnected) { delete r.dataset.armed; r.textContent = 'Start over'; } }, 3000); } };
  } };
};

screens.done = () => {
  const crewKeys = ['driver', 'desk', 'lobby', 'host', 'colleague', 'server'];
  const people = crewKeys.map(crewImg).concat(EXTRAS.slice(0, 13)); people.splice(9, 0, 'people/you-' + (S.voice === 'm' ? 'm' : 'f') + '.webp');
  const nUsed = Object.keys(prog().used).length;
  const grid = people.map((src, j) => { const col = j % 5, row = Math.floor(j / 5); return `<div class="still ${src.includes('you-') ? 'youfig' : ''}" style="left:${4 + col * 19 + (row % 2) * 4}%;top:${row * 92}px;height:88px"><img src="${WEB}${src}" alt=""></div>`; }).join('');
  return { bg: 'var(--yellow)', html: `
  <style>.youfig img{filter:brightness(0) invert(1) sepia(1) saturate(4) hue-rotate(10deg) brightness(1.05) drop-shadow(1.4px 0 0 #161616) drop-shadow(-1.4px 0 0 #161616) drop-shadow(0 1.4px 0 #161616) drop-shadow(0 -1.4px 0 #161616)}</style>
  <div class="top label"><a href="#/crossing">${ICON.back}</a><span>${prog().said.length} / 20</span></div>
  <div style="padding:6px 20px 0;display:flex;justify-content:space-between;align-items:flex-start"><div class="disp" style="font-size:60px">Twenty<br>for<br>twenty</div><div class="disp ${ZH ? 'zh' : ''}" style="font-size:34px">${CX.local}</div></div>
  <div style="position:relative;height:380px;margin-top:16px;flex:none">${grid}</div>
  <div style="margin-top:auto;padding:0 20px calc(22px + env(safe-area-inset-bottom));display:flex;gap:14px;align-items:flex-end">
    <div style="flex:1;font-size:10px;line-height:1.45">${esc(CX.poster(nUsed))}</div>
    <button class="btn ghost" id="save" style="width:auto;padding:0 18px;height:44px;font-size:11px">Save poster</button></div>`,
  mount(el) { el.querySelector('#save').onclick = () => savePoster(people, nUsed); } };
};
async function savePoster(people, nUsed) {
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#F6E46B'; g.fillRect(0, 0, W, H);
  await document.fonts.ready;
  g.fillStyle = '#161616'; g.textBaseline = 'top'; g.font = '900 230px Archivo';
  // canvas ignores font-stretch in most browsers: squeeze to the condensed width by hand
  const sx = Math.min(1, 640 / g.measureText('TWENTY').width); g.save(); g.scale(sx, 1);
  ['TWENTY', 'FOR', 'TWENTY'].forEach((t, j) => g.fillText(t, 70 / sx, 90 + j * 205)); g.restore();
  g.font = `900 96px ${ZH ? "'Noto Sans SC'" : 'Archivo'}`; g.textAlign = 'right'; g.fillText(CX.local, W - 70, 300); g.textAlign = 'left';
  const load = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = WEB + src; });
  for (let j = 0; j < people.length; j++) {
    const im = await load(people[j]); if (!im) continue;
    const col = j % 5, row = Math.floor(j / 5), h = 250, w = h * im.width / im.height, x = 60 + col * 200 + (row % 2) * 40, y = 720 + row * 248;
    if (people[j].includes('you-')) {
      const o = document.createElement('canvas'); o.width = w + 8; o.height = h + 8; const og = o.getContext('2d');
      for (const [dx, dy] of [[0, 0], [8, 0], [0, 8], [8, 8], [4, 0], [0, 4], [8, 4], [4, 8]]) og.drawImage(im, dx, dy, w, h);
      og.globalCompositeOperation = 'source-in'; og.fillStyle = '#161616'; og.fillRect(0, 0, o.width, o.height);
      og.globalCompositeOperation = 'source-over';
      const y2 = document.createElement('canvas'); y2.width = w; y2.height = h; const yg = y2.getContext('2d'); yg.drawImage(im, 0, 0, w, h); yg.globalCompositeOperation = 'source-in'; yg.fillStyle = '#FFF27A'; yg.fillRect(0, 0, w, h);
      og.drawImage(y2, 4, 4); g.drawImage(o, x - 4, y - 4);
    } else g.drawImage(im, x, y, w, h);
  }
  g.font = '500 30px Archivo'; g.fillStyle = '#161616';
  const words = CX.poster(nUsed).split(' '); let line = '', ly = 1770;
  for (const w of words) { if (g.measureText(line + w).width > 640) { g.fillText(line, 70, ly); ly += 40; line = ''; } line += w + ' '; } g.fillText(line, 70, ly);
  g.font = '800 26px Archivo'; g.textAlign = 'right'; g.fillText('TWENTY · BUSINESS', W - 70, 1770);
  cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `twenty-for-twenty-${S.city}.webp`; a.click(); toast('Poster saved'); });
}

// ---------------- sheet ----------------
function sheet(inner) {
  const w = document.createElement('div'); w.className = 'sheet-wrap';
  w.innerHTML = `<div class="scrim" data-close></div><div class="sheet"><div class="grab"></div>${inner}</div>`;
  w.addEventListener('click', e => { if (e.target.closest('[data-close]')) w.remove(); });
  $app.appendChild(w);
}

// ---------------- router ----------------
function go(r) { location.hash = '#/' + r; }
function render() {
  const [route, arg] = location.hash.replace(/^#\/?/, '').split('/');
  if (!S.onboarded && !['welcome', 'trip', 'city'].includes(route)) return go('welcome');
  if (S.onboarded && !S.city) return go('city');
  if (S.city) usePack();
  const map = { welcome: screens.welcome, trip: screens.trip, city: screens.city, crowd: screens.crowd, crossing: screens.crossing, twenty: screens.twenty, log: screens.log, crew: arg ? () => screens.member(arg) : screens.crew, phrase: () => screens.phrase(+arg), practice: () => screens.practice(+arg), punched: () => screens.punched(+arg), used: () => screens.used(+arg), you: screens.you, done: screens.done };
  const fn = map[route]; if (!fn) return go(S.onboarded ? 'crowd' : 'welcome');
  stopClip();
  const s = fn();
  $app.innerHTML = `<section class="scr" style="background:${s.bg}">${s.html}</section>`;
  $app.style.background = s.bg;
  document.querySelector('meta[name=theme-color]').content = s.bg.includes('paper') ? '#F7F5F0' : s.bg.includes('gray') ? '#EDEDEA' : '#F6E46B';
  curBed = s.bed || ''; setBed(curBed);
  if (s.mount) s.mount($app.firstElementChild);
}
addEventListener('hashchange', render);
let curBed = '';
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopClip(); setBed(''); } else setBed(curBed); });   // resume the room sound, keep the screen (and any practice round) as it was
let lastSize = innerWidth + 'x' + innerHeight, rT;
addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => {   // re-lay out figures on rotate / window resize, but never restart a practice or a stamp sheet
  const sz = innerWidth + 'x' + innerHeight; if (sz === lastSize) return; lastSize = sz;
  const route = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (!['practice', 'used'].includes(route) && !document.querySelector('.sheet')) render();
}, 250); });
if (!location.hash) location.hash = S.onboarded ? '#/crowd' : '#/welcome'; else render();
})();

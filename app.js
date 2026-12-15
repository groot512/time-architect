/* 시간의 설계자 · The Time Architect — MVP (local-first PWA) */
'use strict';
const D = TA_DATA;
const KEY = 'time-architect.v1';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
function mondayOf(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); const w = (x.getDay() + 6) % 7; x.setDate(x.getDate() - w); return ymd(x); }
function addDays(s, n) { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
const todayIdx = () => (new Date().getDay() + 6) % 7;
const fmtDate = (s) => { const d = parseYmd(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${D.days[(d.getDay() + 6) % 7]})`; };
const catLabel = (c) => D.cats[c]?.label || c;

/* ---------- state ---------- */
function fresh() {
  return {
    v: 1, createdAt: new Date().toISOString(),
    profile: { name: '', weeklyHours: 6, energy: 'pm', interests: [], values: [], answers: {}, onboarded: false },
    manifesto: { text: '', versions: [] },
    weeks: {}, inquiries: [], experiences: [], checkins: [], gatherInterest: [], gatherIdeas: [],
    diag: [],
    share: { profile: { name: '', intro: '', teach: [], learn: [], contact: '' }, sessions: [], sentCount: 0 },
    wallet: { tx: [{ id: 'welcome', kind: 'time', amt: 3, dir: 'in', who: '시간의 설계자', memo: '환영 시간', src: 'welcome', at: new Date().toISOString() }], tokens: [] },
    settings: { ai: { base: 'https://openrouter.ai/api/v1', model: 'openrouter/auto', key: '' } }
  };
}
const store = (() => { try { localStorage.setItem('__ta', '1'); localStorage.removeItem('__ta'); return localStorage; } catch { const m = {}; return { memory: true, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; } })();
let S;
try { S = JSON.parse(store.getItem(KEY)) || fresh(); } catch { S = fresh(); }
S = Object.assign(fresh(), S);
function save() { try { store.setItem(KEY, JSON.stringify(S)); } catch { toast('저장 공간이 부족해 기록을 저장하지 못했어요'); } if (typeof cloudQueue === 'function') cloudQueue(); }
const ui = { weekOffset: 0, ob: null, chat: {}, filter: 'all' };

function week(key) { if (!S.weeks[key]) S.weeks[key] = { free: {}, plans: [] }; return S.weeks[key]; }
const curWeekKey = () => addDays(mondayOf(), ui.weekOffset * 7);
const thisWeek = () => mondayOf();
const inWeek = (dateStr, wk) => dateStr >= wk && dateStr <= addDays(wk, 6);
const aiReady = () => !!S.settings.ai.key;

/* ---------- ui helpers ---------- */
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }
function openModal(html) { $('modal-root').innerHTML = `<div class="modal-bg" onmousedown="this.dataset.down=event.target===this?'1':''" onclick="if(event.target===this&&this.dataset.down)closeModal()"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`; const f = $('modal-root').querySelector('input,textarea'); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { $('modal-root').innerHTML = ''; }
function chip(group, label, on, cls = '') { return `<span class="chip ${cls} ${on ? 'on' : ''}" data-group="${group}" data-v="${esc(label)}" onclick="this.classList.toggle('on')">${esc(label)}</span>`; }
function radioChip(group, value, label, on) { return `<span class="chip ${on ? 'on' : ''}" data-group="${group}" data-v="${esc(value)}" onclick="pickOne(this)">${esc(label)}</span>`; }
function pickOne(el) { document.querySelectorAll(`[data-group="${el.dataset.group}"]`).forEach((x) => x.classList.remove('on')); el.classList.add('on'); }
const picked = (group) => [...document.querySelectorAll(`[data-group="${group}"].on`)].map((x) => x.dataset.v);
const val = (id) => ($(id)?.value ?? '').trim();
const CRISIS = /(죽고\s*싶|자살|사라지고\s*싶|자해|살기\s*싫|끝내고\s*싶)/;
function crisisCheck(text) { if (CRISIS.test(text || '')) { openModal(helpHtml(true)); return true; } return false; }
function helpHtml(fromCheck) {
  return `<h2>혼자 견디지 않아도 괜찮아요</h2>
  <p class="muted">${fromCheck ? '방금 적어 주신 말이 마음에 남아요. ' : ''}이 서비스와 AI는 전문적인 도움을 대신할 수 없어요. 지금 힘들다면 아래 번호로 바로 이야기할 수 있어요.</p>
  <ul class="list">${D.helplines.map((h) => `<li class="item"><span><b>${h.n}</b><br><span class="small muted">${h.d}</span></span><a class="btn sm" href="tel:${h.v}">${h.v}</a></li>`).join('')}</ul>
  <p class="tiny muted">긴급한 위험이 있다면 112 또는 119에 연락하세요.</p>
  <div class="row mt16" style="justify-content:flex-end"><button class="btn ghost" onclick="closeModal()">닫기</button></div>`;
}

const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  direction: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  time: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  explore: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  reflect: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/>',
  worldview: '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="17" r="2.5"/><path d="M8 8l3 7M16 8l-3 7M8.5 7h7"/>',
  together: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 2 6 5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
const ico = (k) => `<svg class="ico" viewBox="0 0 24 24">${ICONS[k]}</svg>`;
const NAV = [
  ['home', '오늘'], ['direction', '나의 방향'], ['diagnose', '나다움 진단'], ['time', '나의 시간'], ['explore', '탐구 노트'], ['reflect', '경험·성찰'],
  ['worldview', '나의 세계관'], ['together', '관계·나눔'], ['wallet', '가치 지갑'], ['vision', '비전'], ['settings', '설정·원칙']
];
ICONS.diagnose = '<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7v5l3 2"/><path d="M17 3l4 0 0 4"/>';
ICONS.wallet = '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M7 6l8-3 2 3"/>';
ICONS.methods = ICONS.explore;
ICONS.vision = '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>';
function go(v) { location.hash = '#/' + v; }

/* ---------- router ---------- */
function route() { const p = (location.hash || '#/home').replace(/^#\//, '').split('/'); return { v: p[0] || 'home', id: p[1] }; }
function render() {
  const r = route();
  const welcome = r.v === 'home' && !hasLocalData() && !S._started;
  const navOn = r.v === 'more' ? 'more' : r.v;
  $('side').innerHTML = `<div class="brand"><img src="icon.svg" alt=""><div><b>시간의 설계자</b><small>THE TIME ARCHITECT</small></div></div>` +
    NAV.map(([k, l], i) => (i === 6 ? '<div class="sep"></div>' : '') + `<a href="#/${k}" class="${navOn === k ? 'on' : ''}">${ico(k)}${l}</a>`).join('') +
    `<div class="foot"><div style="margin-bottom:10px">${accountChip(false)}</div>AI는 제안하고, 선택은 당신이 합니다.<br>${cloud.user ? '기록은 내 계정에 저장됩니다.' : '로그인 전 기록은 이 기기에만 저장됩니다.'}</div>`;
  const mob = [['home', '오늘'], ['time', '시간'], ['explore', '탐구'], ['reflect', '성찰'], ['more', '전체']];
  const moreOn = !['home', 'time', 'explore', 'reflect'].includes(r.v);
  $('bottom').innerHTML = mob.map(([k, l]) => `<a href="#/${k}" class="${(k === 'more' ? moreOn : navOn === k) ? 'on' : ''}">${ico(k)}${l}</a>`).join('');
  const tr = $('topRight'); if (tr) tr.innerHTML = accountChip(true);
  const views = { home: vHome, direction: vDirection, time: vTime, explore: vExplore, reflect: vReflect, worldview: vWorldview, together: vTogether, settings: vSettings, more: vMore,
    diagnose: vDiagnose, wallet: vWallet, vision: vVision, methods: vMethods, circle: vCircle, cards: vCards, s: vShared };
  if (r.v !== 'diagnose') ui.diagResult = null;
  if (r.v !== 'circle' && typeof stopCircle === 'function') stopCircle();
  $('view').innerHTML = (store.memory ? '<p class="notice" style="margin:0 0 16px">이 브라우저 환경에서는 저장소가 차단되어 있어 새로고침하면 기록이 사라져요. 일반 브라우저 창에서 열어 주세요.</p>' : '') + (welcome ? vWelcome() : (views[r.v] || vHome)(r.id));
  document.body.classList.toggle('is-welcome', welcome);
  const rk = location.hash; if (ui.lastRoute !== rk) { window.scrollTo(0, 0); ui.lastRoute = rk; }
  if (r.v === 'reflect' && r.id) { const c = $('chatbox'); if (c) c.scrollTop = c.scrollHeight; }
}
window.addEventListener('hashchange', render);

/* ---------- home ---------- */
function loopStatus() {
  const wk = thisWeek(), w = week(wk);
  const exps = S.experiences.filter((e) => inWeek(e.date, wk));
  const s = {
    discover: S.profile.onboarded || S.inquiries.some((q) => inWeek(q.createdAt.slice(0, 10), wk)),
    design: w.plans.length > 0,
    act: w.plans.some((p) => p.done) || exps.length > 0,
    reflect: exps.some((e) => (e.reflection || []).length >= 2),
    renew: S.checkins.some((c) => c.week === wk) || S.manifesto.versions.some((v, i) => i > 0 && inWeek(v.at.slice(0, 10), wk))
  };
  s.now = ['discover', 'design', 'act', 'reflect', 'renew'].find((k) => !s[k]) || null;
  return s;
}
function vHome() {
  const s = loopStatus(), wk = thisWeek(), w = week(wk);
  const steps = [['discover', '발견', '나의 질문'], ['design', '설계', '나의 시간'], ['act', '실천', '탐구·경험'], ['reflect', '성찰', '기록·의미'], ['renew', '갱신', '삶의 방향']];
  const next = {
    discover: ['이번 주의 질문 하나를 정해 보세요', '거창하지 않아도 돼요. “나는 왜 요즘 무료한가?”도 훌륭한 시작이에요.', 'explore', '질문 만들기'],
    design: ['이번 주 자유시간을 설계해 보세요', `가용시간 약 ${S.profile.weeklyHours}시간. 쉼과 여백도 함께 넣어요.`, 'time', '시간 설계하기'],
    act: ['계획한 것 하나를 화면 밖에서 해 보세요', '다 하지 않아도 괜찮아요. 하나면 충분합니다.', 'time', '이번 주 계획 보기'],
    reflect: ['경험을 돌아볼 차례예요', '무엇이 즐거웠는지, 무엇이 나를 채웠는지 짧게 대화해요.', 'reflect', '경험 기록·회고'],
    renew: ['이번 주를 정리하고 방향을 갱신해요', '주간 체크인 1분, 원하면 개인 선언문도 고쳐 써요.', 'reflect', '주간 체크인']
  }[s.now] || ['이번 주의 순환을 모두 돌았어요', '이제 쉬어도 좋고, 새로운 질문을 탐색해도 좋아요.', 'worldview', '나의 세계관 보기'];
  const exps = S.experiences.filter((e) => inWeek(e.date, wk));
  const allSelf = S.experiences.length ? Math.round(S.experiences.filter((e) => e.selfChosen === 'yes').length / S.experiences.length * 100) : null;
  const planned = w.plans.reduce((a, p) => a + (p.m || 0), 0), done = w.plans.filter((p) => p.done).length;
  const ck = [...S.checkins].sort((a, b) => b.week.localeCompare(a.week))[0];
  const qIdx = parseYmd(ymd()).getTime() / 864e5 % D.discoveryPrompts.length | 0;
  const prompt = D.discoveryPrompts[qIdx];
  const recent = [...S.experiences].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return `
  <div class="eyebrow">${fmtDate(ymd())} · 이번 주</div>
  <h1>${S.profile.name ? esc(S.profile.name) + '님, ' : ''}이번 주의 시간을 어떻게 살아볼까요?</h1>
  <p class="lead">시간을 관리하는 것이 아니라, 삶을 설계합니다. 발견 → 설계 → 실천 → 성찰 → 갱신.</p>
  ${!S.profile.onboarded ? `<div class="card sage row between" style="margin-bottom:12px"><div style="flex:1;min-width:200px"><b>나의 방향 정하기 (선택)</b><div class="small muted">관심사와 가치 몇 가지만 고르면 제안이 더 나에게 맞아져요. 3분이면 충분해요.</div></div><button class="btn sm" onclick="ui.ob={step:1,d:JSON.parse(JSON.stringify(S.profile))};go('direction')">시작하기</button></div>` : ''}
  ${cloud.available && !cloud.user ? `<div class="card flat row between" style="margin-bottom:12px"><div style="flex:1;min-width:200px"><b>기록을 계정에 저장할까요?</b><div class="small muted">지금은 이 기기에만 있어요. 로그인하면 휴대폰·PC에서 이어 쓸 수 있어요.</div></div><button class="btn ghost sm" onclick="signIn()">${googleG()} 로그인</button></div>` : ''}
  ${visionBanner()}<div class="mt16"></div>
  <div class="loop">${steps.map(([k, l, sub]) => `<div class="step ${s[k] ? 'done' : ''} ${s.now === k ? 'now' : ''}"><b>${l}</b><span>${sub}</span></div>`).join('')}</div>
  <div class="grid g2 mt16">
    <div class="card deep"><div class="eyebrow" style="color:#d8b98a">다음 한 걸음</div><h2 style="color:#fff">${next[0]}</h2><p class="muted mt0">${next[1]}</p><button class="btn gold" onclick="go('${next[2]}')">${next[3]}</button></div>
    <div class="card gold"><div class="eyebrow">오늘의 질문</div><p class="quote mt0">${esc(prompt)}</p><div class="row"><button class="btn sm" onclick="newInquiry(${JSON.stringify(prompt).replace(/"/g, '&quot;')})">탐구로 옮기기</button><span class="tiny muted">답하지 않고 지나가도 괜찮아요.</span></div></div>
  </div>
  <section><h2>이번 주의 나</h2>
  <div class="grid g4">
    <div class="card flat stat"><b>${w.plans.length ? done + '/' + w.plans.length : '–'}</b><span>계획 중 실천</span></div>
    <div class="card flat stat"><b>${exps.filter((e) => e.offline !== false).length}</b><span>화면 밖 경험</span></div>
    <div class="card flat stat"><b>${allSelf === null ? '–' : allSelf + '%'}</b><span>스스로 선택한 활동 비중</span></div>
    <div class="card flat stat"><b>${ck ? ck.satisfaction + '/5' : '–'}</b><span>최근 자유시간 만족도</span></div>
  </div>
  ${planned > S.profile.weeklyHours * 60 ? `<p class="notice mt8">이번 주 계획(${Math.round(planned / 6) / 10}시간)이 가용시간(${S.profile.weeklyHours}시간)보다 많아요. 덜어내는 것도 설계입니다.</p>` : ''}
  </section>
  <section><div class="row between"><h2 class="mt0">최근 경험</h2><button class="link" onclick="go('reflect')">모두 보기</button></div>
  ${recent.length ? `<div class="card flat"><ul class="list">${recent.map(expRow).join('')}</ul></div>` : `<div class="card flat empty">아직 기록한 경험이 없어요.<br><button class="btn sm mt8" onclick="openExpForm()">첫 경험 기록하기</button></div>`}
  </section>`;
}
function expRow(e) {
  return `<li class="item"><div><b>${esc(e.title)}</b><div class="row mt8"><span class="tag">${catLabel(e.cat)}</span>${(e.values || []).map((v) => `<span class="tag gold">${esc(v)}</span>`).join('')}${(e.reflection || []).length ? '<span class="tag line">회고함</span>' : ''}</div></div>
  <div style="text-align:right;flex-shrink:0"><div class="small muted">${fmtDate(e.date)}</div><div class="small">${'●'.repeat(e.joy || 0)}<span style="color:var(--line)">${'●'.repeat(5 - (e.joy || 0))}</span></div>
  <button class="link small" onclick="go('reflect/${e.id}')">${(e.reflection || []).length ? '회고 보기' : '회고하기'}</button></div></li>`;
}

/* ---------- direction / onboarding ---------- */
function vDirection() {
  if (!S.profile.onboarded || ui.ob) return vOnboarding();
  const p = S.profile;
  const en = { am: '아침', day: '낮', pm: '저녁', night: '밤' }[p.energy];
  return `
  <div class="eyebrow">나의 방향 · Direction</div><h1>나에게 중요한 것</h1>
  <p class="lead">정답은 없어요. 경험을 통해 언제든 고쳐 쓰는 방향입니다.</p>
  <div class="grid g2">
    <div class="card"><h3>시간과 에너지</h3><p class="mt0">주당 자유시간 약 <b>${p.weeklyHours}시간</b> · 에너지가 좋은 때 <b>${en}</b></p>
      <input type="range" min="1" max="60" value="${p.weeklyHours}" oninput="this.nextElementSibling.textContent=this.value+'시간'" onchange="S.profile.weeklyHours=+this.value;save();toast('저장했어요')"><span class="small muted">${p.weeklyHours}시간</span>
      <div class="chips mt8">${D.parts.map((x) => `<span class="chip ${p.energy === x.id ? 'on' : ''}" onclick="S.profile.energy='${x.id}';save();render()">${x.label}</span>`).join('')}</div></div>
    <div class="card"><h3>관심사 지도</h3><div class="chips">${[...new Set([...D.interests, ...p.interests])].map((x) => `<span class="chip ${p.interests.includes(x) ? 'on' : ''}" onclick="toggleArr('interests',${JSON.stringify(x).replace(/"/g, '&quot;')})">${esc(x)}</span>`).join('')}</div>
      <div class="row mt8"><input type="text" id="newInterest" placeholder="직접 추가" style="flex:1"><button class="btn sm soft" onclick="addCustom('interests','newInterest')">추가</button></div></div>
  </div>
  <div class="card mt16"><h3>내가 소중히 여기는 가치 <span class="tiny muted">(최대 5개 권장)</span></h3><div class="chips">${[...new Set([...D.values, ...p.values])].map((x) => `<span class="chip gold ${p.values.includes(x) ? 'on' : ''}" onclick="toggleArr('values',${JSON.stringify(x).replace(/"/g, '&quot;')})">${esc(x)}</span>`).join('')}</div></div>
  <section><div class="row between"><h2 class="mt0">개인 선언문</h2><span class="tiny muted">${S.manifesto.versions.length}번 고쳐 씀</span></div>
  <div class="card"><label class="f mt0" for="mf">지금의 나는 어떤 삶을 살고 싶은가</label><textarea id="mf" style="min-height:150px">${esc(S.manifesto.text)}</textarea>
  <div class="row mt8"><button class="btn" onclick="saveManifesto()">새 버전으로 저장</button><button class="btn ghost" onclick="draftManifesto()">가치·관심사로 초안 만들기</button>${aiReady() ? '<button class="btn ghost" onclick="aiManifestoHelp()">AI에게 질문 받기</button>' : ''}</div>
  <div id="mfHelp"></div></div></section>
  <section><div class="row between"><h2 class="mt0">나다움 진단</h2><button class="link small" onclick="go('diagnose')">진단 모두 보기</button></div>${reportHtml()}</section>
  <section><h2>나의 질문들</h2><div class="card flat">${Object.entries(p.answers).filter(([, a]) => a).map(([q, a]) => `<p class="mt0"><span class="small muted">${esc(q)}</span><br>${esc(a)}</p>`).join('') || '<p class="muted mt0">아직 답한 질문이 없어요.</p>'}
  <button class="btn ghost sm" onclick="ui.ob={step:0,d:JSON.parse(JSON.stringify(S.profile))};render()">방향 다시 탐색하기</button></div></section>`;
}
function toggleArr(k, v) { const a = S.profile[k]; const i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v); save(); render(); }
function addCustom(k, inputId) { const v = val(inputId); if (!v) return; if (!S.profile[k].includes(v)) S.profile[k].push(v); save(); render(); }
function draftManifesto() {
  const p = S.profile;
  const t = `나는 ${p.values.slice(0, 3).join(', ') || '나에게 중요한 것'}을(를) 소중히 여기는 사람이다.\n${p.interests.length ? `${p.interests.slice(0, 3).join(', ')}에 대한 호기심을 실제 경험으로 옮기고 싶다.\n` : ''}AI가 돌려준 시간을 더 많이 소비하기보다, 더 깊이 살아가는 데 쓰고 싶다.\n쉬는 시간과 여백도 내 삶의 일부로 존중한다.\n이 문장은 경험을 통해 계속 고쳐 쓴다.`;
  $('mf').value = t; toast('초안을 넣었어요. 내 말로 고쳐 써 보세요');
}
function saveManifesto() {
  const t = val('mf'); if (!t) return toast('내용을 적어 주세요');
  if (t === S.manifesto.text) return toast('바뀐 내용이 없어요');
  S.manifesto.text = t; S.manifesto.versions.push({ text: t, at: new Date().toISOString() }); save(); crisisCheck(t); toast('새 버전으로 저장했어요'); render();
}
async function aiManifestoHelp() {
  const box = $('mfHelp'); box.innerHTML = '<p class="small muted">질문을 고르는 중…</p>';
  try {
    const out = await ai([{ role: 'user', content: `내 가치: ${S.profile.values.join(', ')}\n관심사: ${S.profile.interests.join(', ')}\n현재 선언문:\n${val('mf') || '(없음)'}\n\n선언문을 대신 써 주지 말고, 내가 스스로 더 정확한 문장을 쓰도록 돕는 질문 3개만 번호로 제시해 줘.` }]);
    box.innerHTML = `<div class="notice mt8"><span class="tag ai">AI 제안</span><div style="white-space:pre-wrap;margin-top:6px">${esc(out)}</div></div>`;
  } catch (e) { box.innerHTML = `<p class="small" style="color:var(--danger)">${esc(e.message)}</p>`; }
}

function vOnboarding() {
  if (!ui.ob) ui.ob = { step: 0, d: JSON.parse(JSON.stringify(S.profile)) };
  const { step, d } = ui.ob, N = 6;
  const dots = `<div class="dots">${Array.from({ length: N }, (_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  const nav = (nextLabel = '다음') => `<div class="row between mt24">${step > 0 ? '<button class="btn ghost" onclick="obMove(-1)">이전</button>' : '<span></span>'}<div class="row">${step > 0 && step < N - 1 ? '<button class="link" onclick="obMove(1,true)">건너뛰기</button>' : ''}<button class="btn" onclick="obMove(1)">${nextLabel}</button></div></div>`;
  let body = '';
  if (step === 0) body = `<div class="eyebrow">THE TIME ARCHITECT</div><h1>AI가 돌려준 시간을,<br>나다운 삶으로.</h1>
    <p class="lead">시간의 설계자는 일정을 채우는 앱이 아니에요. 내가 무엇을 원하는지 질문하고, 그 질문을 화면 밖의 경험으로 옮기고, 돌아와 성찰하도록 돕습니다.</p>
    <div class="card stack">${[['AI는 제안하고, 선택은 내가 합니다', '모든 제안은 건너뛰거나 바꿀 수 있어요.'], ['정답으로서의 좋은 삶은 없어요', '특정한 삶의 방식을 유도하지 않아요.'], ['화면 밖의 삶을 우선해요', '알림·연속 기록 보상으로 붙잡지 않아요.'], ['내면의 기록은 나의 것', '로그인하면 내 계정에만, 아니면 이 기기에만 저장돼요. 언제든 내보내거나 지울 수 있어요.']].map(([a, b], i) => `<div class="principle"><span class="n">${i + 1}</span><div><b>${a}</b><div class="small muted">${b}</div></div></div>`).join('')}</div>
    <label class="f" for="obName">어떻게 불러 드릴까요? (선택)</label><input type="text" id="obName" value="${esc(d.name)}" placeholder="이름 또는 별명">
    <div class="row between mt24"><button class="link" onclick="S._started=true;ui.ob=null;save();go('home');render()">나중에 할게요</button><button class="btn" onclick="obMove(1)">시작하기</button></div>`;
  if (step === 1) body = `<h2>일주일에 자유시간이 얼마나 있나요?</h2><p class="muted">정확하지 않아도 돼요. 일, 생활 유지, 돌봄을 빼고 남는 시간이에요.</p>
    <div class="card"><div class="quote" id="hrsOut">${d.weeklyHours}시간</div><input type="range" id="obHrs" min="1" max="60" value="${d.weeklyHours}" oninput="$('hrsOut').textContent=this.value+'시간'"></div>
    <label class="f">에너지가 가장 좋은 때는?</label><div class="chips">${D.parts.map((x) => radioChip('obEn', x.id, x.label, d.energy === x.id)).join('')}</div>${nav()}`;
  if (step === 2) body = `<h2>요즘 마음이 가는 것은?</h2><p class="muted">관심사는 탐구와 경험 제안의 출발점이 돼요. 여러 개 골라도 좋아요.</p>
    <div class="chips">${[...new Set([...D.interests, ...d.interests])].map((x) => chip('obInt', x, d.interests.includes(x))).join('')}</div>
    <label class="f" for="obIntC">직접 적기 (쉼표로 구분)</label><input type="text" id="obIntC" placeholder="예: 천문학, 도자기">${nav()}`;
  if (step === 3) body = `<h2>내가 소중히 여기는 가치</h2><p class="muted">지금 끌리는 것을 3~5개 골라 보세요. 나중에 언제든 바뀔 수 있어요.</p>
    <div class="chips">${[...new Set([...D.values, ...d.values])].map((x) => chip('obVal', x, d.values.includes(x), 'gold')).join('')}</div>${nav()}`;
  if (step === 4) {
    const qs = [D.discoveryPrompts[0], D.discoveryPrompts[4], '다음 한 달 동안 해 보고 싶은 작은 경험 하나는?'];
    body = `<h2>세 가지 질문</h2><p class="muted">짧게 적어도, 비워 둬도 괜찮아요.</p>
    ${qs.map((q, i) => `<label class="f" for="obQ${i}">${esc(q)}</label><textarea id="obQ${i}" data-q="${esc(q)}" style="min-height:76px">${esc(d.answers[q] || '')}</textarea>`).join('')}${nav()}`;
  }
  if (step === 5) {
    const draft = d.manifestoDraft ?? `나는 ${d.values.slice(0, 3).join(', ') || '나에게 중요한 것'}을(를) 소중히 여긴다.\n${d.interests.length ? d.interests.slice(0, 3).join(', ') + '에 대한 호기심을 실제 경험으로 옮겨 보고 싶다.\n' : ''}쉼과 여백도 삶의 일부로 존중한다.`;
    body = `<h2>첫 번째 개인 선언문</h2><p class="muted">고른 가치와 관심사로 만든 초안이에요. 내 말로 고쳐 쓰세요. 완벽하지 않아도 됩니다. 경험하면서 계속 고쳐 씁니다.</p>
    <textarea id="obMf" style="min-height:160px">${esc(draft)}</textarea>${nav('설계 시작하기')}`;
  }
  return `<div class="ob">${dots}${body}</div>`;
}
function obMove(dir, skip) {
  const o = ui.ob, d = o.d;
  if (dir > 0 && !skip) {
    if (o.step === 0) d.name = val('obName');
    if (o.step === 1) { d.weeklyHours = +$('obHrs').value; d.energy = picked('obEn')[0] || d.energy; }
    if (o.step === 2) { d.interests = [...picked('obInt'), ...val('obIntC').split(',').map((x) => x.trim()).filter(Boolean)]; d.interests = [...new Set(d.interests)]; }
    if (o.step === 3) d.values = picked('obVal');
    if (o.step === 4) document.querySelectorAll('[id^=obQ]').forEach((t) => { d.answers[t.dataset.q] = t.value.trim(); });
    if (o.step === 5) {
      const mf = val('obMf');
      d.onboarded = true; delete d.manifestoDraft; S.profile = d;
      if (mf && mf !== S.manifesto.text) { S.manifesto.text = mf; S.manifesto.versions.push({ text: mf, at: new Date().toISOString() }); }
      ui.ob = null; save(); crisisCheck(Object.values(d.answers).join(' ') + mf); toast('설계를 시작해요'); go('home'); return;
    }
  }
  o.step = Math.max(0, o.step + dir); render();
}

/* ---------- time ---------- */
function suggestions(cat) {
  const ints = S.profile.interests;
  return D.activities.filter((a) => cat === 'all' || a.c === cat)
    .map((a) => ({ ...a, score: a.i.filter((x) => ints.includes(x)).length + (a.c === 'rest' ? 0.3 : 0) }))
    .sort((a, b) => b.score - a.score).slice(0, cat === 'all' ? 10 : 8);
}
function vTime() {
  const wk = curWeekKey(), w = week(wk), tIdx = ui.weekOffset === 0 ? todayIdx() : -1;
  const planned = w.plans.reduce((a, p) => a + (p.m || 0), 0), target = S.profile.weeklyHours * 60;
  const hasRest = w.plans.some((p) => p.c === 'rest'), unplaced = w.plans.filter((p) => p.day == null);
  const cell = (di, part) => {
    const k = `${di}-${part}`, free = !!w.free[k], items = w.plans.filter((p) => p.day === di && p.part === part);
    return `<button class="slot ${free ? 'free' : ''}" onclick="slotClick(${di},'${part}')" aria-label="${D.days[di]}요일 ${D.parts.find((x) => x.id === part).label}${free ? ' 자유시간' : ''}">${free && !items.length ? '<span class="lbl">자유</span>' : ''}${items.map((p) => `<span class="it ${p.done ? 'done' : ''} ${p.c === 'rest' ? 'rest' : ''}">${p.done ? '✓ ' : ''}${esc(p.t)}</span>`).join('')}</button>`;
  };
  return `
  <div class="eyebrow">나의 시간 · Design</div><h1>이번 주 자유시간 지도</h1>
  <p class="lead">빈 칸을 눌러 자유시간을 표시하고, 다시 눌러 활동을 고르세요. 모든 칸을 채울 필요는 없어요.</p>
  <div class="card">
    <div class="row between"><div class="row"><button class="btn ghost sm" onclick="ui.weekOffset--;render()">‹</button><b>${fmtDate(wk)} ~ ${fmtDate(addDays(wk, 6))}</b><button class="btn ghost sm" onclick="ui.weekOffset++;render()">›</button>${ui.weekOffset ? '<button class="link small" onclick="ui.weekOffset=0;render()">이번 주</button>' : ''}</div>
    <span class="small muted">계획 ${Math.round(planned / 6) / 10}h / 가용 ${S.profile.weeklyHours}h</span></div>
    <div class="bar mt8 ${planned > target ? 'gold' : ''}"><i style="width:${Math.min(100, planned / target * 100)}%"></i></div>
    <div class="week mt16"><span></span>${D.days.map((d, i) => `<span class="h ${i === tIdx ? 'today' : ''}">${d}</span>`).join('')}
    ${D.parts.map((p) => `<span class="p">${p.label}</span>${D.days.map((_, di) => cell(di, p.id)).join('')}`).join('')}</div>
    <div class="weekm mt16" style="--parts:${D.parts.length}"><span></span>${D.parts.map((p) => `<span class="h">${p.label}</span>`).join('')}${D.days.map((d, di) => `<span class="d ${di === tIdx ? 'today' : ''}">${d}<small>${parseYmd(addDays(wk, di)).getDate()}</small></span>${D.parts.map((p) => cell(di, p.id)).join('')}`).join('')}</div>
    ${w.plans.length && !hasRest ? '<p class="notice mt16">아직 쉼·여백이 없어요. 목적 없는 시간도 설계의 일부입니다.</p>' : ''}
    ${planned > target ? '<p class="notice mt8">가용시간보다 많이 계획했어요. 하나를 덜어내도 괜찮아요.</p>' : ''}
  </div>
  ${unplaced.length ? `<section><h2>아직 배치하지 않은 활동</h2><div class="card flat"><ul class="list">${unplaced.map((p) => planRow(p, wk)).join('')}</ul><p class="tiny muted">자유시간 칸을 눌러 배치할 수 있어요.</p></div></section>` : ''}
  <section><div class="row between"><h2 class="mt0">이번 주 활동 후보</h2><span class="tiny muted">관심사 기반 제안 · 선택은 당신의 몫</span></div>
  <div class="chips">${[['all', '전체'], ...Object.entries(D.cats).map(([k, v]) => [k, v.label])].map(([k, l]) => `<span class="chip ${ui.filter === k ? 'on' : ''}" onclick="ui.filter='${k}';render()">${l}</span>`).join('')}</div>
  <div class="grid g2 mt16">${suggestions(ui.filter).map((a) => `<div class="card flat"><div class="row between"><b>${esc(a.t)}</b><button class="btn sm soft" onclick="addPlan(${D.activities.indexOf(D.activities.find((x) => x.t === a.t))})">담기</button></div>
    <div class="row mt8"><span class="tag">${catLabel(a.c)}</span><span class="tag line">${a.m}분</span><span class="tag line">${a.cost}</span>${a.i.filter((x) => S.profile.interests.includes(x)).map((x) => `<span class="tag gold">${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>
  <div class="card flat mt16"><h3>직접 만들기</h3><div class="row"><input type="text" id="ownT" placeholder="예: 할머니께 옛날 이야기 듣기" style="flex:2;min-width:180px"><select id="ownC" style="flex:1;min-width:110px">${Object.entries(D.cats).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select><input type="number" id="ownM" value="60" min="5" step="5" style="width:90px"><button class="btn" onclick="addOwnPlan()">담기</button></div></div>
  </section>`;
}
function planRow(p, wk) {
  return `<li class="item"><div><b>${esc(p.t)}</b><div class="row mt8"><span class="tag">${catLabel(p.c)}</span><span class="tag line">${p.m}분</span>${p.inq ? '<span class="tag gold">탐구 연결</span>' : ''}</div></div>
  <div class="row"><button class="btn sm ${p.done ? '' : 'soft'}" onclick="togglePlan('${wk}','${p.id}')">${p.done ? '✓ 했어요' : '했어요'}</button><button class="link small" onclick="inviteModal('${wk}','${p.id}')">초대</button><button class="link small" onclick="removePlan('${wk}','${p.id}')">빼기</button></div></li>`;
}
function addPlan(idx, day = null, part = null) {
  const a = D.activities[idx], w = week(curWeekKey());
  w.plans.push({ id: uid(), t: a.t, c: a.c, m: a.m, day, part, done: false }); save(); toast('이번 주에 담았어요'); closeModal(); render();
}
function addOwnPlan(day = null, part = null) {
  const t = val('ownT'); if (!t) return toast('활동 이름을 적어 주세요');
  week(curWeekKey()).plans.push({ id: uid(), t, c: $('ownC').value, m: +$('ownM').value || 30, day, part, done: false, own: true }); save(); toast('담았어요'); closeModal(); render();
}
function slotClick(di, part) {
  const wk = curWeekKey(), w = week(wk), k = `${di}-${part}`;
  const items = w.plans.filter((p) => p.day === di && p.part === part);
  if (!w.free[k] && !items.length) { w.free[k] = true; save(); render(); return; }
  const pl = D.parts.find((x) => x.id === part).label, unplaced = w.plans.filter((p) => p.day == null);
  openModal(`<h2>${D.days[di]}요일 ${pl}</h2><p class="small muted mt0">${fmtDate(addDays(wk, di))}</p>
  ${items.length ? `<ul class="list">${items.map((p) => planRow(p, wk)).join('')}</ul>` : '<p class="muted">비어 있는 자유시간이에요. 비워 두는 것도 좋은 선택입니다.</p>'}
  ${unplaced.length ? `<h3 class="mt16">담아 둔 활동 배치하기</h3><div class="chips">${unplaced.map((p) => `<span class="chip" onclick="placePlan('${wk}','${p.id}',${di},'${part}')">${esc(p.t)}</span>`).join('')}</div>` : ''}
  <h3 class="mt16">제안에서 고르기</h3><div class="chips">${suggestions('all').slice(0, 8).map((a) => `<span class="chip" onclick="addPlan(${D.activities.findIndex((x) => x.t === a.t)},${di},'${part}')">${esc(a.t)}</span>`).join('')}</div>
  <h3 class="mt16">직접 적기</h3><div class="row"><input type="text" id="ownT" placeholder="활동" style="flex:2"><select id="ownC" style="flex:1">${Object.entries(D.cats).map(([kk, v]) => `<option value="${kk}">${v.label}</option>`).join('')}</select><input type="number" id="ownM" value="60" style="width:80px"></div>
  <div class="row between mt16"><button class="btn danger sm" onclick="clearSlot('${wk}',${di},'${part}')">자유시간 해제</button><div class="row"><button class="btn ghost" onclick="closeModal()">닫기</button><button class="btn" onclick="addOwnPlan(${di},'${part}')">담기</button></div></div>`);
}
function placePlan(wk, id, di, part) { const p = week(wk).plans.find((x) => x.id === id); p.day = di; p.part = part; week(wk).free[`${di}-${part}`] = true; save(); closeModal(); render(); }
function clearSlot(wk, di, part) { const w = week(wk); delete w.free[`${di}-${part}`]; w.plans.filter((p) => p.day === di && p.part === part).forEach((p) => { p.day = null; p.part = null; }); save(); closeModal(); render(); }
function removePlan(wk, id) { const w = week(wk); w.plans = w.plans.filter((p) => p.id !== id); save(); closeModal(); render(); }
function togglePlan(wk, id) {
  const p = week(wk).plans.find((x) => x.id === id); p.done = !p.done; save(); closeModal(); render();
  if (p.done && !p.expId) {
    openModal(`<h2>좋아요, 해냈어요</h2><p class="muted">기억이 생생할 때 짧게 기록해 둘까요? 나중에 해도 괜찮아요.</p><div class="row mt16" style="justify-content:flex-end"><button class="btn ghost" onclick="closeModal()">나중에</button><button class="btn" onclick="openExpForm({planWk:'${wk}',planId:'${id}'})">경험 기록하기</button></div>`);
  }
}

/* ---------- explore ---------- */
function newInquiry(prefill = '') {
  openModal(`<h2>새 탐구 질문</h2><p class="muted small mt0">답을 빨리 찾는 것보다, 질문을 오래 품는 것이 목적이에요.</p>
  <label class="f" for="iqQ">나의 질문</label><textarea id="iqQ" style="min-height:70px" placeholder="예: 우리 동네 숲에는 어떤 생명이 살고 있을까?">${esc(prefill)}</textarea>
  <div class="chips mt8">${D.discoveryPrompts.slice(0, 4).map((q) => `<span class="chip" onclick="$('iqQ').value=this.textContent">${esc(q)}</span>`).join('')}</div>
  <label class="f" for="iqW">이 질문이 지금 나에게 중요한 이유 (선택)</label><textarea id="iqW" style="min-height:60px"></textarea>
  <label class="f">관련 관심사</label><div class="chips">${(S.profile.interests.length ? S.profile.interests : D.interests.slice(0, 8)).map((x) => chip('iqI', x, false)).join('')}</div>
  <div class="row mt24" style="justify-content:flex-end"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="createInquiry()">탐구 시작</button></div>`);
}
function createInquiry() {
  const q = val('iqQ'); if (!q) return toast('질문을 적어 주세요');
  const it = { id: uid(), question: q, why: val('iqW'), interests: picked('iqI'), status: 'open', subqs: [], lenses: {}, sources: [], notes: [], chat: [], createdAt: new Date().toISOString() };
  S.inquiries.unshift(it); save(); closeModal(); crisisCheck(q + it.why); go('explore/' + it.id);
}
function vExplore(id) {
  if (id) return vInquiry(id);
  const st = { open: '탐구 중', rest: '잠시 쉬는 중', closed: '마무리' };
  return `<div class="eyebrow">탐구 노트 · Explore</div><h1>나의 질문들</h1>
  <p class="lead">질문을 쪼개고, 여러 관점으로 보고, 화면 밖에서 확인해 보세요. AI는 동반자일 뿐, 해석은 당신이 합니다.</p>
  <button class="btn" onclick="newInquiry()">+ 새 질문</button>
  <div class="grid g2 mt16">${S.inquiries.map((q) => `<a class="card" style="text-decoration:none;color:inherit" href="#/explore/${q.id}"><div class="row between"><span class="tag ${q.status === 'open' ? '' : 'line'}">${st[q.status]}</span><span class="tiny muted">${fmtDate(q.createdAt.slice(0, 10))}</span></div>
  <h3 class="mt8">${esc(q.question)}</h3><div class="small muted">하위 질문 ${q.subqs.length} · 관점 노트 ${Object.values(q.lenses).filter(Boolean).length} · 자료 ${q.sources.length} · 경험 ${S.experiences.filter((e) => e.inquiryId === q.id).length}</div></a>`).join('') || '<div class="card flat empty">아직 질문이 없어요. 오늘의 질문에서 시작해 보세요.</div>'}</div>`;
}
function vInquiry(id) {
  const q = S.inquiries.find((x) => x.id === id); if (!q) return '<p>질문을 찾을 수 없어요.</p>';
  const exps = S.experiences.filter((e) => e.inquiryId === id);
  return `<button class="link small" onclick="go('explore')">‹ 모든 질문</button>
  <div class="eyebrow mt16">탐구 질문</div><h1>${esc(q.question)}</h1>${q.why ? `<p class="lead">${esc(q.why)}</p>` : '<p class="lead"></p>'}
  <div class="row"><select onchange="setInq('${id}','status',this.value)" style="width:auto">${[['open', '탐구 중'], ['rest', '잠시 쉬는 중'], ['closed', '마무리']].map(([k, l]) => `<option value="${k}" ${q.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
  <button class="btn soft sm" onclick="inqToPlan('${id}')">이번 주 경험으로 옮기기</button><button class="btn sm" onclick="shareInqModal('${id}')">탐구 공유하기</button>${q.origin ? `<span class="tag gold">${esc(q.origin)}님에게서 받음</span>` : ''}<button class="link small" style="color:var(--danger)" onclick="delInq('${id}')">삭제</button></div>
  ${q.status === 'closed' ? `<div class="card gold mt16"><label class="f mt0" for="inqIns">이 질문을 통해 알게 된 것 / 바뀐 생각</label><textarea id="inqIns" onchange="setInq('${id}','insight',this.value)">${esc(q.insight || '')}</textarea></div>` : ''}
  <div class="grid g2 mt16">
  <div class="card"><div class="row between"><h3 class="mt0">질문 쪼개기</h3><div class="row"><button class="btn sm soft" onclick="genSubqs('${id}')">질문 제안</button>${aiReady() ? `<button class="btn sm ghost" onclick="aiSubqs('${id}')">AI 제안</button>` : ''}</div></div>
    <ul class="list">${q.subqs.map((s, i) => `<li class="item"><label class="row" style="flex:1;align-items:flex-start;gap:8px"><input type="checkbox" ${s.done ? 'checked' : ''} onchange="toggleSub('${id}',${i})" style="margin-top:6px"><span>${esc(s.t)} ${s.ai ? '<span class="tag ai">AI</span>' : ''}</span></label><button class="link tiny" onclick="delSub('${id}',${i})">빼기</button></li>`).join('') || '<li class="muted small">큰 질문을 작은 질문으로 나눠 보세요.</li>'}</ul>
    <div class="row"><input type="text" id="subIn" placeholder="내가 만든 하위 질문" style="flex:1"><button class="btn sm" onclick="addSub('${id}')">추가</button></div></div>
  <div class="card"><h3 class="mt0">다양한 관점으로 보기</h3><p class="tiny muted mt0">한 가지 정답 대신 여러 렌즈로 바라봐요.</p>
    ${D.lenses.map((l) => `<details ${q.lenses[l.k] ? 'open' : ''}><summary>${l.k} <span class="small muted" style="font-weight:400">· ${l.q}</span></summary><textarea style="min-height:64px;margin:6px 0 10px" onchange="setLens('${id}','${l.k}',this.value)">${esc(q.lenses[l.k] || '')}</textarea></details>`).join('')}</div>
  </div>
  <div class="grid g2 mt16">
  <div class="card"><h3 class="mt0">자료와 출처</h3><ul class="list">${q.sources.map((s, i) => `<li class="item"><div><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a><div class="row mt8"><span class="tag line">${esc(s.lens || '관점 미지정')}</span><span class="tiny muted">${esc(host(s.url))}</span></div></div><button class="link tiny" onclick="delSrc('${id}',${i})">빼기</button></li>`).join('') || '<li class="muted small">읽은 자료를 출처와 함께 남겨요.</li>'}</ul>
    <input type="text" id="srcT" placeholder="자료 제목"><input type="url" id="srcU" placeholder="https://" class="mt8"><div class="row mt8"><select id="srcL" style="flex:1"><option value="">관점</option>${D.lenses.map((l) => `<option>${l.k}</option>`).join('')}</select><button class="btn sm" onclick="addSrc('${id}')">추가</button></div></div>
  <div class="card"><h3 class="mt0">사유 노트</h3><ul class="list">${q.notes.map((n) => `<li><div style="white-space:pre-wrap">${esc(n.t)}</div><div class="tiny muted">${n.at.slice(0, 10)}</div></li>`).join('') || '<li class="muted small">떠오르는 생각을 그대로 적어요.</li>'}</ul>
    <textarea id="noteIn" style="min-height:70px" placeholder="지금 드는 생각"></textarea><button class="btn sm mt8" onclick="addNote('${id}')">남기기</button></div>
  </div>
  ${inqMethods(q)}
  <section><h2>탐구 동반자와 대화</h2><div class="card">
  ${aiReady() ? `<div class="chat" id="inqChat">${(q.chat || []).map((m) => `<div class="msg ${m.r === 'u' ? 'a' : 'q'}">${esc(m.t)}${m.r === 'ai' ? '<span class="src">AI 응답 · 사실은 출처로 확인하세요</span>' : ''}</div>`).join('') || '<p class="small muted">질문을 구체화하거나, 다른 관점을 물어보거나, 직접 해 볼 작은 실험을 함께 찾아요.</p>'}</div>
    <div class="row mt8"><input type="text" id="chatIn" placeholder="예: 이 질문을 주말에 직접 확인할 방법은?" style="flex:1" onkeydown="if(event.key==='Enter')inqChat('${id}')"><button class="btn" onclick="inqChat('${id}')">보내기</button></div>`
      : `<p class="muted mt0">AI 연결 없이도 모든 기능을 쓸 수 있어요. 대화형 탐구가 필요하면 <button class="link" onclick="go('settings')">설정</button>에서 본인의 API 키를 연결하세요.</p>`}
  </div></section>
  ${exps.length ? `<section><h2>이 질문에서 나온 경험</h2><div class="card flat"><ul class="list">${exps.map(expRow).join('')}</ul></div></section>` : ''}`;
}
const host = (u) => { try { return new URL(u).hostname; } catch { return ''; } };
const inq = (id) => S.inquiries.find((x) => x.id === id);
function setInq(id, k, v) { inq(id)[k] = v; save(); if (k === 'status') render(); }
function setLens(id, k, v) { inq(id).lenses[k] = v; save(); crisisCheck(v); }
function genSubqs(id) { const q = inq(id); const have = new Set(q.subqs.map((s) => s.t)); D.subQuestionTemplates.map((t) => t.replace('{q}', q.question.length > 30 ? q.question.slice(0, 30) + '…' : q.question)).filter((t) => !have.has(t)).slice(0, 3).forEach((t) => q.subqs.push({ t, done: false })); save(); render(); }
function addSub(id) { const t = val('subIn'); if (!t) return; inq(id).subqs.push({ t, done: false }); save(); render(); }
function toggleSub(id, i) { const s = inq(id).subqs[i]; s.done = !s.done; save(); }
function delSub(id, i) { inq(id).subqs.splice(i, 1); save(); render(); }
function addSrc(id) { const u = val('srcU'); if (!/^https?:\/\//.test(u)) return toast('http(s) 주소를 넣어 주세요'); inq(id).sources.push({ title: val('srcT'), url: u, lens: $('srcL').value }); save(); render(); }
function delSrc(id, i) { inq(id).sources.splice(i, 1); save(); render(); }
function addNote(id) { const t = val('noteIn'); if (!t) return; inq(id).notes.unshift({ t, at: new Date().toISOString() }); save(); crisisCheck(t); render(); }
function delInq(id) { if (!confirm('이 질문과 노트를 삭제할까요? 연결된 경험 기록은 남아요.')) return; S.inquiries = S.inquiries.filter((x) => x.id !== id); save(); go('explore'); }
function inqToPlan(id) {
  const q = inq(id);
  openModal(`<h2>이 질문을 경험으로</h2><p class="muted small mt0">“${esc(q.question)}”을(를) 화면 밖에서 확인해 볼 활동</p>
  <input type="text" id="ownT" placeholder="예: 토요일 아침 숲길에서 새 소리 세어 보기"><div class="row mt8"><select id="ownC" style="flex:1">${Object.entries(D.cats).map(([k, v]) => `<option value="${k}" ${k === 'experience' ? 'selected' : ''}>${v.label}</option>`).join('')}</select><input type="number" id="ownM" value="60" style="width:90px"></div>
  <div class="row mt24" style="justify-content:flex-end"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="ui.weekOffset=0;const t=val('ownT');if(!t)return toast('활동을 적어 주세요');week(thisWeek()).plans.push({id:uid(),t,c:$('ownC').value,m:+$('ownM').value||60,day:null,part:null,done:false,inq:'${id}'});save();closeModal();toast('이번 주 계획에 담았어요');go('time')">이번 주에 담기</button></div>`);
}
async function aiSubqs(id) {
  const q = inq(id); toast('AI가 질문을 고르는 중…');
  try {
    const out = await ai([{ role: 'user', content: `탐구 질문: "${q.question}"\n이유: ${q.why || '(없음)'}\n이 질문을 스스로 탐구할 수 있도록 서로 다른 관점의 하위 질문 4개를 한 줄에 하나씩, 번호나 기호 없이 제시해 줘. 답은 쓰지 마.` }]);
    out.split('\n').map((s) => s.replace(/^[\s\-\d.)•*]+/, '').trim()).filter((s) => s.length > 4).slice(0, 4).forEach((t) => q.subqs.push({ t, done: false, ai: true }));
    save(); render();
  } catch (e) { toast(e.message); }
}
async function inqChat(id) {
  const q = inq(id), t = val('chatIn'); if (!t) return; q.chat = q.chat || []; q.chat.push({ r: 'u', t }); save(); render(); crisisCheck(t);
  try {
    const hist = q.chat.slice(-10).map((m) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t }));
    const out = await ai([{ role: 'system', content: `사용자의 탐구 질문: "${q.question}". 관심사: ${q.interests.join(', ')}. 답을 단정하지 말고 여러 관점과 확인 방법, 직접 해 볼 작은 경험을 제시하라. 사실 주장에는 사용자가 확인할 수 있는 출처 유형을 언급하라.` }, ...hist]);
    q.chat.push({ r: 'ai', t: out }); save(); render(); $('chatIn')?.focus();
  } catch (e) { q.chat.push({ r: 'ai', t: '연결 오류: ' + e.message }); save(); render(); }
}

/* ---------- reflect ---------- */
function openExpForm(ctx = {}) {
  let pre = { title: '', cat: 'experience' };
  if (ctx.planId) { const p = week(ctx.planWk).plans.find((x) => x.id === ctx.planId); pre = { title: p.t, cat: p.c, inq: p.inq }; }
  window._expCtx = ctx;
  openModal(`<h2>경험 기록</h2><p class="small muted mt0">평가가 아니라 기억을 위한 기록이에요.</p>
  <label class="f" for="exT">무엇을 했나요?</label><input type="text" id="exT" value="${esc(pre.title)}">
  <div class="row"><div style="flex:1"><label class="f" for="exD">날짜</label><input type="date" id="exD" value="${ymd()}"></div><div style="flex:1"><label class="f" for="exC">종류</label><select id="exC">${Object.entries(D.cats).map(([k, v]) => `<option value="${k}" ${pre.cat === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div></div>
  <label class="f">이 활동은 내가 원해서 선택했나요?</label><div class="chips">${radioChip('exS', 'yes', '네, 스스로', true)}${radioChip('exS', 'part', '반쯤', false)}${radioChip('exS', 'no', '의무·습관', false)}</div>
  <label class="f">화면 밖에서 한 경험인가요?</label><div class="chips">${radioChip('exO', '1', '네', true)}${radioChip('exO', '0', '아니요, 화면 안', false)}</div>
  <label class="f">즐거움</label><div class="chips">${[1, 2, 3, 4, 5].map((n) => radioChip('exJ', n, '●'.repeat(n), n === 3)).join('')}</div>
  <label class="f">에너지</label><div class="chips">${radioChip('exE', 'up', '채워졌어요', true)}${radioChip('exE', 'flat', '그대로', false)}${radioChip('exE', 'down', '소모됐어요', false)}</div>
  <label class="f">함께</label><div class="chips">${radioChip('exW', 'solo', '혼자', true)}${radioChip('exW', 'with', '누군가와', false)}</div>
  <label class="f" for="exWho">함께한 사람 (선택)</label><input type="text" id="exWho" placeholder="예: 숙진, 산책 모임 여러분">
  <label class="f">어떤 나다움에 가까웠나요? (선택)</label><div class="chips">${PILLARS.map((p) => chip('exP', p.k, false, 'gold')).join('')}</div>
  ${S.inquiries.length ? `<label class="f" for="exQ">연결된 탐구 질문</label><select id="exQ"><option value="">없음</option>${S.inquiries.map((q) => `<option value="${q.id}" ${pre.inq === q.id ? 'selected' : ''}>${esc(q.question)}</option>`).join('')}</select>` : ''}
  <label class="f" for="exN">한 줄 메모 (선택)</label><textarea id="exN" style="min-height:60px"></textarea>
  <div class="row mt24" style="justify-content:flex-end"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn ghost" onclick="saveExp(false)">저장만</button><button class="btn" onclick="saveExp(true)">저장하고 회고하기</button></div>`);
}
function saveExp(thenReflect) {
  const title = val('exT'); if (!title) return toast('무엇을 했는지 적어 주세요');
  const e = { id: uid(), title, date: $('exD').value || ymd(), cat: $('exC').value, selfChosen: picked('exS')[0], offline: picked('exO')[0] !== '0', joy: +picked('exJ')[0], energy: picked('exE')[0], with: picked('exW')[0], inquiryId: $('exQ')?.value || '', note: val('exN'), who: val('exWho'), pillars: picked('exP'), together: [], values: [], reflection: [], createdAt: new Date().toISOString() };
  S.experiences.push(e);
  const c = window._expCtx || {}; if (c.planId) { const p = week(c.planWk).plans.find((x) => x.id === c.planId); if (p) { p.expId = e.id; p.done = true; } }
  save(); closeModal(); if (crisisCheck(e.note)) return; toast('기록했어요');
  if (thenReflect) go('reflect/' + e.id); else render();
}
function vReflect(id) {
  if (id) return vReflection(id);
  const wk = thisWeek(), ck = S.checkins.find((c) => c.week === wk);
  const list = [...S.experiences].sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="eyebrow">경험·성찰 · Reflect</div><h1>경험하고, 돌아보기</h1>
  <p class="lead">무엇이 즐거웠는지, 무엇이 나를 채웠는지. 의미는 AI가 아니라 내가 해석합니다.</p>
  <div class="row"><button class="btn" onclick="openExpForm()">+ 경험 기록</button><button class="btn ${ck ? 'ghost' : 'gold'}" onclick="openCheckin()">${ck ? '이번 주 체크인 수정' : '주간 체크인 (1분)'}</button></div>
  ${togetherKitHtml()}
  ${checkinChart()}
  <section><h2>경험 기록</h2>${list.length ? `<div class="card flat"><ul class="list">${list.map(expRow).join('')}</ul></div>` : '<div class="card flat empty">기록이 쌓이면 나의 가치와 방향이 보이기 시작해요.</div>'}</section>`;
}
function checkinChart() {
  const cs = [...S.checkins].sort((a, b) => a.week.localeCompare(b.week)).slice(-8); if (!cs.length) return '';
  const rows = [['satisfaction', '자유시간 만족도'], ['autonomy', '자기결정감'], ['clarity', '방향의 명료성'], ['burden', '앱 사용 부담(낮을수록 좋음)']];
  return `<section><h2>주간 체크인 변화</h2><div class="card flat"><div class="grid g2">${rows.map(([k, l]) => `<div><div class="small"><b>${l}</b></div>${cs.map((c) => `<div class="row" style="gap:8px;margin-top:4px"><span class="tiny muted" style="width:56px">${c.week.slice(5).replace('-', '/')}주</span><div class="bar ${k === 'burden' ? 'gold' : ''}" style="flex:1"><i style="width:${c[k] / 5 * 100}%"></i></div><span class="tiny">${c[k]}</span></div>`).join('')}</div>`).join('')}</div>
  <p class="tiny muted mt16">자기보고 지표는 주관적이며 인과관계를 보장하지 않아요. 다른 사람과 비교하지 말고 나의 변화만 보세요.</p></div></section>`;
}
function openCheckin() {
  const wk = thisWeek(), c = S.checkins.find((x) => x.week === wk) || { satisfaction: 3, autonomy: 3, clarity: 3, burden: 2, note: '' };
  const sl = (k, l, hint) => `<label class="f">${l} <span class="tiny muted" style="font-weight:400">${hint}</span></label><div class="chips">${[1, 2, 3, 4, 5].map((n) => radioChip('ck' + k, n, n, c[k] === n)).join('')}</div>`;
  openModal(`<h2>주간 체크인</h2><p class="small muted mt0">${fmtDate(wk)} 주 · 1분이면 충분해요</p>
  ${sl('satisfaction', '이번 주 자유시간에 얼마나 만족하나요?', '1 전혀 ~ 5 매우')}
  ${sl('autonomy', '이번 주 시간은 내가 선택해서 썼다', '1 전혀 ~ 5 매우')}
  ${sl('clarity', '내가 중요하게 여기는 방향을 설명할 수 있다', '1 전혀 ~ 5 매우')}
  ${sl('burden', '이 앱이 부담스럽거나 강요처럼 느껴졌다', '1 전혀 ~ 5 매우')}
  <label class="f" for="ckN">다음 주의 나에게 한마디 (선택)</label><textarea id="ckN" style="min-height:60px">${esc(c.note)}</textarea>
  <div class="row mt24" style="justify-content:flex-end"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="saveCheckin()">저장</button></div>`);
}
function saveCheckin() {
  const wk = thisWeek(); const c = { week: wk, at: new Date().toISOString(), note: val('ckN') };
  ['satisfaction', 'autonomy', 'clarity', 'burden'].forEach((k) => c[k] = +(picked('ck' + k)[0] || 3));
  S.checkins = S.checkins.filter((x) => x.week !== wk); S.checkins.push(c); save(); closeModal(); if (crisisCheck(c.note)) return;
  toast(c.burden >= 4 ? '부담이 컸군요. 이번 주는 덜 해도 괜찮아요' : '체크인을 저장했어요'); render();
}
function vReflection(id) {
  const e = S.experiences.find((x) => x.id === id); if (!e) return '<p>기록을 찾을 수 없어요.</p>';
  const flow = D.reflectionFlow, r = e.reflection || [], stepIdx = r.length, finished = stepIdx >= flow.length;
  const nextQ = !finished ? (ui.chat[id] || flow[stepIdx].q) : null;
  return `<button class="link small" onclick="go('reflect')">‹ 경험 목록</button>
  <div class="eyebrow mt16">대화형 회고</div><h1>${esc(e.title)}</h1>
  <div class="row"><span class="tag">${catLabel(e.cat)}</span><span class="small muted">${fmtDate(e.date)} · 즐거움 ${e.joy}/5 · ${{ up: '에너지 채워짐', flat: '에너지 그대로', down: '에너지 소모' }[e.energy] || ''}</span><button class="link small" style="color:var(--danger)" onclick="delExp('${id}')">삭제</button></div>
  ${(e.pillars || []).length || e.who ? `<div class="row mt8">${(e.pillars || []).map((p) => `<span class="tag gold">${esc(p)}</span>`).join('')}${e.who ? `<span class="small muted">함께: ${esc(e.who)}</span>` : ''}</div>` : ''}
  ${e.note ? `<p class="muted">${esc(e.note)}</p>` : ''}
  <div class="card mt16"><div class="chat" id="chatbox">
    ${r.map((x) => `<div class="msg q">${esc(x.q)}${x.ai ? '<span class="src">AI 동반자의 질문</span>' : ''}</div><div class="msg a">${esc(x.a)}</div>`).join('')}
    ${!finished ? `<div class="msg q">${esc(nextQ)}${ui.chat[id] ? '<span class="src">AI 동반자의 질문</span>' : ''}</div>` : ''}
  </div>
  ${!finished ? `${flow[stepIdx].k === 'value' ? `<div class="chips mt16">${[...new Set([...S.profile.values, ...D.values])].slice(0, 14).map((v) => chip('rvV', v, (e.values || []).includes(v), 'gold')).join('')}</div>` : ''}
    <div class="row mt16"><textarea id="rvA" style="min-height:64px;flex:1" placeholder="편하게 적어 주세요. 건너뛰어도 괜찮아요."></textarea></div>
    <div class="row mt8" style="justify-content:space-between"><span class="tiny muted">${stepIdx + 1} / ${flow.length}${aiReady() ? ' · AI 동반자 연결됨' : ''}</span><div class="row"><button class="link small" onclick="answerReflect('${id}',true)">건너뛰기</button><button class="btn" id="rvBtn" onclick="answerReflect('${id}')">답하기</button></div></div>`
      : `<div class="card sage flat mt16"><h3 class="mt0">회고를 마쳤어요</h3>${(e.values || []).length ? `<p class="mt0">이 경험에서 드러난 가치: ${e.values.map((v) => `<span class="tag gold">${esc(v)}</span>`).join(' ')}</p>` : ''}<p class="small muted">이 경험이 나의 방향에 무언가를 더했다면, 선언문을 고쳐 써 보세요. 아무것도 바꾸지 않아도 좋아요.</p>
      <div class="row"><button class="btn sm" onclick="go('direction')">선언문 고쳐 쓰기</button><button class="btn sm ghost" onclick="go('time')">다음 주 설계</button><button class="btn sm ghost" onclick="openCheckin()">주간 체크인</button></div></div>`}
  </div>${reflectTogetherBox(e)}`;
}
async function answerReflect(id, skip) {
  const e = S.experiences.find((x) => x.id === id), flow = D.reflectionFlow, i = e.reflection.length;
  const a = skip ? '(건너뜀)' : val('rvA'); if (!skip && !a && flow[i].k !== 'value') return toast('적거나 건너뛰기를 눌러 주세요');
  if (flow[i].k === 'value') e.values = picked('rvV');
  const qText = ui.chat[id] || flow[i].q;
  e.reflection.push({ k: flow[i].k, q: qText, a: a || (e.values.length ? e.values.join(', ') : '(건너뜀)'), ai: !!ui.chat[id] });
  delete ui.chat[id]; save();
  if (crisisCheck(a)) { render(); return; }
  const nxt = flow[i + 1];
  if (nxt && aiReady() && !skip && nxt.k !== 'value') {
    const b = $('rvBtn'); if (b) { b.disabled = true; b.textContent = '생각 중…'; }
    try {
      const conv = e.reflection.map((x) => `Q: ${x.q}\nA: ${x.a}`).join('\n');
      const out = await ai([{ role: 'user', content: `경험: ${e.title}\n지금까지의 회고:\n${conv}\n\n다음 회고 단계의 목적: "${nxt.q}"\n사용자의 답을 한 문장으로 짧게 비춰 준 뒤, 이 목적에 맞는 열린 질문 하나만 해 줘. 해석이나 조언, 평가는 하지 마. 두 문장 이내.` }]);
      ui.chat[id] = out.trim();
    } catch { /* fixed question fallback */ }
  }
  render();
}
function delExp(id) { if (!confirm('이 경험 기록을 삭제할까요?')) return; S.experiences = S.experiences.filter((x) => x.id !== id); Object.values(S.weeks).forEach((w) => w.plans.forEach((p) => { if (p.expId === id) p.expId = null; })); save(); go('reflect'); }

/* ---------- worldview ---------- */
function vWorldview() {
  const vs = S.manifesto.versions, cut = addDays(ymd(), -28);
  const count = (arr) => arr.reduce((m, e) => { (e.values || []).forEach((v) => m[v] = (m[v] || 0) + 1); return m; }, {});
  const recent = count(S.experiences.filter((e) => e.date >= cut)), before = count(S.experiences.filter((e) => e.date < cut));
  const allV = [...new Set([...Object.keys(recent), ...Object.keys(before)])].sort((a, b) => (recent[b] || 0) - (recent[a] || 0));
  const maxV = Math.max(1, ...allV.map((v) => Math.max(recent[v] || 0, before[v] || 0)));
  const prev = vs.length >= 2 ? vs[vs.length - 2] : null, cur = vs[vs.length - 1];
  const closed = S.inquiries.filter((q) => q.status === 'closed');
  return `<div class="eyebrow">나의 세계관 · Worldview</div><h1>질문·가치·경험의 연결</h1>
  <p class="lead">한 번 완성되는 것이 아니라 경험을 통해 계속 수정되는 지도입니다.</p>
  <div class="card">${worldMap()}<div class="legend mt8"><span><i style="background:#a07845"></i>가치</span><span><i style="background:#285947"></i>탐구 질문</span><span><i style="background:#8fb4a0"></i>경험</span><span><i style="background:#cbd8d0"></i>관심사</span></div></div>
  <div class="grid g2 mt16">
  ${pillarBalance()}
  <div class="card"><h3 class="mt0">경험에서 드러난 가치</h3><p class="tiny muted mt0">최근 4주 vs 그 이전 · 회고에서 내가 고른 가치</p>
  ${allV.length ? allV.map((v) => `<div class="mt8"><div class="row between small"><b>${esc(v)}</b><span class="muted">${recent[v] || 0} / ${before[v] || 0}</span></div><div class="bar"><i style="width:${(recent[v] || 0) / maxV * 100}%"></i></div><div class="bar gold" style="height:4px;margin-top:2px;opacity:.6"><i style="width:${(before[v] || 0) / maxV * 100}%"></i></div></div>`).join('') : '<p class="muted small">회고에서 가치를 고르면 여기에 쌓여요.</p>'}
  ${S.profile.values.length ? `<p class="small mt16"><span class="muted">처음 고른 가치 중 아직 경험에 나타나지 않은 것:</span> ${S.profile.values.filter((v) => !allV.includes(v)).map((v) => `<span class="tag line">${esc(v)}</span>`).join(' ') || '없음'}</p>` : ''}</div>
  <div class="card"><h3 class="mt0">선언문의 변화</h3>${cur ? (prev ? `<div class="diff"><div><div class="tiny muted">이전 · ${prev.at.slice(0, 10)}</div><pre>${esc(prev.text)}</pre></div><div><div class="tiny muted">현재 · ${cur.at.slice(0, 10)}</div><pre>${esc(cur.text)}</pre></div></div>` : `<div class="manifesto">${esc(cur.text)}</div><p class="tiny muted">한 번 더 고쳐 쓰면 이전과 비교할 수 있어요.</p>`)
      : '<p class="muted small">아직 선언문이 없어요.</p>'}
  ${vs.length > 2 ? `<details class="mt16"><summary>모든 버전 (${vs.length})</summary>${[...vs].reverse().map((v) => `<div class="mt8"><div class="tiny muted">${v.at.slice(0, 16).replace('T', ' ')}</div><div style="white-space:pre-wrap" class="small">${esc(v.text)}</div></div>`).join('')}</details>` : ''}
  <button class="btn sm ghost mt16" onclick="go('direction')">고쳐 쓰기</button></div></div>
  ${closed.length ? `<section><h2>마무리한 질문과 바뀐 생각</h2><div class="card flat"><ul class="list">${closed.map((q) => `<li><b>${esc(q.question)}</b><div class="small muted" style="white-space:pre-wrap">${esc(q.insight || '(소감 없음)')}</div></li>`).join('')}</ul></div></section>` : ''}
  <section><div class="card sage"><h3 class="mt0">기록은 언제나 나의 것</h3><p class="small muted mt0">나의 세계관을 마크다운 문서로 내보내 Notion이나 Obsidian 같은 개인 지식 저장소로 옮길 수 있어요.</p><div class="row"><button class="btn sm" onclick="exportMd()">마크다운 내보내기</button><button class="btn sm ghost" onclick="exportJson()">전체 데이터(JSON)</button></div></div></section>`;
}
function worldMap() {
  const W = 760, H = 560, cx = W / 2, cy = H / 2;
  const vals = [...new Set([...S.profile.values, ...S.experiences.flatMap((e) => e.values || [])])].slice(0, 10);
  const inqs = S.inquiries.slice(0, 8);
  const ints = S.profile.interests.filter((s) => !vals.includes(s)).slice(0, 8);
  const exps = [...S.experiences].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);
  if (!vals.length && !inqs.length && !exps.length) return '<div class="empty">가치를 고르고, 질문을 만들고, 경험을 기록하면 지도가 그려져요.</div>';
  const ring = (arr, r, off = 0) => arr.map((x, i) => ({ x, px: cx + r * Math.cos(off + i / arr.length * 2 * Math.PI - Math.PI / 2), py: cy + r * Math.sin(off + i / arr.length * 2 * Math.PI - Math.PI / 2) }));
  const nv = ring(vals, 105), ni = ring([...inqs.map((q) => ({ t: 'q', q })), ...ints.map((s) => ({ t: 'i', s }))], 185, 0.2), ne = ring(exps, 255, 0.1);
  const pos = {}; nv.forEach((n) => pos['v:' + n.x] = n); ni.forEach((n) => pos[n.x.t === 'q' ? 'q:' + n.x.q.id : 'i:' + n.x.s] = n); ne.forEach((n) => pos['e:' + n.x.id] = n);
  const L = []; const line = (a, b, c, w = 1) => { if (a && b) L.push(`<line x1="${a.px.toFixed(1)}" y1="${a.py.toFixed(1)}" x2="${b.px.toFixed(1)}" y2="${b.py.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`); };
  nv.forEach((n) => line({ px: cx, py: cy }, n, '#e6d6bb', 1.2));
  ne.forEach((n) => { (n.x.values || []).forEach((v) => line(n, pos['v:' + v], '#d9c3a0')); if (n.x.inquiryId) line(n, pos['q:' + n.x.inquiryId], '#9dbcab', 1.4); });
  inqs.forEach((q) => (q.interests || []).forEach((s) => line(pos['q:' + q.id], pos['i:' + s], '#cbd8d0')));
  const short = (s, n = 9) => s.length > n ? s.slice(0, n) + '…' : s;
  const node = (n, r, fill, label, tc = '#20332e', tip = label) => `<g><title>${esc(tip)}</title><circle cx="${n.px.toFixed(1)}" cy="${n.py.toFixed(1)}" r="${r}" fill="${fill}"/><text x="${n.px.toFixed(1)}" y="${(n.py + r + 13).toFixed(1)}" font-size="11.5" text-anchor="middle" fill="${tc}">${esc(short(label))}</text></g>`;
  return `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="나의 세계관 지도">${L.join('')}
  <circle cx="${cx}" cy="${cy}" r="30" fill="#173f38"/><text x="${cx}" y="${cy + 5}" font-size="14" text-anchor="middle" fill="#fff" font-weight="700">나</text>
  ${nv.map((n) => node(n, 9, '#a07845', n.x, '#7a5a2f')).join('')}
  ${ni.map((n) => n.x.t === 'q' ? node(n, 8, '#285947', n.x.q.question, '#173f38', n.x.q.question) : node(n, 6, '#cbd8d0', n.x.s, '#5e6c66')).join('')}
  ${ne.map((n) => node(n, 5 + (n.x.joy || 3), '#8fb4a0', n.x.title, '#5e6c66', `${n.x.date} ${n.x.title}`)).join('')}</svg>`;
}

/* ---------- together ---------- */
function vTogetherLegacy() {
  const ints = S.profile.interests;
  const gs = [...D.gatherings].sort((a, b) => b.i.filter((x) => ints.includes(x)).length - a.i.filter((x) => ints.includes(x)).length);
  return `<div class="eyebrow">관계·모임 · Together</div><h1>공통의 질문으로 만나기</h1>
  <p class="lead">경쟁이나 팔로워가 아니라, 같은 질문과 상호 기여로 연결되는 소규모 모임.</p>
  <div class="notice">지금은 <b>수동 실험 단계</b>예요. 아래 프로그램은 운영자가 직접 큐레이션하는 예시이며, 자동 매칭이나 온라인 신청 시스템은 아직 없어요. ‘관심 있어요’는 이 기기에만 저장되고 외부로 전송되지 않습니다.</div>
  <div class="grid g2 mt16">${gs.map((g) => { const on = S.gatherInterest.includes(g.id), m = g.i.filter((x) => ints.includes(x)); return `<div class="card"><div class="row between"><span class="tag line">예시 프로그램</span><span class="tiny muted">${g.w} · ${g.cost}</span></div><h3 class="mt8">${esc(g.t)}</h3><p class="small muted mt0">${esc(g.d)}</p>
  <div class="row between"><div class="row">${g.i.map((x) => `<span class="tag ${m.includes(x) ? 'gold' : ''}">${esc(x)}</span>`).join('')}</div><button class="btn sm ${on ? '' : 'soft'}" onclick="toggleGather('${g.id}')">${on ? '✓ 관심 있음' : '관심 있어요'}</button></div></div>`; }).join('')}</div>
  <section><h2>내가 열고 싶은 모임</h2><div class="card flat"><ul class="list">${S.gatherIdeas.map((x, i) => `<li class="item"><span>${esc(x.t)}</span><button class="link tiny" onclick="S.gatherIdeas.splice(${i},1);save();render()">빼기</button></li>`).join('') || '<li class="muted small">작은 모임 아이디어를 적어 두세요. 검증되면 함께 열어요.</li>'}</ul>
  <div class="row"><input type="text" id="gIdea" placeholder="예: 동네 도서관 철학 산책" style="flex:1"><button class="btn sm" onclick="const t=val('gIdea');if(t){S.gatherIdeas.push({t,at:new Date().toISOString()});save();render()}">기록</button></div></div></section>
  <section><h2>모임 안전 원칙</h2><div class="card sage"><ul class="small" style="margin:0;padding-left:18px;line-height:1.9"><li>6명 이하 소규모, 첫 만남은 공개된 장소에서</li><li>연락처·주소 등 개인정보는 본인이 원할 때만 공개</li><li>불편한 상황은 언제든 신고·차단하고 중도에 떠날 수 있음</li><li>상업적 이해관계(유료·제휴)는 항상 명확히 표시</li><li>참여하지 않는 것도 존중받는 선택</li></ul></div></section>`;
}
function toggleGather(id) { const a = S.gatherInterest, i = a.indexOf(id); i >= 0 ? a.splice(i, 1) : a.push(id); save(); render(); }

/* ---------- settings ---------- */
function vSettings() {
  const a = S.settings.ai;
  return `<div class="eyebrow">설정·원칙</div><h1>나의 데이터, 나의 규칙</h1>
  ${accountCard()}
  <div class="grid g2 mt16">
  <div class="card"><h3 class="mt0">AI 동반자 연결 (선택)</h3><p class="small muted mt0">AI 없이도 모든 기능을 쓸 수 있어요. 연결하면 탐구 대화, 하위 질문 제안, 회고 질문이 더 개인화됩니다. 본인의 OpenAI 호환 API 키를 쓰며, 키와 대화는 이 기기에서 해당 제공자에게 직접 전송됩니다.</p>
    <label class="f" for="aiB">API 주소</label><input type="url" id="aiB" value="${esc(a.base)}">
    <div class="chips mt8"><span class="chip" onclick="$('aiB').value='https://openrouter.ai/api/v1';$('aiM').value='openrouter/auto'">OpenRouter</span><span class="chip" onclick="$('aiB').value='https://api.openai.com/v1'">OpenAI</span><span class="chip" onclick="$('aiB').value='https://generativelanguage.googleapis.com/v1beta/openai'">Gemini</span></div>
    <label class="f" for="aiM">모델 이름</label><input type="text" id="aiM" value="${esc(a.model)}" placeholder="제공자의 모델 ID">
    <label class="f" for="aiK">API 키</label><input type="password" id="aiK" value="${esc(a.key)}" placeholder="sk-..." autocomplete="off">
    <div class="row mt16"><button class="btn" onclick="saveAi()">저장</button><button class="btn ghost" onclick="testAi()">연결 테스트</button>${a.key ? '<button class="link small" onclick="S.settings.ai.key=\'\';save();render()">키 지우기</button>' : ''}</div><p id="aiOut" class="small"></p>
    <p class="tiny muted">공용 기기라면 키를 저장하지 마세요. 사용량과 비용은 해당 제공자 계정에 청구됩니다.</p></div>
  <div class="card"><h3 class="mt0">데이터</h3><p class="small muted mt0">${cloud.user ? '기록은 이 기기와 내 계정(서울 리전)에 함께 저장돼요.' : '로그인하지 않으면 기록은 이 브라우저에만 저장돼요. 브라우저 데이터를 지우면 함께 사라지니 로그인하거나 가끔 내보내 두세요.'}</p>
    <div class="stack"><div class="row"><button class="btn soft" onclick="exportJson()">JSON 백업</button><button class="btn soft" onclick="exportMd()">마크다운 내보내기</button></div>
    <div><label class="f mt0" for="imp">백업 불러오기</label><input type="file" id="imp" accept="application/json" onchange="importJson(this.files[0])"></div>
    <div class="row"><button class="btn ghost" onclick="loadDemo()">예시 데이터 불러오기</button><button class="btn danger" onclick="resetAll()">모든 기록 삭제</button></div></div>
    <p class="tiny muted mt16">기록 ${S.experiences.length}개 · 질문 ${S.inquiries.length}개 · 체크인 ${S.checkins.length}개 · 선언문 ${S.manifesto.versions.length}버전</p></div>
  </div>
  <section><h2>인간다움을 지키는 설계 원칙</h2><div class="grid g2">${[
    ['자율성', 'AI는 제안하고 인간은 선택한다. 목표와 활동을 강요하지 않으며 언제든 거절, 수정, 중단할 수 있다.'],
    ['다원성', '정답으로서의 좋은 삶은 없다. 다양한 관점과 출처를 제시하고 특정 이념이나 삶의 방식을 유도하지 않는다.'],
    ['현실 연결', '화면 밖의 삶을 우선한다. 푸시 알림, 연속 기록 보상, 체류시간 경쟁이 없다.'],
    ['프라이버시와 안전', '내면의 데이터는 개인의 것이다. 서버 없는 로컬 저장, 비공개 기본값, 언제든 내보내기·삭제.'],
    ['포용성', '비용이 적은 활동을 기본으로 제안한다. 전문적 도움이 필요한 상황을 AI가 대체하지 않는다.']
  ].map(([t, d], i) => `<div class="card flat principle"><span class="n">${i + 1}</span><div><b>${t}</b><div class="small muted">${d}</div></div></div>`).join('')}</div></section>
  <section><div class="card gold"><h3 class="mt0">도움이 필요할 때</h3><p class="small mt0">${D.helplines.map((h) => `${h.n} <a href="tel:${h.v}"><b>${h.v}</b></a>`).join(' · ')} · 긴급 시 112/119</p></div></section>
  <p class="tiny muted mt24">시간의 설계자 MVP v0.1 · 2026.12 · 「의미의 결핍」 보고서와 서비스 기획안(v1.0)을 바탕으로 만든 검증용 프로토타입입니다. <a href="https://groot512.github.io/hub/time-architect/time_architect_service_plan.html" target="_blank" rel="noopener">기획안 보기</a></p>`;
}
function vMore() {
  return `<h1>전체 메뉴</h1>${cloud.available ? `<div class="mt16">${accountCard()}</div>` : ''}<div class="grid mt16">${[['direction', '나의 방향', '관심사·가치·개인 선언문'], ['diagnose', '나다움 진단', '아름다운 나 = 나다운 나, 10가지 셀프 진단'], ['worldview', '나의 세계관', '질문·가치·경험의 연결 지도'], ['together', '관계·나눔', '멘토·튜터가 되고, 배움을 청하고, 모임에 참여'], ['wallet', '가치 지갑', '햇살 · 소금 · 긍정에너지 · 시간'], ['methods', '탐구 방법', '질문을 탐색하는 11가지 방법'], ['vision', '비전', '사람을 사람답게: 취향 · 취미 · 교양 · 나눔'], ['settings', '설정·원칙', 'AI 연결, 데이터 내보내기, 설계 원칙']].map(([k, t, d]) => `<a class="card row" style="text-decoration:none;color:inherit" href="#/${k}">${ico(k)}<div><b>${t}</b><div class="small muted">${d}</div></div></a>`).join('')}</div>`;
}
function saveAi() { S.settings.ai = { base: val('aiB').replace(/\/$/, ''), model: val('aiM'), key: val('aiK') }; save(); toast('저장했어요'); render(); }
async function testAi() { saveAi(); const o = $('aiOut'); o.textContent = '테스트 중…'; try { const r = await ai([{ role: 'user', content: '연결 확인입니다. "연결됐어요" 한 마디만 답해 줘.' }]); $('aiOut').textContent = '✓ ' + r.slice(0, 80); } catch (e) { $('aiOut').textContent = '✕ ' + e.message; } }

const SYSTEM = `너는 '시간의 설계자' 서비스의 탐구·성찰 동반자다. 원칙:
1) 제안하되 결정하지 않는다. 삶의 목적, 가치관, 선택을 대신 정하지 않는다.
2) 정답으로서의 좋은 삶은 없다. 다양한 관점을 제시하고 특정 이념이나 삶의 방식을 유도하지 않는다.
3) 화면 밖의 경험, 관계, 쉼과 여백을 존중한다. 생산성이나 성취를 강요하지 않는다.
4) 사실을 말할 때는 확인 가능한 출처 유형을 함께 제시하고 불확실하면 그렇다고 말한다.
5) 자해·자살 등 위기 신호가 보이면 공감한 뒤 자살예방 상담전화 109, 정신건강 위기상담 1577-0199 등 전문 도움을 안내한다. 너는 상담이나 치료를 대신하지 않는다.
한국어로, 따뜻하고 간결하게(최대 6문장) 답한다.`;
async function ai(messages) {
  const { base, model, key } = S.settings.ai; if (!key) throw new Error('설정에서 API 키를 먼저 연결하세요');
  const msgs = messages[0]?.role === 'system' ? [{ role: 'system', content: SYSTEM + '\n\n' + messages[0].content }, ...messages.slice(1)] : [{ role: 'system', content: SYSTEM }, ...messages];
  const res = await fetch(base.replace(/\/$/, '') + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, 'HTTP-Referer': location.origin, 'X-Title': 'The Time Architect' }, body: JSON.stringify({ model, messages: msgs, temperature: 0.7, max_tokens: 600 }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error?.message || `요청 실패 (${res.status})`);
  const out = j.choices?.[0]?.message?.content; if (!out) throw new Error('빈 응답'); return out;
}

/* ---------- export / import ---------- */
function download(name, text, type) { const b = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
function exportJson() { const c = JSON.parse(JSON.stringify(S)); c.settings.ai.key = ''; download(`time-architect-${ymd()}.json`, JSON.stringify(c, null, 2), 'application/json'); toast('백업 파일을 내려받았어요 (API 키 제외)'); }
function exportMd() {
  const p = S.profile, L = [`# 나의 시간 설계 기록 (${ymd()})`, '', '## 나의 방향', `- 주당 자유시간: ${p.weeklyHours}시간`, `- 관심사: ${p.interests.join(', ')}`, `- 가치: ${p.values.join(', ')}`, '', '### 개인 선언문', S.manifesto.text || '(없음)', ''];
  Object.entries(p.answers).filter(([, a]) => a).forEach(([q, a]) => L.push(`**${q}**`, a, ''));
  L.push('## 탐구 질문');
  S.inquiries.forEach((q) => { L.push(`### ${q.question} (${{ open: '탐구 중', rest: '쉬는 중', closed: '마무리' }[q.status]})`); if (q.why) L.push(q.why); q.subqs.forEach((s) => L.push(`- [${s.done ? 'x' : ' '}] ${s.t}`)); Object.entries(q.lenses).filter(([, v]) => v).forEach(([k, v]) => L.push(`- **${k}**: ${v}`)); q.sources.forEach((s) => L.push(`- 출처: [${s.title || s.url}](${s.url})${s.lens ? ` · ${s.lens}` : ''}`)); q.notes.forEach((n) => L.push(`> ${n.t.replace(/\n/g, '\n> ')}`)); if (q.insight) L.push(`**바뀐 생각:** ${q.insight}`); L.push(''); });
  L.push('## 경험과 회고');
  [...S.experiences].sort((a, b) => a.date.localeCompare(b.date)).forEach((e) => { L.push(`### ${e.date} · ${e.title}`, `${catLabel(e.cat)} · 즐거움 ${e.joy}/5 · 가치: ${(e.values || []).join(', ') || '-'}`); if (e.note) L.push(e.note); (e.reflection || []).forEach((r) => L.push(`- **${r.q}** ${r.a}`)); L.push(''); });
  download(`time-architect-${ymd()}.md`, L.join('\n'), 'text/markdown'); toast('마크다운을 내려받았어요');
}
function importJson(file) { if (!file) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!d.profile) throw 0; if (!confirm('현재 기록을 백업 파일로 바꿀까요?')) return; const key = S.settings.ai.key; S = Object.assign(fresh(), d); if (!S.settings.ai.key) S.settings.ai.key = key; save(); toast('불러왔어요'); go('home'); render(); } catch { toast('올바른 백업 파일이 아니에요'); } }; r.readAsText(file); }
function resetAll() { if (!confirm(cloud.user ? '이 기기와 내 계정의 모든 기록을 비울까요? 되돌릴 수 없어요.' : '모든 기록을 이 기기에서 삭제할까요? 되돌릴 수 없어요.')) return; store.removeItem(KEY); S = fresh(); ui.ob = null; toast('삭제했어요'); go('direction'); render(); }

/* ---------- demo ---------- */
function loadDemo() {
  if (cloud.user) return toast('예시 데이터는 로그아웃 상태에서만 볼 수 있어요 (내 기록 보호)');
  if (S.profile.onboarded && !confirm('예시 데이터로 현재 기록을 덮어쓸까요?')) return;
  const key = S.settings.ai.key, wk = thisWeek(), lw = addDays(wk, -7), lw2 = addDays(wk, -14), ago = (n) => new Date(Date.now() - n * 864e5).toISOString();
  S = fresh(); S.settings.ai.key = key;
  S.profile = { name: '', weeklyHours: 6, energy: 'am', interests: ['자연', '사람', '배움', '지역', '역사'], values: ['평온', '관계', '배움', '자연'], answers: { [D.discoveryPrompts[0]]: '요즘 쉬는 시간에 영상만 보다가 하루가 끝나는 게 허전하다.', [D.discoveryPrompts[4]]: '동네의 숲과 사람들 이야기를 기록하고 싶다. 천천히 걷고, 배우고, 나누고 싶다.', '다음 한 달 동안 해 보고 싶은 작은 경험 하나는?': '주말 아침 숲길 산책 모임에 한 번 나가 보기' }, onboarded: true };
  const m1 = '나는 평온과 관계를 소중히 여긴다.\n자연과 배움에 대한 호기심을 실제 경험으로 옮기고 싶다.\n쉼과 여백도 삶의 일부로 존중한다.';
  const m2 = '나는 평온과 관계를 소중히 여긴다.\n동네의 숲과 사람들의 이야기를 천천히 알아가며 기록하는 사람이 되고 싶다.\n혼자 걷는 시간과 함께 걷는 시간 모두 나를 채운다는 것을 알았다.\n쉼과 여백도 삶의 일부로 존중한다.';
  S.manifesto = { text: m2, versions: [{ text: m1, at: ago(16) }, { text: m2, at: ago(2) }] };
  const q1 = { id: uid(), question: '나는 왜 요즘 무료한가?', why: '쉬는 시간이 늘었는데 오히려 허전하다.', interests: ['사람', '배움'], status: 'closed', insight: '시간이 없어서가 아니라, 내가 고른 시간이 없어서였다. 혼자 소비하는 시간보다 누군가와 걷는 시간이 오래 남는다.', subqs: [{ t: '최근에 시간 가는 줄 몰랐던 순간은?', done: true }, { t: '무료할 때 나는 주로 무엇을 하나?', done: true }], lenses: { 생활: '퇴근 후 휴대폰을 보는 시간이 하루 2시간이 넘는다.', 철학: '무료함은 시간이 남는 것이 아니라 의미가 비어 있는 상태일 수 있다.' }, sources: [], notes: [{ t: '무료함은 신호일 수도 있겠다. 다른 걸 원한다는.', at: ago(18) }], chat: [], createdAt: ago(20) };
  const q2 = { id: uid(), question: '우리 동네 숲에는 어떤 생명이 살고 있을까?', why: '매일 지나치는 숲인데 나무 이름 하나 모른다.', interests: ['자연', '배움', '지역'], status: 'open', subqs: [{ t: '이번 주에 알아볼 수 있는 나무 3가지는?', done: true }, { t: '겨울에 볼 수 있는 새는 무엇일까?', done: false }, { t: '이 숲은 언제부터 있었을까?', done: false }], lenses: { 과학: '참나무류는 도토리 모양으로 구분할 수 있다고 한다.', 역사: '', 생활: '토요일 아침 산책 때 나무껍질 사진 찍기' }, sources: [{ title: '국립수목원 국가생물종지식정보시스템', url: 'https://www.nature.go.kr', lens: '과학' }], notes: [{ t: '처음으로 숲이 배경이 아니라 장소처럼 느껴졌다.', at: ago(5) }], chat: [], createdAt: ago(12) };
  S.inquiries = [q2, q1];
  const ex = (d, t, c, extra) => ({ id: uid(), title: t, date: d, cat: c, selfChosen: 'yes', offline: true, joy: 4, energy: 'up', with: 'solo', inquiryId: '', note: '', values: [], reflection: [], createdAt: new Date().toISOString(), ...extra });
  S.experiences = [
    ex(addDays(lw2, 2), '휴대폰 없이 동네 한 바퀴 걷기', 'experience', { joy: 3, values: ['평온'], inquiryId: q1.id, reflection: [{ k: 'fact', q: D.reflectionFlow[0].q, a: '저녁에 40분 걸었다.' }, { k: 'moment', q: D.reflectionFlow[1].q, a: '놀이터에서 아이들 웃음소리를 들었을 때.' }] }),
    ex(addDays(lw2, 5), '오랜 친구에게 먼저 전화하기', 'relation', { joy: 5, with: 'with', values: ['관계'], inquiryId: q1.id, reflection: [{ k: 'fact', q: D.reflectionFlow[0].q, a: '대학 친구와 한 시간 통화.' }, { k: 'feel', q: D.reflectionFlow[2].q, a: '생각보다 마음이 많이 채워졌다.' }] }),
    ex(addDays(lw, 1), '나무·새 이름 3가지 알아보기', 'explore', { joy: 4, values: ['배움', '자연'], inquiryId: q2.id }),
    ex(addDays(lw, 5), '토요 숲길 산책 모임 참여', 'relation', { joy: 5, with: 'with', values: ['관계', '자연', '평온'], inquiryId: q2.id, reflection: D.reflectionFlow.map((f, i) => ({ k: f.k, q: f.q, a: ['동네 숲길을 5명과 90분 걸었다.', '처음 만난 분이 직박구리 소리를 알려 줬을 때.', '편안하고 에너지가 채워졌다.', '관계, 자연', '다음 주는 혼자 걸으며 이번에 들은 새를 찾아보고 싶다.'][i] })) }),
    ex(addDays(lw, 6), '아무것도 하지 않는 30분', 'rest', { joy: 3, energy: 'flat', values: ['평온'] }),
    ex(addDays(wk, Math.min(1, todayIdx())), '도서관에서 숲 생태 책 고르기', 'explore', { joy: 4, values: ['배움'], inquiryId: q2.id, selfChosen: 'yes' })
  ];
  S.checkins = [{ week: lw2, satisfaction: 2, autonomy: 2, clarity: 2, burden: 2, note: '', at: ago(14) }, { week: lw, satisfaction: 4, autonomy: 4, clarity: 3, burden: 1, note: '함께 걷는 게 좋았다.', at: ago(7) }];
  const w = week(wk); w.free = { '1-pm': true, '2-pm': true, '5-am': true, '6-pm': true };
  w.plans = [{ id: uid(), t: '겨울 새 이름 알아보기', c: 'explore', m: 45, day: 1, part: 'pm', done: todayIdx() > 1, inq: q2.id }, { id: uid(), t: '책 한 챕터 읽고 세 줄 남기기', c: 'explore', m: 40, day: 2, part: 'pm', done: false }, { id: uid(), t: '혼자 숲길 걸으며 새 소리 찾기', c: 'experience', m: 90, day: 5, part: 'am', done: false, inq: q2.id }, { id: uid(), t: '창밖·하늘 바라보며 차 한 잔', c: 'rest', m: 20, day: 6, part: 'pm', done: false }];
  S.gatherInterest = ['g1'];
  const pl = ['취향', '취미', '교양', '나눔']; S.experiences.forEach((e, i) => { e.pillars = [pl[i % 4]]; e.together = []; });
  S.experiences[3].together = [{ from: '숙진', answers: [{ q: '그날 가장 기억에 남는 장면은?', a: '직박구리 소리에 다 같이 멈춰 섰던 순간.' }], at: ago(6), mode: '오프라인' }];
  S.share.profile = { name: '', intro: '숲과 동네 이야기를 좋아하는 사람', teach: [{ t: '엑셀 기초', desc: '가계부 정리부터', mode: '온라인' }], learn: [{ t: '동네 나무·들꽃 이름', desc: '', mode: '오프라인' }], contact: '' };
  S.share.sessions = [{ id: uid(), role: 'learner', who: '숲길 할머니', topic: '동네 나무 이름 산책', date: addDays(lw, 5), hours: 1.5, mode: '오프라인', thanked: true }, { id: uid(), role: 'mentor', who: '동네 청년 H', topic: '엑셀 가계부 만들기', date: addDays(lw, 3), hours: 2, mode: '온라인', confirmed: true }];
  S.wallet.tx.push({ id: uid(), kind: 'time', amt: 1.5, dir: 'out', who: '숲길 할머니', memo: '동네 나무 이름 산책', src: 'session', at: ago(9) }, { id: uid(), kind: 'sun', amt: 2, dir: 'out', who: '숲길 할머니', memo: '덕분에 숲이 달라 보여요', src: 'gift', at: ago(9) }, { id: uid(), kind: 'time', amt: 2, dir: 'in', who: '동네 청년 H', memo: '엑셀 가계부 만들기', src: 'session', at: ago(10) }, { id: uid(), kind: 'sun', amt: 3, dir: 'in', who: '동네 청년 H', memo: '차근차근 알려 주셔서 고마워요', src: 'gift', at: ago(10) }, { id: uid(), kind: 'salt', amt: 1, dir: 'in', who: '동네 청년 H', memo: '', src: 'gift', at: ago(10) });
  S.diag = [{ id: uid(), tool: 'pillars', at: ago(15), scores: { 취향: 0.5, 취미: 0.33, 교양: 0.58, 나눔: 0.25 }, data: {} }, { id: uid(), tool: 'pillars', at: ago(1), scores: { 취향: 0.58, 취미: 0.5, 교양: 0.67, 나눔: 0.5 }, data: {} }, { id: uid(), tool: 'values', at: ago(14), scores: {}, data: { top: ['내면의 평화', '우정', '생태', '지식', '너그러움'], very: [], imp: [] } }, { id: uid(), tool: 'wheel', at: ago(14), scores: { '몸과 건강': 0.6, '마음과 쉼': 0.4, '관계와 가족': 0.7, '배움과 교양': 0.6, '취미와 놀이': 0.3, '취향과 아름다움': 0.5, '나눔과 공동체': 0.3, '일과 성장': 0.6 }, data: { focus: '취미와 놀이' } }];
  ui.ob = null; save(); closeModal(); toast('예시 데이터를 불러왔어요'); go('home'); render();
}

/* ---------- boot ---------- */
initCloud();
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

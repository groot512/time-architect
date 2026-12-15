/* 시간의 설계자 — 로그인(Google) · 클라우드 동기화 (Firebase Auth + Firestore, 서울 리전) */
'use strict';
const FB_CONFIG = {
  apiKey: 'AIzaSyD9PK8nTr-ruUoEHlrlM00zPNNlsygybT8',
  authDomain: 'time-architect-862ae.firebaseapp.com',
  projectId: 'time-architect-862ae',
  storageBucket: 'time-architect-862ae.firebasestorage.app',
  messagingSenderId: '546300481734',
  appId: '1:546300481734:web:681065b8d00f370b3b87c7'
};
const cloud = { user: null, ready: false, status: 'off', timer: null, available: false };
const IN_APP = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp/i.test(navigator.userAgent);
const hasLocalData = () => !!(S.profile.onboarded || S.experiences.length || S.inquiries.length || S.diag.length || S.share.sessions.length);

function initCloud() {
  if (typeof firebase === 'undefined') { cloud.ready = true; render(); return; }
  try {
    firebase.initializeApp(FB_CONFIG); cloud.auth = firebase.auth(); cloud.db = firebase.firestore(); cloud.available = true;
  } catch { cloud.ready = true; render(); return; }
  setTimeout(() => { if (!cloud.ready) { cloud.ready = true; render(); } }, 3500);
  cloud.auth.getRedirectResult().catch((e) => toast(authErr(e)));
  cloud.auth.onAuthStateChanged(async (u) => {
    cloud.user = u;
    if (u) { await pullOnLogin(); if (!S._started) { S._started = true; writeLocal(); } } else cloud.status = 'off';
    cloud.ready = true; render();
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullIfNewer(); });
}
function authErr(e) {
  const m = { 'auth/unauthorized-domain': '승인되지 않은 주소예요.', 'auth/network-request-failed': '네트워크 연결을 확인해 주세요.', 'auth/popup-blocked': '팝업이 차단됐어요. 다시 눌러 주세요.', 'auth/web-storage-unsupported': '이 브라우저에서는 로그인을 쓸 수 없어요. 일반 브라우저로 열어 주세요.' };
  return m[e?.code] || '로그인 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.';
}
async function signIn() {
  if (!cloud.available) return toast('로그인 서비스를 불러오지 못했어요. 새로고침해 주세요.');
  if (IN_APP) return openModal(inAppHelp());
  const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  try { await cloud.auth.signInWithPopup(p); closeModal(); }
  catch (e) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) { try { await cloud.auth.signInWithRedirect(p); } catch (e2) { toast(authErr(e2)); } }
    else if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) toast(authErr(e));
  }
}
function inAppHelp() {
  const url = location.href.split('#')[0];
  const kakao = /KAKAOTALK/i.test(navigator.userAgent);
  return `<h2>기본 브라우저에서 열어 주세요</h2><p class="muted">카카오톡·인스타그램 같은 앱 안의 브라우저에서는 Google이 보안상 로그인을 막아요. 크롬이나 사파리에서 열면 바로 로그인할 수 있어요.</p>
  <div class="stack">${kakao ? `<a class="btn" style="width:100%" href="kakaotalk://web/openExternal?url=${encodeURIComponent(url)}">기본 브라우저로 열기</a>` : ''}
  <button class="btn ghost" style="width:100%" onclick="copyText('${url}')">주소 복사하기</button>
  <p class="small muted mt0">${kakao ? '' : '오른쪽 위 ⋯ 메뉴에서 ‘다른 브라우저로 열기’를 눌러도 돼요. '}로그인 없이도 이 기기에서 계속 쓸 수 있어요.</p></div>
  <div class="row"><button class="btn ghost" onclick="closeModal()">닫기</button></div>`;
}
const docRef = () => cloud.db.collection('users').doc(cloud.user.uid);
function cloudPayload() { const c = JSON.parse(JSON.stringify(S)); c.settings.ai.key = ''; delete c._meta; return { data: JSON.stringify(c), updatedAt: Date.now(), v: 1 }; }
function writeLocal() { try { store.setItem(KEY, JSON.stringify(S)); } catch { /* quota */ } }
function adoptRemote(d) {
  const key = S.settings.ai.key;
  S = Object.assign(fresh(), JSON.parse(d.data)); if (key) S.settings.ai.key = key;
  S._meta = { uid: cloud.user.uid, syncedAt: d.updatedAt, dirty: false }; writeLocal(); cloud.status = 'synced';
}
async function pushNow() {
  if (!cloud.user) return;
  cloud.status = 'syncing'; paintSync();
  try { const p = cloudPayload(); await docRef().set(p); S._meta = { uid: cloud.user.uid, syncedAt: p.updatedAt, dirty: false }; writeLocal(); cloud.status = 'synced'; }
  catch (e) { cloud.status = 'error'; console.warn(e); }
  paintSync();
}
function cloudQueue() {
  if (!cloud.user) return;
  S._meta = { ...(S._meta || {}), uid: cloud.user.uid, dirty: true }; writeLocal();
  cloud.status = 'pending'; paintSync(); clearTimeout(cloud.timer); cloud.timer = setTimeout(pushNow, 1200);
}
async function pullOnLogin() {
  cloud.status = 'syncing';
  try {
    const snap = await docRef().get();
    const mine = S._meta?.uid === cloud.user.uid;
    if (!snap.exists) { if (S._meta?.uid && !mine) { S = fresh(); writeLocal(); } await pushNow(); return; }
    const d = snap.data();
    if (!hasLocalData()) { adoptRemote(d); return; }
    if (mine) {
      if (d.updatedAt > (S._meta.syncedAt || 0)) { if (S._meta.dirty) return askConflict(d); adoptRemote(d); }
      else if (S._meta.dirty) await pushNow(); else cloud.status = 'synced';
      return;
    }
    askConflict(d);
  } catch (e) { cloud.status = 'error'; console.warn(e); }
}
async function pullIfNewer() {
  if (!cloud.user || S._meta?.dirty) return;
  try { const snap = await docRef().get(); if (snap.exists && snap.data().updatedAt > (S._meta?.syncedAt || 0)) { adoptRemote(snap.data()); render(); toast('다른 기기의 기록을 불러왔어요'); } } catch { /* offline */ }
}
function summary(st) { return `경험 ${st.experiences?.length || 0} · 질문 ${st.inquiries?.length || 0} · 진단 ${st.diag?.length || 0}`; }
function askConflict(d) {
  window._remote = d; const r = JSON.parse(d.data);
  cloud.status = 'conflict';
  setTimeout(() => openModal(`<h2>어떤 기록으로 이어갈까요?</h2><p class="small muted mt0">계정에 저장된 기록과 이 기기의 기록이 달라요.</p>
  <div class="stack">
   <button class="card flat" style="text-align:left;cursor:pointer;width:100%" onclick="adoptRemote(window._remote);closeModal();render();toast('계정 기록을 불러왔어요')"><b>계정에 저장된 기록</b><div class="small muted">${summary(r)} · ${new Date(d.updatedAt).toLocaleString('ko-KR')}</div></button>
   <button class="card flat" style="text-align:left;cursor:pointer;width:100%" onclick="closeModal();pushNow().then(()=>{render();toast('이 기기 기록을 계정에 저장했어요')})"><b>이 기기의 기록</b><div class="small muted">${summary(S)} · 계정 기록을 이것으로 바꿔요</div></button>
  </div><p class="tiny muted">고르지 않은 쪽 기록은 사라져요. 걱정되면 먼저 설정에서 JSON 백업을 받아 두세요.</p>
  <div class="row"><button class="btn ghost" onclick="exportJson()">이 기기 기록 백업</button></div>`), 50);
}
async function signOutFlow() {
  openModal(`<h2>로그아웃</h2><p class="muted">기록은 계정에 안전하게 남아 있어요. 공용 기기라면 이 기기의 기록도 지우는 것을 권해요.</p>
  <div class="row"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn ghost" onclick="doSignOut(false)">기록 남기고 로그아웃</button><button class="btn" onclick="doSignOut(true)">기록 지우고 로그아웃</button></div>`);
}
async function doSignOut(clear) {
  clearTimeout(cloud.timer); if (S._meta?.dirty) await pushNow();
  await cloud.auth.signOut(); if (clear) { store.removeItem(KEY); S = fresh(); } else { delete S._meta; writeLocal(); }
  closeModal(); toast('로그아웃했어요'); go('home'); render();
}
async function deleteCloudData() {
  if (!confirm('계정에 저장된 모든 기록을 삭제할까요? 되돌릴 수 없어요.')) return;
  try { await docRef().delete(); await cloud.auth.signOut(); store.removeItem(KEY); S = fresh(); toast('계정 기록을 삭제했어요'); go('home'); render(); } catch { toast('삭제하지 못했어요. 다시 시도해 주세요'); }
}
const SYNC_LABEL = { off: '', syncing: '동기화 중…', pending: '저장 대기', synced: '동기화됨', error: '동기화 오류', conflict: '선택 필요' };
function paintSync() { document.querySelectorAll('[data-sync]').forEach((el) => { el.textContent = SYNC_LABEL[cloud.status] || ''; }); }
function accountChip(compact) {
  if (!cloud.available) return '';
  if (!cloud.user) return `<button class="btn ${compact ? 'sm' : 'sm gold'}" onclick="signIn()">로그인</button>`;
  const u = cloud.user, initial = esc((u.displayName || u.email || '?').slice(0, 1));
  return `<button class="acct" onclick="go('settings')" aria-label="내 계정">${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<span>${initial}</span>`}${compact ? '' : `<b>${esc(u.displayName || '내 계정')}</b><small data-sync>${SYNC_LABEL[cloud.status] || ''}</small>`}</button>`;
}
function accountCard() {
  if (!cloud.available) return `<div class="card"><h3 class="mt0">계정</h3><p class="small muted mt0">로그인 서비스를 불러오지 못했어요. 네트워크를 확인하고 새로고침해 주세요.</p></div>`;
  if (!cloud.user) return `<div class="card"><h3 class="mt0">계정</h3><p class="small muted mt0">Google로 로그인하면 기록이 계정에 저장되어 휴대폰, PC 어디서든 이어서 쓸 수 있어요. 로그인하지 않으면 이 기기에만 저장돼요.</p><button class="btn" onclick="signIn()">${googleG()} Google로 로그인</button></div>`;
  const u = cloud.user;
  return `<div class="card"><h3 class="mt0">계정</h3><div class="row">${accountChip(true)}<div><b>${esc(u.displayName || '')}</b><div class="small muted">${esc(u.email || '')}</div></div></div>
  <p class="small mt16">상태: <b data-sync>${SYNC_LABEL[cloud.status] || ''}</b>${S._meta?.syncedAt ? ` · 마지막 저장 ${new Date(S._meta.syncedAt).toLocaleString('ko-KR')}` : ''}</p>
  <p class="tiny muted">기록은 Google Firebase(서울 리전)에 저장되며 본인 계정만 읽고 쓸 수 있어요. AI API 키는 계정에 저장하지 않아요.</p>
  <div class="row"><button class="btn soft sm" onclick="pushNow().then(()=>toast('저장했어요'))">지금 동기화</button><button class="btn ghost sm" onclick="signOutFlow()">로그아웃</button><button class="btn danger sm" onclick="deleteCloudData()">계정 기록 삭제</button></div></div>`;
}
const googleG = () => '<svg width="18" height="18" viewBox="0 0 48 48" style="background:#fff;border-radius:50%;padding:2px"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l8 6.2C12.6 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.7 28.5A14.6 14.6 0 0 1 9.5 24c0-1.6.3-3.1.8-4.5l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l8.1-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.4-4.1-13.3-9.8l-8.1 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';

/* 처음 온 사람을 위한 시작 화면 (질문을 강요하지 않음) */
function vWelcome() {
  if (!cloud.ready && cloud.available) return '<div class="empty" style="padding:30vh 0">불러오는 중…</div>';
  return `<div class="welcome">
  <div class="eyebrow">THE TIME ARCHITECT</div><h1>AI가 돌려준 시간을,<br>나다운 삶으로.</h1>
  <p class="lead">질문하고, 화면 밖에서 경험하고, 돌아와 성찰해요. 취향 · 취미 · 교양 · 나눔으로 나다움을 길러 가는 곳.</p>
  <div class="stack">
    ${cloud.available ? `<button class="btn big" onclick="signIn()">${googleG()} Google로 시작하기</button><p class="tiny muted mt0" style="text-align:center">로그인하면 휴대폰·PC 어디서든 기록이 이어져요</p>` : ''}
    <button class="btn ghost big" onclick="S._started=true;save();render()">로그인 없이 시작하기</button>
    <button class="link" style="margin:4px auto;display:block" onclick="loadDemo()">예시 데이터로 먼저 둘러보기</button>
  </div>
  <div class="grid g2 mt24">${[['발견', '나에게 중요한 질문 찾기'], ['설계', '자유시간을 내가 고르기'], ['실천', '화면 밖의 경험'], ['성찰', '혼자 또는 함께 돌아보기']].map(([a, b]) => `<div class="card flat"><b>${a}</b><div class="small muted">${b}</div></div>`).join('')}</div>
  <p class="tiny muted mt24" style="text-align:center">AI는 제안하고, 선택은 당신이 해요. 알림이나 연속 기록 압박이 없어요.</p></div>`;
}

/* 시간의 설계자 — 공유 · 탐구 방법 · 함께 성찰 · 관계와 나눔 · 가치 지갑 */
'use strict';

/* ================= 콘텐츠 ================= */
const PILLARS = [
  { k: '취향', d: '내가 무엇을 아름답다고 느끼는지 아는 것' },
  { k: '취미', d: '대가 없이 몰입하는 즐거움' },
  { k: '교양', d: '세계를 넓게 이해하려는 호기심' },
  { k: '나눔', d: '시간과 마음, 배움을 주고받는 관계' }
];
const METHODS = [
  { k: 'why5', n: '다섯 번의 왜', d: '겉으로 보이는 질문 아래 진짜 궁금증을 찾아요.', m: '혼자 · 15분 · 온라인/오프라인', s: ['처음 질문을 한 문장으로 적기', '“왜 그럴까?”를 다섯 번 묻고 답하기', '마지막 답에서 새로 생긴 질문 적기'] },
  { k: 'observe', n: '관찰 일지', d: '같은 대상을 세 번, 다른 때에 보면 보이지 않던 것이 보여요.', m: '혼자 · 매회 20분 · 오프라인', s: ['관찰할 대상·장소 정하기', '1회차: 본 것 / 들은 것 / 궁금한 것', '2회차: 지난번과 달라진 것', '3회차: 세 번의 관찰에서 발견한 패턴'] },
  { k: 'interview', n: '사람에게 묻기', d: '같은 질문을 세 사람에게 하면 세 개의 세계가 열려요.', m: '함께 · 30분 · 온라인/오프라인', s: ['물어볼 질문 한 가지 정하기', '세 사람에게 묻고 핵심 답 적기', '공통점과 차이점', '내 생각이 바뀐 지점'] },
  { k: 'field', n: '현장 탐방', d: '책보다 먼저 몸으로 가 보는 탐구.', m: '혼자/함께 · 1~2시간 · 오프라인', s: ['갈 곳과 이유', '현장에서 찍은 장면 3가지와 한 문장씩', '가 보기 전과 후, 달라진 생각'] },
  { k: 'experiment', n: '작은 실험', d: '일주일 동안 하나를 바꿔 보고 결과를 관찰해요.', m: '혼자 · 1주 · 오프라인', s: ['가설: “○○하면 △△할 것이다”', '일주일 동안 시도한 기록', '결과와 의외였던 점'] },
  { k: 'triangle', n: '삼각 독서', d: '관점이 다른 자료 세 개를 나란히 읽어요.', m: '혼자 · 1시간 · 온라인/오프라인', s: ['자료 A의 핵심 주장', '자료 B의 핵심 주장', '자료 C의 핵심 주장', '세 자료가 서로 다르게 보는 지점과 나의 판단'] },
  { k: 'mindmap', n: '생각 지도', d: '중심 질문에서 가지를 뻗어 연결을 찾아요.', m: '혼자/함께 · 20분 · 오프라인', s: ['중심 질문', '떠오르는 가지 8개', '서로 연결되는 가지와 그 이유'] },
  { k: 'teach', n: '가르쳐 보기', d: '열 살 아이에게 설명하듯 써 보면 내가 모르는 곳이 드러나요.', m: '혼자/함께 · 20분', s: ['쉬운 말로 설명 써 보기', '설명이 막힌 곳', '막힌 곳을 채우려면 무엇을 더 알아야 할까'] },
  { k: 'opposite', n: '반대편에 서 보기', d: '내 생각과 반대되는 주장을 가장 설득력 있게 만들어 봐요.', m: '혼자 · 20분', s: ['지금 나의 생각', '반대 주장을 가장 강하게', '두 입장을 지나고 난 지금의 생각'] },
  { k: 'socratic', n: 'AI와 소크라테스 대화', d: 'AI가 답 대신 질문만 하게 해서 내 생각을 끌어내요.', m: '혼자 · 20분 · 온라인', s: ['AI에게 “답하지 말고 질문만 해 줘”라고 요청', '가장 대답하기 어려웠던 질문', '대화 후 정리한 나의 생각'] },
  { k: 'make', n: '손으로 만들어 보기', d: '그림, 글, 요리, 공예로 표현하면 머리로는 몰랐던 것을 알게 돼요.', m: '혼자/함께 · 1시간 · 오프라인', s: ['무엇을 만들지', '만들면서 느낀 것', '완성한 것을 보고 새로 든 질문'] }
];
const CARD_QUESTIONS = [
  '이번 주 가장 오래 남은 장면 하나는?', '최근 나를 웃게 만든 것은?', '시간 가는 줄 몰랐던 순간은 언제였나요?', '누군가에게 고마웠던 순간은?',
  '요즘 내가 자꾸 끌리는 것은?', '최근 새롭게 알게 된 것 하나는?', '이번 주에 나를 지치게 한 것은?', '잘하지 못해도 즐거웠던 일은?',
  '누군가에게 도움이 되었다고 느낀 순간은?', '다음 주에 덜 하고 싶은 것은?', '최근 아름답다고 느낀 것은?', '나에게 쉼이란 어떤 모습인가요?',
  '배우고 싶지만 미뤄 둔 것은?', '오늘의 나를 한 단어로 표현한다면?', '어린 시절의 내가 지금의 나를 본다면 뭐라고 할까요?', '지금 가장 나다운 순간은 언제인가요?'
];
const CIRCLE_STEPS = [
  { t: '체크인', m: 3, d: '한 사람씩 지금 기분을 날씨로 표현해요. (맑음, 흐림, 소나기…)' },
  { t: '경험 나누기', m: 10, d: '이번 주의 경험 하나를 3분씩 이야기해요. 듣는 사람은 조언하지 않고 끝까지 들어요.' },
  { t: '질문 카드', m: 7, d: '카드를 한 장씩 뽑아 답해요. 패스해도 괜찮아요.' },
  { t: '감사 한마디', m: 3, d: '오늘 들은 이야기 중 고마웠던 것을 한 사람에게 전해요. 원하면 햇살을 보내요.' },
  { t: '체크아웃', m: 2, d: '오늘을 한 단어로 말하고 마쳐요.' }
];
const NEIGHBORS = [
  { n: '숲길 할머니', teach: [{ t: '동네 나무·들꽃 이름', mode: '오프라인' }], learn: [{ t: '스마트폰 사진 정리' }], intro: '40년째 이 동네에 살아요.' },
  { n: '퇴직 교사 J', teach: [{ t: '한국사 이야기', mode: '둘 다' }, { t: '글쓰기 첨삭', mode: '온라인' }], learn: [{ t: '우쿨렐레' }], intro: '가르치는 일이 여전히 즐거워요.' },
  { n: '개발자 K', teach: [{ t: 'AI 도구 활용 기초', mode: '온라인' }], learn: [{ t: '제철 요리' }, { t: '동네 역사' }], intro: '퇴근 후 시간을 다르게 쓰고 싶어요.' },
  { n: '요리하는 M', teach: [{ t: '제철 반찬 만들기', mode: '오프라인' }], learn: [{ t: '글쓰기' }], intro: '음식은 나눌수록 맛있어요.' },
  { n: '대학생 S', teach: [{ t: '우쿨렐레 입문', mode: '오프라인' }, { t: '영어 회화 연습 상대', mode: '온라인' }], learn: [{ t: '진로 이야기 들어 줄 멘토' }], intro: '다양한 어른의 이야기를 듣고 싶어요.' },
  { n: '사진가 P', teach: [{ t: '스마트폰 사진 잘 찍기', mode: '오프라인' }], learn: [{ t: '철학 책 함께 읽기' }], intro: '찍는 것보다 보는 법을 나누고 싶어요.' }
];
const VALUE_KINDS = {
  sun: { n: '햇살', d: '감사와 응원', rule: '매주 7개를 새로 나눌 수 있어요. 나눠도 줄지 않는 마음이에요.', week: 7, color: '#d89a2b', icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>' },
  salt: { n: '소금', d: '지혜와 가르침', rule: '배운 사람이 가르쳐 준 사람에게 보내요. 매주 3개.', week: 3, color: '#6f8fa8', icon: '<path d="M12 3l7 9-7 9-7-9z"/><path d="M5 12h14"/>' },
  energy: { n: '긍정에너지', d: '나를 가꾼 시간', rule: '경험, 회고, 진단, 나눔 활동으로 스스로 쌓여요. 주고받지 않아요.', color: '#4f8a63', icon: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>' },
  time: { n: '시간', d: '나눈 시간', rule: '누구의 1시간이든 1시간으로 같아요. 나누면 쌓이고, 배우면 쓰여요. 돈으로 바꿀 수 없어요.', color: '#173f38', icon: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>' }
};
const vIco = (k, size = 22) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="stroke:${VALUE_KINDS[k].color};fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0">${VALUE_KINDS[k].icon}</svg>`;

/* ================= 공유 링크 인코딩 ================= */
const b64u = {
  enc(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec(str) { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
};
async function packData(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== 'undefined') {
    const buf = await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    return 'z' + b64u.enc(new Uint8Array(buf));
  }
  return 'p' + b64u.enc(raw);
}
async function unpackData(str) {
  const kind = str[0], bytes = b64u.dec(str.slice(1));
  if (kind === 'z') { const buf = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); return JSON.parse(new TextDecoder().decode(buf)); }
  return JSON.parse(new TextDecoder().decode(bytes));
}
const appBase = () => location.origin + location.pathname;
async function makeLink(type, data) { return `${appBase()}#/s/${type}.${await packData({ v: 1, ...data })}`; }
async function copyText(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast('복사했어요'); }
const myName = () => S.profile.name || S.share.profile.name || '익명의 설계자';
async function shareLink(type, data, title, note = '', text = '') {
  const url = await makeLink(type, data);
  S.share.sentCount = (S.share.sentCount || 0) + 1; save();
  window._share = { url, title, text };
  openModal(`<h2>${esc(title)}</h2><p class="small muted mt0">${note || '링크 자체에 내용이 담겨요. 전달받거나 다시 전달받은 누구나 열 수 있어요.'}</p>
  <label class="f">공유 링크</label><input type="text" readonly value="${esc(url)}" onclick="this.select()">
  <p class="tiny muted">링크 길이 ${url.length}자 · 카카오톡, 문자, 메일 어디에나 붙여 넣을 수 있어요. 링크를 가진 사람은 누구나 열 수 있으니 민감한 내용은 빼고 보내세요.</p>
  ${text ? `<details class="mt8"><summary>텍스트로 보기</summary><pre style="white-space:pre-wrap;font-family:inherit;font-size:13px;background:var(--sand);padding:10px;border-radius:10px;max-height:180px;overflow:auto">${esc(text)}</pre></details>` : ''}
  <div class="row mt16"><button class="btn ghost" onclick="closeModal()">닫기</button>${text ? '<button class="btn ghost" onclick="copyText(window._share.text)">텍스트 복사</button>' : ''}${navigator.share ? '<button class="btn ghost" onclick="navigator.share({title:window._share.title,text:window._share.title,url:window._share.url}).catch(()=>{})">공유하기</button>' : ''}<button class="btn" onclick="copyText(window._share.url)">링크 복사</button></div>`);
}

/* ================= 받은 링크 보기 ================= */
function vShared(param) {
  const dot = (param || '').indexOf('.');
  const type = param.slice(0, dot), payload = param.slice(dot + 1);
  unpackData(payload).then((data) => { ui.shared = { type, data }; const box = $('sharedBox'); if (box) box.innerHTML = sharedHtml(type, data); })
    .catch(() => { const box = $('sharedBox'); if (box) box.innerHTML = '<div class="card empty">링크가 손상되었거나 잘렸어요. 보낸 사람에게 다시 받아 주세요.</div>'; });
  return `<div class="eyebrow">받은 공유</div><div id="sharedBox"><div class="card empty">여는 중…</div></div>`;
}
function sharedHtml(type, d) {
  const from = esc(d.from || '누군가');
  const already = d.id && S.wallet.tokens.includes(d.id);
  if (type === 'inq') {
    const q = d.q;
    return `<h1>${esc(q.question)}</h1><p class="lead">${from}님이 나눈 탐구${q.why ? ` · ${esc(q.why)}` : ''}</p>
    <div class="grid g2">
      ${q.subqs?.length ? `<div class="card"><h3 class="mt0">하위 질문</h3><ul class="small" style="padding-left:18px;margin:0">${q.subqs.map((s) => `<li>${s.done ? '✓ ' : ''}${esc(s.t)}</li>`).join('')}</ul></div>` : ''}
      ${q.lenses && Object.keys(q.lenses).length ? `<div class="card"><h3 class="mt0">관점별 생각</h3>${Object.entries(q.lenses).map(([k, v]) => `<p class="small mt0"><b>${esc(k)}</b> ${esc(v)}</p>`).join('')}</div>` : ''}
      ${q.methods?.length ? `<div class="card"><h3 class="mt0">사용한 탐구 방법</h3>${q.methods.map((m) => `<p class="small mt0"><b>${esc(m.n)}</b><br>${m.notes.filter(Boolean).map(esc).join('<br>')}</p>`).join('')}</div>` : ''}
      ${q.sources?.length ? `<div class="card"><h3 class="mt0">자료와 출처</h3>${q.sources.map((s) => `<p class="small mt0"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a> <span class="tag line">${esc(s.lens || '')}</span></p>`).join('')}</div>` : ''}
      ${q.notes?.length ? `<div class="card"><h3 class="mt0">사유 노트</h3>${q.notes.map((n) => `<p class="small mt0" style="white-space:pre-wrap">${esc(n)}</p>`).join('')}</div>` : ''}
      ${q.insight ? `<div class="card gold"><h3 class="mt0">바뀐 생각</h3><p class="mt0" style="white-space:pre-wrap">${esc(q.insight)}</p></div>` : ''}
    </div>
    <div class="row mt24"><button class="btn" onclick="importSharedInq()">내 탐구로 가져오기</button><button class="btn ghost" onclick="giftModal(${JSON.stringify(d.from || '').replace(/"/g, '&quot;')},'sun')">햇살로 고마움 전하기</button></div>`;
  }
  if (type === 'ref') {
    return `<h1>${from}님이 함께 돌아보자고 해요</h1><p class="lead">경험: <b>${esc(d.title)}</b>${d.date ? ` · ${esc(d.date)}` : ''}</p>
    <div class="card"><label class="f mt0" for="rpName">나의 이름</label><input type="text" id="rpName" value="${esc(S.profile.name || '')}">
    ${d.qs.map((q, i) => `<label class="f" for="rpA${i}">${esc(q)}</label><textarea id="rpA${i}" style="min-height:70px"></textarea>`).join('')}
    <div class="row mt16"><button class="btn" onclick="replyReflection()">답장 링크 만들기</button></div><p class="tiny muted">답은 이 기기에 저장되지 않고, 만든 답장 링크를 ${from}님에게 보내면 돼요.</p></div>`;
  }
  if (type === 'rep') {
    return `<h1>${from}님의 답장</h1><p class="lead">함께한 경험: <b>${esc(d.title)}</b></p>
    <div class="card"><div class="chat">${d.answers.map((x) => `<div class="msg q">${esc(x.q)}</div><div class="msg a">${esc(x.a || '(빈 답)')}</div>`).join('')}</div></div>
    <div class="row mt16"><button class="btn" onclick="importReply()">내 경험 기록에 담기</button></div>`;
  }
  if (type === 'inv') {
    return `<h1>${from}님의 초대</h1><div class="card"><h2 class="mt0">${esc(d.t)}</h2><p class="mt0">${d.date ? fmtDate(d.date) : '날짜 미정'}${d.part ? ' · ' + (D.parts.find((p) => p.id === d.part)?.label || '') : ''}${d.place ? ' · ' + esc(d.place) : ''}</p>${d.msg ? `<p class="muted" style="white-space:pre-wrap">${esc(d.msg)}</p>` : ''}
    <div class="row"><button class="btn" onclick="acceptInvite()">내 시간에 담기</button></div><p class="tiny muted">수락 여부는 보낸 분에게 직접 알려 주세요. 가지 않아도 괜찮아요.</p></div>`;
  }
  if (type === 'thx') {
    const items = ['time', 'sun', 'salt'].filter((k) => +d[k] > 0);
    return `<h1>${from}님이 보낸 ${d.topic ? '감사 확인서' : '가치 선물'}</h1>${d.topic ? `<p class="lead">함께한 배움: <b>${esc(d.topic)}</b></p>` : '<p class="lead"></p>'}
    <div class="grid g3">${items.map((k) => `<div class="card flat row">${vIco(k, 30)}<div><b style="font-size:22px">${d[k]}${k === 'time' ? '시간' : ''}</b><div class="small muted">${VALUE_KINDS[k].n} · ${VALUE_KINDS[k].d}</div></div></div>`).join('')}</div>
    ${d.msg ? `<div class="card gold mt16"><p class="quote mt0" style="white-space:pre-wrap">${esc(d.msg)}</p></div>` : ''}
    <div class="row mt16">${already ? '<span class="tag">이미 지갑에 담았어요</span>' : '<button class="btn" onclick="acceptThanks()">가치 지갑에 담기</button>'}</div>
    <p class="tiny muted">시범 단계에서는 링크를 믿고 기록하는 방식이에요. 같은 링크는 한 번만 담을 수 있어요.</p>`;
  }
  if (type === 'card' || type === 'prof') {
    const p = type === 'prof' ? d : { teach: d.kind === 'teach' ? [d] : [], learn: d.kind === 'learn' ? [d] : [], intro: '', contact: d.contact };
    return `<h1>${from}님의 ${type === 'prof' ? '나눔 프로필' : d.kind === 'teach' ? '나눔 제안' : '배움 요청'}</h1>${p.intro ? `<p class="lead">${esc(p.intro)}</p>` : '<p class="lead"></p>'}
    <div class="grid g2">${p.teach.length ? `<div class="card"><h3 class="mt0">나눌 수 있어요 (멘토·튜터)</h3>${p.teach.map((x) => `<p class="mt0"><b>${esc(x.t)}</b> <span class="tag line">${esc(x.mode || '')}</span><br><span class="small muted">${esc(x.desc || '')}</span></p>`).join('')}</div>` : ''}
    ${p.learn.length ? `<div class="card"><h3 class="mt0">배우고 싶어요</h3>${p.learn.map((x) => `<p class="mt0"><b>${esc(x.t)}</b> <span class="tag line">${esc(x.mode || '')}</span><br><span class="small muted">${esc(x.desc || '')}</span></p>`).join('')}</div>` : ''}</div>
    ${p.contact ? `<div class="card sage mt16"><b>연락 방법</b><p class="mt0">${esc(p.contact)}</p></div>` : '<p class="small muted mt16">연락 방법은 링크를 보낸 분께 직접 물어보세요.</p>'}
    <p class="tiny muted">처음 만날 때는 공개된 장소에서, 개인정보는 천천히 나눠요.</p>`;
  }
  return '<div class="card empty">알 수 없는 공유 형식이에요.</div>';
}
function importSharedInq() {
  const q = ui.shared.data.q;
  const it = { id: uid(), question: q.question, why: q.why || '', interests: q.interests || [], status: 'open', subqs: (q.subqs || []).map((s) => ({ t: s.t, done: false })), lenses: {}, sources: q.sources || [], notes: [{ t: `${ui.shared.data.from || '누군가'}님에게서 받은 탐구예요.`, at: new Date().toISOString() }], chat: [], methods: [], origin: ui.shared.data.from || '', createdAt: new Date().toISOString() };
  S.inquiries.unshift(it); save(); toast('내 탐구로 가져왔어요'); go('explore/' + it.id);
}
function replyReflection() {
  const d = ui.shared.data, name = val('rpName') || '익명';
  const answers = d.qs.map((q, i) => ({ q, a: val('rpA' + i) }));
  shareLink('rep', { from: name, rid: d.id, title: d.title, answers }, '답장 링크가 만들어졌어요', `${d.from || '보낸 분'}님에게 이 링크를 보내 주세요.`);
}
function importReply() {
  const d = ui.shared.data; let e = S.experiences.find((x) => x.id === d.rid);
  if (!e) { e = { id: uid(), title: d.title, date: ymd(), cat: 'relation', selfChosen: 'yes', offline: true, joy: 4, energy: 'up', with: 'with', inquiryId: '', note: '함께 회고 답장으로 만든 기록', values: [], pillars: [], reflection: [], together: [], createdAt: new Date().toISOString() }; S.experiences.push(e); }
  e.together = e.together || []; e.together.push({ from: d.from, answers: d.answers, at: new Date().toISOString(), mode: '온라인' });
  save(); toast('경험 기록에 담았어요'); go('reflect/' + e.id);
}
function acceptInvite() {
  const d = ui.shared.data; let wk = thisWeek(), day = null;
  if (d.date) { wk = mondayOf(parseYmd(d.date)); day = (parseYmd(d.date).getDay() + 6) % 7; }
  const w = week(wk); w.plans.push({ id: uid(), t: `${d.t} (with ${d.from || '초대'})`, c: d.c || 'relation', m: d.m || 60, day, part: day != null ? (d.part || 'day') : null, done: false });
  if (day != null) w.free[`${day}-${d.part || 'day'}`] = true;
  save(); toast('내 시간에 담았어요'); ui.weekOffset = Math.round((parseYmd(wk) - parseYmd(thisWeek())) / 6048e5); go('time');
}
function acceptThanks() {
  const d = ui.shared.data; if (S.wallet.tokens.includes(d.id)) return toast('이미 담은 링크예요');
  ['time', 'sun', 'salt'].forEach((k) => { if (+d[k] > 0) addTx(k, +d[k], 'in', d.from, d.msg || d.topic || '', d.topic ? 'session' : 'gift'); });
  S.wallet.tokens.push(d.id);
  if (d.topic) S.share.sessions.push({ id: uid(), role: 'mentor', who: d.from, topic: d.topic, date: ymd(), hours: +d.time || 0, mode: d.mode || '', note: '감사 확인서로 기록됨', confirmed: true });
  save(); toast('가치 지갑에 담았어요'); go('wallet');
}

/* ================= 탐구: 방법 · 공유 ================= */
function vMethods() {
  return `<div class="eyebrow">탐구 방법 · Methods</div><h1>질문을 탐색하는 11가지 방법</h1>
  <p class="lead">같은 질문도 방법을 바꾸면 다른 것이 보여요. 탐구 노트에서 질문을 열고 방법을 골라 단계별로 기록하세요.</p>
  <div class="grid g2">${METHODS.map((m) => `<div class="card"><div class="row between"><h3 class="mt0">${m.n}</h3><span class="tiny muted">${m.m}</span></div><p class="small muted mt0">${m.d}</p><ol class="small" style="padding-left:18px;margin:0">${m.s.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>`).join('')}</div>`;
}
function inqMethods(q) {
  q.methods = q.methods || [];
  return `<section><div class="row between"><h2 class="mt0">탐구 방법</h2><button class="link small" onclick="go('methods')">방법 모두 보기</button></div>
  <div class="card">${q.methods.map((rec, ri) => { const m = METHODS.find((x) => x.k === rec.k); return `<details ${rec.done ? '' : 'open'} style="margin-bottom:10px"><summary>${m.n} ${rec.done ? '<span class="tag">완료</span>' : ''} <span class="tiny muted" style="font-weight:400">${m.m}</span></summary>
    ${m.s.map((s, si) => `<label class="f">${si + 1}. ${esc(s)}</label><textarea style="min-height:56px" onchange="setMethodNote('${q.id}',${ri},${si},this.value)">${esc(rec.notes[si] || '')}</textarea>`).join('')}
    <div class="row mt8"><button class="btn sm ${rec.done ? 'ghost' : 'soft'}" onclick="toggleMethodDone('${q.id}',${ri})">${rec.done ? '다시 열기' : '이 방법 마치기'}</button><button class="link tiny" onclick="delMethod('${q.id}',${ri})">빼기</button></div></details>`; }).join('') || '<p class="small muted mt0">아래에서 방법을 골라 질문을 다르게 탐색해 보세요.</p>'}
  <div class="chips mt8">${METHODS.map((m) => `<span class="chip" title="${esc(m.d)}" onclick="addMethod('${q.id}','${m.k}')">+ ${m.n}</span>`).join('')}</div></div></section>`;
}
function addMethod(id, k) { const q = inq(id); q.methods = q.methods || []; q.methods.push({ k, notes: [], done: false, at: new Date().toISOString() }); save(); render(); }
function setMethodNote(id, ri, si, v) { inq(id).methods[ri].notes[si] = v; save(); crisisCheck(v); }
function toggleMethodDone(id, ri) { const r = inq(id).methods[ri]; r.done = !r.done; save(); render(); }
function delMethod(id, ri) { inq(id).methods.splice(ri, 1); save(); render(); }
function shareInqModal(id) {
  const q = inq(id);
  openModal(`<h2>탐구 공유하기</h2><p class="small muted mt0">“${esc(q.question)}”에 어떤 내용을 더 담을지 골라요. 질문만 기본으로 담겨요. 전달 가능한 링크이므로 이름이나 민감한 내용은 빼 주세요.</p>
  <div class="chips">${chip('shI', '탐구 이유', false)}${chip('shI', '하위 질문', false)}${chip('shI', '관점별 생각', false)}${chip('shI', '탐구 방법 기록', false)}${chip('shI', '자료와 출처', false)}${chip('shI', '바뀐 생각', false)}${chip('shI', '사유 노트', false)}</div>
  <label class="f" for="shName">보내는 사람 이름</label><input type="text" id="shName" placeholder="비워 두면 익명">
  <div class="row mt24"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="doShareInq('${id}')">링크 만들기</button></div>`);
}
function doShareInq(id) {
  const q = inq(id), inc = picked('shI'), from = val('shName') || '익명';
  const data = { from, q: { question: q.question } };
  if (inc.includes('탐구 이유')) data.q.why = q.why;
  if (inc.includes('하위 질문')) data.q.subqs = q.subqs.map((s) => ({ t: s.t, done: s.done }));
  if (inc.includes('관점별 생각')) data.q.lenses = Object.fromEntries(Object.entries(q.lenses).filter(([, v]) => v));
  if (inc.includes('탐구 방법 기록')) data.q.methods = (q.methods || []).map((r) => ({ n: METHODS.find((m) => m.k === r.k).n, notes: r.notes }));
  if (inc.includes('자료와 출처')) data.q.sources = q.sources;
  if (inc.includes('바뀐 생각') && q.insight) data.q.insight = q.insight;
  if (inc.includes('사유 노트')) data.q.notes = q.notes.map((n) => n.t);
  const md = [`# ${q.question}`, data.q.why || '', ...(data.q.subqs || []).map((s) => `- ${s.t}`), ...Object.entries(data.q.lenses || {}).map(([k, v]) => `- ${k}: ${v}`), ...(data.q.sources || []).map((s) => `- 출처: ${s.title || ''} ${s.url}`), data.q.insight ? `\n바뀐 생각: ${data.q.insight}` : ''].filter(Boolean).join('\n');
  q.shared = (q.shared || 0) + 1;
  shareLink('inq', data, '탐구 공유 링크', '', md);
}

/* ================= 함께 성찰 (온라인 · 오프라인) ================= */
function togetherKitHtml() {
  return `<section><h2>함께 경험하고 성찰하기</h2><div class="grid g2">
  <div class="card"><div class="eyebrow">온라인</div><h3 class="mt0">떨어져 있어도 함께</h3><ul class="list small">
    <li class="item"><span><b>교환 회고</b><br><span class="muted">경험 기록에서 질문을 골라 함께한 사람에게 보내면, 그 사람의 시선이 답장으로 돌아와요.</span></span></li>
    <li class="item"><span><b>경험 초대장</b><br><span class="muted">‘나의 시간’ 계획에서 함께할 사람에게 초대 링크를 보내요.</span></span></li>
    <li class="item"><span><b>탐구 공유</b><br><span class="muted">탐구한 질문과 방법, 출처를 링크로 나누고 상대가 이어서 탐구해요.</span></span></li></ul>
    <button class="btn sm soft" onclick="openExpForm()">경험 기록하고 교환 회고 보내기</button></div>
  <div class="card"><div class="eyebrow">오프라인</div><h3 class="mt0">한자리에 모여서</h3><ul class="list small">
    <li class="item"><span><b>회고 서클 (25분)</b><br><span class="muted">체크인 → 경험 나누기 → 질문 카드 → 감사 → 체크아웃. 타이머가 진행을 도와요.</span></span><button class="btn sm" onclick="go('circle')">시작</button></li>
    <li class="item"><span><b>질문 카드</b><br><span class="muted">테이블 위에 휴대폰을 두고 한 장씩 넘기며 답해요.</span></span><button class="btn sm ghost" onclick="go('cards')">열기</button></li>
    <li class="item"><span><b>산책 회고</b><br><span class="muted">걸으며 세 가지만 묻기: 무엇을 봤나 / 무엇을 느꼈나 / 무엇을 가져갈까.</span></span></li>
    <li class="item"><span><b>함께 기록</b><br><span class="muted">경험 기록에서 휴대폰을 돌려가며 각자의 한마디를 남겨요.</span></span></li></ul></div>
  </div></section>`;
}
function reflectTogetherBox(e) {
  const t = e.together || [];
  return `<section><h2>함께한 사람들의 시선</h2><div class="card">
  ${t.length ? t.map((x) => `<div style="margin-bottom:14px"><div class="row"><b>${esc(x.from)}</b><span class="tag line">${esc(x.mode || '')}</span><span class="tiny muted">${x.at.slice(0, 10)}</span></div>${x.answers.map((a) => `<p class="small mt8" style="margin-bottom:0"><span class="muted">${esc(a.q)}</span><br>${esc(a.a || '(빈 답)')}</p>`).join('')}</div>`).join('') : '<p class="small muted mt0">같은 경험도 사람마다 다르게 남아요. 함께한 사람의 이야기를 더해 보세요.</p>'}
  <div class="row"><button class="btn sm" onclick="exchangeModal('${e.id}')">온라인: 교환 회고 보내기</button><button class="btn sm ghost" onclick="groupRecordModal('${e.id}')">오프라인: 함께 기록</button></div></div></section>`;
}
const EXCHANGE_QS = ['그날 가장 기억에 남는 장면은?', '나(보낸 사람)는 그때 어떤 모습이었나요?', '이 경험에서 당신이 가져간 것은?', '다음에 함께 해 보고 싶은 것은?', '그날 고마웠던 순간이 있었다면?'];
function exchangeModal(id) {
  const e = S.experiences.find((x) => x.id === id);
  openModal(`<h2>교환 회고 보내기</h2><p class="small muted mt0">“${esc(e.title)}”을(를) 함께한 사람에게 질문을 보내요. 상대의 답은 답장 링크로 돌아와요.</p>
  <label class="f">보낼 질문 (2~3개 권장)</label><div class="chips">${EXCHANGE_QS.map((q, i) => chip('exQ', q, i < 3)).join('')}</div>
  <label class="f" for="exOwn">직접 질문 추가 (선택)</label><input type="text" id="exOwn">
  <label class="f" for="exFrom">나의 이름</label><input type="text" id="exFrom" value="${esc(myName())}">
  <div class="row mt24"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="doExchange('${id}')">링크 만들기</button></div>`);
}
function doExchange(id) {
  const e = S.experiences.find((x) => x.id === id), qs = [...picked('exQ'), val('exOwn')].filter(Boolean);
  if (!qs.length) return toast('질문을 하나 이상 골라 주세요');
  shareLink('ref', { id: e.id, from: val('exFrom') || '익명', title: e.title, date: e.date, qs }, '교환 회고 링크', '함께한 사람에게 보내 주세요. 답장이 오면 링크를 열어 이 기록에 담을 수 있어요.');
}
function groupRecordModal(id) {
  openModal(`<h2>함께 기록</h2><p class="small muted mt0">휴대폰을 옆 사람에게 건네 주세요. 한 사람씩 이름과 한마디를 남기고 ‘다음 사람’을 누르면 돼요.</p>
  <label class="f" for="grQ">함께 답할 질문</label><select id="grQ">${[...EXCHANGE_QS, ...CARD_QUESTIONS.slice(0, 6)].map((q) => `<option>${esc(q)}</option>`).join('')}</select>
  <label class="f" for="grN">이름</label><input type="text" id="grN"><label class="f" for="grA">한마디</label><textarea id="grA" style="min-height:70px"></textarea>
  <div class="row mt24"><button class="btn ghost" onclick="closeModal();render()">마치기</button><button class="btn" onclick="addGroupRecord('${id}')">저장하고 다음 사람</button></div>`);
}
function addGroupRecord(id) {
  const n = val('grN'), a = val('grA'); if (!n || !a) return toast('이름과 한마디를 적어 주세요');
  const e = S.experiences.find((x) => x.id === id); e.together = e.together || [];
  e.together.push({ from: n, answers: [{ q: $('grQ').value, a }], at: new Date().toISOString(), mode: '오프라인' }); save(); crisisCheck(a);
  $('grN').value = ''; $('grA').value = ''; $('grN').focus(); toast(`${n}님의 한마디를 담았어요`);
}
function inviteModal(wk, pid) {
  const p = week(wk).plans.find((x) => x.id === pid), date = p.day != null ? addDays(wk, p.day) : '';
  window._inv = { t: p.t, c: p.c, m: p.m, date, part: p.part };
  openModal(`<h2>함께하자고 초대하기</h2><p class="small muted mt0">“${esc(p.t)}” · ${date ? fmtDate(date) : '날짜 미정'}</p>
  <label class="f" for="ivPlace">장소 (선택)</label><input type="text" id="ivPlace" placeholder="공개된 장소를 권해요">
  <label class="f" for="ivMsg">한마디</label><textarea id="ivMsg" style="min-height:70px">같이 해 볼래요? 부담 없이 답해 줘요.</textarea>
  <label class="f" for="ivFrom">나의 이름</label><input type="text" id="ivFrom" value="${esc(myName())}">
  <div class="row mt24"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="shareLink('inv',{...window._inv,place:val('ivPlace'),msg:val('ivMsg'),from:val('ivFrom')||'익명'},'초대 링크')">초대 링크 만들기</button></div>`);
}
function vCircle() {
  const st = ui.circle || (ui.circle = { i: 0, left: CIRCLE_STEPS[0].m * 60, run: false });
  const s = CIRCLE_STEPS[st.i];
  return `<button class="link small" onclick="stopCircle();go('reflect')">‹ 경험·성찰</button>
  <div class="eyebrow mt16">오프라인 회고 서클 · ${st.i + 1}/${CIRCLE_STEPS.length}</div><h1>${s.t}</h1><p class="lead">${s.d}</p>
  <div class="card deep" style="text-align:center"><div id="circleClock" style="font-size:64px;font-weight:700;letter-spacing:-2px">${fmtClock(st.left)}</div>
  <div class="row" style="justify-content:center"><button class="btn gold" onclick="toggleCircle()">${st.run ? '잠시 멈춤' : '시작'}</button>${st.i < CIRCLE_STEPS.length - 1 ? '<button class="btn ghost" style="color:#fff;border-color:#fff" onclick="nextCircle(1)">다음 단계</button>' : '<button class="btn ghost" style="color:#fff;border-color:#fff" onclick="stopCircle();ui.circle=null;go(\'reflect\');toast(\'수고했어요. 오늘의 경험을 기록해 두세요\')">마치기</button>'}</div></div>
  ${s.t === '질문 카드' ? '<div class="mt16"><button class="btn soft" onclick="go(\'cards\')">질문 카드 열기</button></div>' : ''}
  <div class="loop mt24">${CIRCLE_STEPS.map((x, i) => `<div class="step ${i < st.i ? 'done' : ''} ${i === st.i ? 'now' : ''}"><b>${x.t}</b><span>${x.m}분</span></div>`).join('')}</div>
  <div class="notice mt16">약속: 듣는 동안 조언하지 않기 · 패스해도 괜찮기 · 들은 이야기는 이 자리에 두고 가기</div>`;
}
const fmtClock = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
function toggleCircle() { const st = ui.circle; st.run = !st.run; if (st.run) { clearInterval(ui.ct); ui.ct = setInterval(() => { st.left = Math.max(0, st.left - 1); const c = $('circleClock'); if (c) c.textContent = fmtClock(st.left); if (!st.left) { clearInterval(ui.ct); st.run = false; toast('시간이 됐어요. 천천히 마무리해요'); if (navigator.vibrate) navigator.vibrate(300); } }, 1000); } else clearInterval(ui.ct); render(); }
function nextCircle(d) { const st = ui.circle; clearInterval(ui.ct); st.i = Math.min(CIRCLE_STEPS.length - 1, st.i + d); st.left = CIRCLE_STEPS[st.i].m * 60; st.run = false; render(); }
function stopCircle() { clearInterval(ui.ct); if (ui.circle) ui.circle.run = false; }
function vCards() {
  ui.card = ui.card ?? Math.floor(Math.random() * CARD_QUESTIONS.length);
  return `<button class="link small" onclick="history.back()">‹ 돌아가기</button>
  <div class="card deep mt16" style="min-height:52vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:36px 24px">
  <div class="eyebrow" style="color:#d8b98a">질문 카드 ${ui.card + 1} / ${CARD_QUESTIONS.length}</div><p style="font-size:28px;font-weight:700;line-height:1.45;letter-spacing:-.5px;color:#fff;max-width:520px">${esc(CARD_QUESTIONS[ui.card])}</p>
  <p class="small" style="color:#b8cbbf">돌아가며 답해요. 패스해도 괜찮아요.</p></div>
  <div class="row mt16" style="justify-content:center"><button class="btn ghost" onclick="ui.card=(ui.card+${CARD_QUESTIONS.length - 1})%${CARD_QUESTIONS.length};render()">이전</button><button class="btn soft" onclick="ui.card=Math.floor(Math.random()*${CARD_QUESTIONS.length});render()">무작위</button><button class="btn" onclick="ui.card=(ui.card+1)%${CARD_QUESTIONS.length};render()">다음 카드</button></div>`;
}

/* ================= 관계 · 나눔 (멘토 · 튜터 · 배움) ================= */
function vTogether() {
  const tab = ui.tg || 'profile';
  const tabs = [['profile', '나의 나눔 프로필'], ['board', '이웃 나눔판'], ['sessions', '나눔·배움 기록'], ['gather', '모임']];
  const body = { profile: tgProfile, board: tgBoard, sessions: tgSessions, gather: tgGather }[tab]();
  return `<div class="eyebrow">관계·나눔 · Together</div><h1>배우고, 가르치고, 나누는 관계</h1>
  <p class="lead">누구나 누군가의 멘토이자 배우는 사람이에요. 돈이 아니라 시간과 마음으로 주고받고, 그 가치는 <button class="link" onclick="go('wallet')">가치 지갑</button>에 쌓여요.</p>
  <div class="chips">${tabs.map(([k, l]) => `<span class="chip ${tab === k ? 'on' : ''}" onclick="ui.tg='${k}';render()">${l}</span>`).join('')}</div><div class="mt16">${body}</div>`;
}
function tgProfile() {
  const p = S.share.profile;
  const list = (k, title, hint) => `<div class="card"><h3 class="mt0">${title}</h3><p class="tiny muted mt0">${hint}</p><ul class="list">${p[k].map((x, i) => `<li class="item"><div><b>${esc(x.t)}</b> <span class="tag line">${esc(x.mode)}</span><div class="small muted">${esc(x.desc || '')}</div></div><div class="row"><button class="link tiny" onclick="shareCard('${k}',${i})">카드 공유</button><button class="link tiny" onclick="S.share.profile.${k}.splice(${i},1);save();render()">빼기</button></div></li>`).join('') || '<li class="small muted">아직 없어요.</li>'}</ul>
    <input type="text" id="${k}T" placeholder="${k === 'teach' ? '예: 제철 반찬 만들기, 엑셀 기초, 동네 역사' : '예: 우쿨렐레, 글쓰기, 진로 이야기'}"><input type="text" id="${k}D" class="mt8" placeholder="한 줄 설명 (선택)">
    <div class="row mt8"><select id="${k}M" style="flex:1"><option>온라인</option><option>오프라인</option><option selected>둘 다</option></select><button class="btn sm" onclick="addShareItem('${k}')">추가</button></div></div>`;
  return `<div class="grid g2">${list('teach', '내가 나눌 수 있는 것 · 멘토/튜터', '잘하지 않아도 괜찮아요. 내가 조금 먼저 알게 된 것이면 충분해요.')}${list('learn', '내가 배우고 싶은 것 · 배움 청하기', '배움을 청하는 것도 상대에게 나눌 기회를 주는 일이에요.')}</div>
  <div class="card mt16"><label class="f mt0" for="spIntro">한 줄 소개</label><input type="text" id="spIntro" value="${esc(p.intro)}" onchange="S.share.profile.intro=this.value;save()">
  <label class="f" for="spContact">연락 방법 (선택 · 공유 링크에만 담겨요)</label><input type="text" id="spContact" value="${esc(p.contact)}" placeholder="예: 오픈채팅 링크. 전화번호·주소는 권하지 않아요" onchange="S.share.profile.contact=this.value;save()">
  <div class="row mt16"><button class="btn" onclick="shareProfile()">나눔 프로필 공유</button><button class="btn ghost" onclick="ui.tg='board';render()">이웃 나눔판 보기</button></div></div>`;
}
function addShareItem(k) { const t = val(k + 'T'); if (!t) return toast('내용을 적어 주세요'); S.share.profile[k].push({ t, desc: val(k + 'D'), mode: $(k + 'M').value }); save(); render(); }
function shareCard(k, i) { const x = S.share.profile[k][i]; shareLink('card', { from: myName(), kind: k, t: x.t, desc: x.desc, mode: x.mode, contact: S.share.profile.contact }, k === 'teach' ? '나눔 제안 카드' : '배움 요청 카드'); }
function shareProfile() { const p = S.share.profile; if (!p.teach.length && !p.learn.length) return toast('나눌 것이나 배우고 싶은 것을 먼저 적어 주세요'); shareLink('prof', { from: myName(), intro: p.intro, teach: p.teach, learn: p.learn, contact: p.contact }, '나눔 프로필 링크'); }
function tgBoard() {
  const mine = [...S.share.profile.learn.map((x) => x.t), ...S.share.profile.teach.map((x) => x.t), ...S.profile.interests].join(' ');
  const hit = (t) => t.split(/\s|·/).some((w) => w.length > 1 && mine.includes(w));
  return `<div class="notice">지금은 <b>예시 이웃</b>이에요. 실제 연결은 운영자가 직접 소개하는 수동 실험 단계에서 시작하고, 이후 동네·관심사 기반 매칭으로 확장할 계획이에요.</div>
  <div class="grid g2 mt16">${NEIGHBORS.map((n, ni) => `<div class="card"><div class="row between"><b>${esc(n.n)}</b><span class="tag line">예시</span></div><p class="small muted mt0">${esc(n.intro)}</p>
  <div class="small"><b>나눠요</b> ${n.teach.map((x) => `<span class="tag ${hit(x.t) ? 'gold' : ''}">${esc(x.t)}</span>`).join(' ')}</div>
  <div class="small mt8"><b>배우고 싶어요</b> ${n.learn.map((x) => `<span class="tag line">${esc(x.t)}</span>`).join(' ')}</div>
  <div class="row mt16"><button class="btn sm" onclick="askNeighbor(${ni},'learn')">배움 청하기</button><button class="btn sm ghost" onclick="askNeighbor(${ni},'teach')">내가 가르쳐 주기</button></div></div>`).join('')}</div>`;
}
function askNeighbor(ni, mode) {
  const n = NEIGHBORS[ni], items = mode === 'learn' ? n.teach : n.learn;
  openModal(`<h2>${mode === 'learn' ? '배움 청하기' : '나눔 제안하기'}</h2><p class="small muted mt0">${esc(n.n)}님은 예시 이웃이라 실제로 전달되지는 않아요. 실제 운영에서는 이 요청이 운영자를 거쳐 안전하게 전달돼요.</p>
  <label class="f">무엇을</label><div class="chips">${items.map((x, i) => radioChip('anT', x.t, x.t, i === 0)).join('')}</div>
  <label class="f" for="anMsg">한마디</label><textarea id="anMsg" style="min-height:70px">${mode === 'learn' ? '안녕하세요, 조금씩 배워 보고 싶어요. 편한 때 30분 정도 시간 내 주실 수 있을까요?' : '안녕하세요, 제가 아는 만큼 함께 나눠 보고 싶어요.'}</textarea>
  <div class="row mt24"><button class="btn ghost" onclick="closeModal()">닫기</button><button class="btn" onclick="const t=picked('anT')[0];${mode === 'learn' ? "S.share.profile.learn.some(x=>x.t===t)||S.share.profile.learn.push({t,desc:'',mode:'둘 다'})" : "S.share.profile.teach.some(x=>x.t===t)||S.share.profile.teach.push({t,desc:'',mode:'둘 다'})"};save();closeModal();toast('내 나눔 프로필에 담았어요. 실제 친구에게는 카드로 공유할 수 있어요');ui.tg='profile';render()">내 프로필에 담기</button></div>`);
}
function tgSessions() {
  const ss = [...S.share.sessions].sort((a, b) => b.date.localeCompare(a.date));
  const give = ss.filter((s) => s.role === 'mentor'), take = ss.filter((s) => s.role === 'learner');
  return `<div class="grid g3"><div class="card flat stat"><b>${give.length}</b><span>내가 나눈 횟수 (멘토·튜터)</span></div><div class="card flat stat"><b>${take.length}</b><span>내가 배운 횟수</span></div><div class="card flat stat"><b>${ss.reduce((a, s) => a + (+s.hours || 0), 0)}h</b><span>주고받은 시간</span></div></div>
  <div class="row mt16"><button class="btn" onclick="sessionModal()">+ 나눔·배움 기록</button><button class="btn ghost" onclick="go('wallet')">가치 지갑</button></div>
  <div class="card flat mt16"><ul class="list">${ss.map((s) => `<li class="item"><div><span class="tag ${s.role === 'mentor' ? 'gold' : ''}">${s.role === 'mentor' ? '내가 나눔' : '내가 배움'}</span> <b>${esc(s.topic)}</b><div class="small muted">${esc(s.who)} · ${s.date} · ${s.hours}시간${s.mode ? ' · ' + esc(s.mode) : ''}${s.confirmed ? ' · 감사 확인서 받음' : ''}</div></div>
  ${s.role === 'learner' && !s.thanked ? `<button class="btn sm gold" onclick="thanksModal('${s.id}')">감사 확인서 보내기</button>` : s.thanked ? '<span class="tag line">감사 전함</span>' : ''}</li>`).join('') || '<li class="empty">누군가에게 배우거나 가르친 시간을 기록해 보세요.</li>'}</ul></div>
  <p class="tiny muted">시간은 배운 사람이 보내는 감사 확인서로 가르친 사람에게 적립돼요. 시간은행(time banking)의 “모든 사람의 1시간은 같다”는 원칙을 따릅니다.</p>`;
}
function sessionModal() {
  openModal(`<h2>나눔·배움 기록</h2>
  <label class="f">나의 역할</label><div class="chips">${radioChip('ssR', 'learner', '내가 배웠어요 (멘티·학습자)', true)}${radioChip('ssR', 'mentor', '내가 나눴어요 (멘토·튜터)', false)}</div>
  <label class="f" for="ssT">무엇을</label><input type="text" id="ssT" placeholder="예: 우쿨렐레 코드 3개">
  <label class="f" for="ssW">누구와</label><input type="text" id="ssW" placeholder="이름 또는 별명">
  <div class="row"><div style="flex:1"><label class="f" for="ssD">날짜</label><input type="date" id="ssD" value="${ymd()}"></div><div style="flex:1"><label class="f" for="ssH">시간</label><input type="number" id="ssH" value="1" min="0.5" step="0.5"></div></div>
  <label class="f">방식</label><div class="chips">${radioChip('ssM', '온라인', '온라인', false)}${radioChip('ssM', '오프라인', '오프라인', true)}</div>
  <label class="f" for="ssN">기억하고 싶은 것 (선택)</label><textarea id="ssN" style="min-height:60px"></textarea>
  <div class="row mt24"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn" onclick="saveSession()">저장</button></div>`);
}
function saveSession() {
  const topic = val('ssT'), who = val('ssW'); if (!topic || !who) return toast('무엇을, 누구와 했는지 적어 주세요');
  const s = { id: uid(), role: picked('ssR')[0], topic, who, date: $('ssD').value || ymd(), hours: +$('ssH').value || 1, mode: picked('ssM')[0], note: val('ssN'), thanked: false };
  S.share.sessions.push(s); save(); closeModal(); crisisCheck(s.note);
  if (s.role === 'learner') thanksModal(s.id); else { toast('기록했어요. 배운 분이 감사 확인서를 보내면 시간이 적립돼요'); render(); }
}
function weekOut(k) { const wk = thisWeek(); return S.wallet.tx.filter((t) => t.kind === k && t.dir === 'out' && inWeek(t.at.slice(0, 10), wk)).reduce((a, t) => a + t.amt, 0); }
const weekLeft = (k) => Math.max(0, VALUE_KINDS[k].week - weekOut(k));
function balance(k) {
  if (k === 'energy') return energyBreakdown().total;
  return S.wallet.tx.filter((t) => t.kind === k).reduce((a, t) => a + (t.dir === 'in' ? t.amt : (k === 'time' ? -t.amt : 0)), 0);
}
function addTx(kind, amt, dir, who, memo, src) { S.wallet.tx.push({ id: uid(), kind, amt, dir, who: who || '', memo: memo || '', src: src || '', at: new Date().toISOString() }); }
function thanksModal(sid) {
  const s = S.share.sessions.find((x) => x.id === sid);
  openModal(`<h2>감사 확인서 보내기</h2><p class="small muted mt0">${esc(s.who)}님에게 “${esc(s.topic)}” 배움에 대한 고마움을 전해요. 시간은 내 지갑에서 상대에게 옮겨 가요.</p>
  <div class="grid g3">
   <div><label class="f">${vIco('time', 16)} 시간</label><input type="number" id="tkTime" value="${s.hours}" min="0" step="0.5"><span class="tiny muted">잔액 ${balance('time')}시간</span></div>
   <div><label class="f">${vIco('sun', 16)} 햇살</label><input type="number" id="tkSun" value="${Math.min(2, weekLeft('sun'))}" min="0" max="${weekLeft('sun')}"><span class="tiny muted">이번 주 ${weekLeft('sun')}개 남음</span></div>
   <div><label class="f">${vIco('salt', 16)} 소금</label><input type="number" id="tkSalt" value="${Math.min(1, weekLeft('salt'))}" min="0" max="${weekLeft('salt')}"><span class="tiny muted">이번 주 ${weekLeft('salt')}개 남음</span></div></div>
  <label class="f" for="tkMsg">고마운 마음 한마디</label><textarea id="tkMsg" style="min-height:70px">덕분에 새로운 걸 알게 됐어요. 고맙습니다.</textarea>
  <div class="row mt24"><button class="btn ghost" onclick="closeModal();render()">나중에</button><button class="btn gold" onclick="sendThanks('${sid}')">확인서 링크 만들기</button></div>`);
}
function sendThanks(sid) {
  const s = sid ? S.share.sessions.find((x) => x.id === sid) : null;
  const time = Math.max(0, +$('tkTime')?.value || 0), sun = Math.min(weekLeft('sun'), Math.max(0, +$('tkSun').value || 0)), salt = Math.min(weekLeft('salt'), Math.max(0, +$('tkSalt').value || 0));
  if (time > balance('time')) return toast('시간 잔액이 부족해요. 나누면 시간이 쌓여요');
  if (!time && !sun && !salt) return toast('보낼 가치를 하나 이상 정해 주세요');
  const to = s ? s.who : val('tkTo'), msg = val('tkMsg');
  if (time) addTx('time', time, 'out', to, s ? s.topic : msg, s ? 'session' : 'gift');
  if (sun) addTx('sun', sun, 'out', to, msg, 'gift');
  if (salt) addTx('salt', salt, 'out', to, msg, 'gift');
  if (s) s.thanked = true; save();
  shareLink('thx', { id: uid(), from: myName(), to, topic: s ? s.topic : '', mode: s?.mode || '', time, sun, salt, msg }, s ? '감사 확인서 링크' : '가치 선물 링크', `${esc(to || '상대')}님에게 보내 주세요. 링크를 열어 ‘가치 지갑에 담기’를 누르면 적립돼요.`);
}
function giftModal(to = '', kind = 'sun') {
  openModal(`<h2>가치 나누기</h2><p class="small muted mt0">돈으로 바꿀 수 없는 고마움을 전해요.</p>
  <label class="f" for="tkTo">받는 사람</label><input type="text" id="tkTo" value="${esc(to)}">
  <div class="grid g3"><div><label class="f">${vIco('sun', 16)} 햇살</label><input type="number" id="tkSun" value="${kind === 'sun' ? Math.min(1, weekLeft('sun')) : 0}" min="0" max="${weekLeft('sun')}"><span class="tiny muted">이번 주 ${weekLeft('sun')}개</span></div>
  <div><label class="f">${vIco('salt', 16)} 소금</label><input type="number" id="tkSalt" value="${kind === 'salt' ? 1 : 0}" min="0" max="${weekLeft('salt')}"><span class="tiny muted">이번 주 ${weekLeft('salt')}개</span></div>
  <div><label class="f">${vIco('time', 16)} 시간 기부</label><input type="number" id="tkTime" value="0" min="0" step="0.5"><span class="tiny muted">잔액 ${balance('time')}시간</span></div></div>
  <label class="f" for="tkMsg">한마디</label><textarea id="tkMsg" style="min-height:70px">고마워요.</textarea>
  <div class="row mt24"><button class="btn ghost" onclick="closeModal()">취소</button><button class="btn gold" onclick="if(!val('tkTo'))return toast('받는 사람을 적어 주세요');sendThanks(null)">선물 링크 만들기</button></div>`);
}
function tgGather() {
  const ints = S.profile.interests;
  const gs = [...D.gatherings].sort((a, b) => b.i.filter((x) => ints.includes(x)).length - a.i.filter((x) => ints.includes(x)).length);
  return `<div class="notice">지금은 <b>수동 실험 단계</b>예요. 아래는 운영자가 큐레이션하는 예시 프로그램이고, ‘관심 있어요’는 이 기기에만 저장돼요.</div>
  <div class="grid g2 mt16">${gs.map((g) => { const on = S.gatherInterest.includes(g.id), m = g.i.filter((x) => ints.includes(x)); return `<div class="card"><div class="row between"><span class="tag line">예시 프로그램</span><span class="tiny muted">${g.w} · ${g.cost}</span></div><h3 class="mt8">${esc(g.t)}</h3><p class="small muted mt0">${esc(g.d)}</p>
  <div class="row between"><div class="row">${g.i.map((x) => `<span class="tag ${m.includes(x) ? 'gold' : ''}">${esc(x)}</span>`).join('')}</div><button class="btn sm ${on ? '' : 'soft'}" onclick="toggleGather('${g.id}')">${on ? '✓ 관심 있음' : '관심 있어요'}</button></div></div>`; }).join('')}</div>
  <div class="card flat mt16"><h3 class="mt0">내가 열고 싶은 모임</h3><ul class="list">${S.gatherIdeas.map((x, i) => `<li class="item"><span>${esc(x.t)}</span><button class="link tiny" onclick="S.gatherIdeas.splice(${i},1);save();render()">빼기</button></li>`).join('') || '<li class="muted small">작은 모임 아이디어를 적어 두세요.</li>'}</ul>
  <div class="row"><input type="text" id="gIdea" placeholder="예: 동네 도서관 철학 산책" style="flex:1"><button class="btn sm" onclick="const t=val('gIdea');if(t){S.gatherIdeas.push({t,at:new Date().toISOString()});save();render()}">기록</button></div></div>
  <div class="card sage mt16"><h3 class="mt0">모임 안전 원칙</h3><ul class="small" style="margin:0;padding-left:18px;line-height:1.9"><li>6명 이하 소규모, 첫 만남은 공개된 장소에서</li><li>연락처·주소 등 개인정보는 본인이 원할 때만 공개</li><li>불편한 상황은 언제든 신고·차단하고 떠날 수 있음</li><li>상업적 이해관계는 항상 명확히 표시 · 가치(햇살·소금·시간)는 돈으로 거래하지 않음</li></ul></div>`;
}

/* ================= 가치 지갑 ================= */
function energyBreakdown() {
  const done = S.experiences.filter((e) => (e.reflection || []).length >= 3).length;
  const rows = [
    ['경험 기록', S.experiences.length, 1], ['회고 완료', done, 2], ['주간 체크인', S.checkins.length, 1], ['나다움 진단', (S.diag || []).length, 1],
    ['나눔·배움', S.share.sessions.length, 2], ['공유와 초대', S.share.sentCount || 0, 1], ['함께 기록', S.experiences.reduce((a, e) => a + (e.together || []).length, 0), 1]
  ];
  return { rows, total: rows.reduce((a, [, n, w]) => a + n * w, 0) };
}
function vWallet() {
  const eb = energyBreakdown();
  const tx = [...S.wallet.tx].sort((a, b) => b.at.localeCompare(a.at));
  return `<div class="eyebrow">가치 지갑 · Value Wallet</div><h1>돈으로 바꿀 수 없는 가치</h1>
  <p class="lead">감사, 지혜, 나를 가꾼 시간, 나눈 시간. 쌓을 수 있고, 나눌 수 있지만 사고팔 수는 없어요.</p>
  <div class="grid g4">${['sun', 'salt', 'energy', 'time'].map((k) => `<div class="card"><div class="row">${vIco(k, 28)}<b>${VALUE_KINDS[k].n}</b></div><div style="font-size:30px;font-weight:700;color:var(--deep);margin-top:6px">${balance(k)}${k === 'time' ? '<span class="small">시간</span>' : ''}</div><div class="small muted">${VALUE_KINDS[k].d}</div>${VALUE_KINDS[k].week ? `<div class="tiny muted mt8">이번 주 나눌 수 있는 ${VALUE_KINDS[k].n} ${weekLeft(k)}/${VALUE_KINDS[k].week}</div>` : ''}</div>`).join('')}</div>
  <div class="row mt16"><button class="btn gold" onclick="giftModal()">가치 나누기</button><button class="btn ghost" onclick="ui.tg='sessions';go('together')">나눔·배움 기록</button></div>
  <div class="grid g2 mt16">
  <div class="card"><h3 class="mt0">긍정에너지는 이렇게 쌓였어요</h3>${eb.rows.map(([n, c, w]) => `<div class="row between small" style="padding:4px 0;border-bottom:1px solid var(--line)"><span>${n} <span class="muted">× ${w}</span></span><b>${c * w}</b></div>`).join('')}<p class="tiny muted mt8">순위를 매기지 않아요. 나를 가꾼 흔적일 뿐이에요.</p></div>
  <div class="card"><h3 class="mt0">가치의 규칙</h3>${['sun', 'salt', 'energy', 'time'].map((k) => `<div class="row" style="align-items:flex-start;margin-bottom:10px;flex-wrap:nowrap">${vIco(k, 20)}<div class="small"><b>${VALUE_KINDS[k].n}</b> ${VALUE_KINDS[k].rule}</div></div>`).join('')}
  <p class="tiny muted">시간 규칙은 Edgar Cahn의 시간은행(time banking) 원칙을 따릅니다. 처음 시작할 때 환영 시간 3시간이 주어져요.</p></div></div>
  <section><h2>주고받은 기록</h2><div class="card flat"><ul class="list">${tx.map((t) => `<li class="item"><div class="row">${vIco(t.kind, 18)}<div><b>${t.dir === 'in' ? '+' : '−'}${t.amt}${t.kind === 'time' ? '시간' : ''} ${VALUE_KINDS[t.kind].n}</b> <span class="small muted">${t.who ? (t.dir === 'in' ? t.who + '님에게서' : t.who + '님에게') : ''}</span><div class="tiny muted">${esc(t.memo || '')}</div></div></div><span class="tiny muted">${t.at.slice(0, 10)}</span></li>`).join('')}</ul></div></section>
  <div class="notice mt16">시범 단계 안내: 서버 없이 링크를 믿고 기록하는 방식이라 위조를 막을 수 없어요. 정식 서비스에서는 계정과 상호 확인으로 기록을 검증할 예정이에요.</div>`;
}

/* ================= 비전 ================= */
function visionBanner() {
  return `<div class="card sage mt16"><div class="row between"><div><div class="eyebrow">우리의 방향</div><b style="font-size:17px">사람을 사람답게, 아름다운 나 = 나다운 나</b><div class="chips mt8">${PILLARS.map((p) => `<span class="tag gold" title="${esc(p.d)}">${p.k}</span>`).join('')}</div></div><button class="btn sm" onclick="go('diagnose')">나다움 진단</button></div></div>`;
}
function vVision() {
  return `<div class="eyebrow">비전 · Vision</div><h1>나답게 살고, 함께 나누기</h1>
  <p class="lead">AI가 일을 대신할수록, 사람을 사람답게 만드는 것은 효율이 아니라 취향, 취미, 교양, 그리고 나눔일지도 몰라요. 저마다 좋아하는 것을 해보고, 서로의 경험을 나누며 조금씩 달라질 수 있어요.</p>
  <div class="grid g2">${PILLARS.map((p, i) => `<div class="card"><div class="principle"><span class="n">${i + 1}</span><div><h3 class="mt0">${p.k}</h3><p class="muted mt0">${p.d}</p><p class="small mt0">${['나다움 진단 · 경험 회고에서 “아름답다고 느낀 것”을 기록해 나만의 취향 지도를 만들어요.', '관심사 기반 활동과 작은 모임으로 대가 없는 몰입을 일상에 들여요.', '탐구 노트와 11가지 탐구 방법으로 질문을 오래 품고, 다른 관점을 만나요.', '가르칠 만큼 잘하지 않아도, 오늘 배운 한 가지를 누군가와 나눌 수 있어요.'][i]}</p></div></div></div>`).join('')}</div>
  <section><h2>단계별 방향</h2><div class="card flat"><ul class="list small">
  <li><b>지금 (MVP)</b> 개인의 발견·설계·실천·성찰, 셀프 진단, 링크로 나누는 탐구·회고·감사</li>
  <li><b>다음 (검증 후)</b> 계정과 동기화, 동네·관심사 기반 멘토·배움 매칭, 가치 기록의 상호 확인</li>
  <li><b>장기</b> 지역 공동체·도서관·복지관과 연결된 나눔 생태계, 시간 가치를 공공 활동과 잇는 협력</li></ul></div></section>`;
}

function pillarBalance() {
  const cnt = Object.fromEntries(PILLARS.map((p) => [p.k, 0]));
  S.experiences.forEach((e) => (e.pillars || []).forEach((p) => { if (p in cnt) cnt[p]++; }));
  S.share.sessions.forEach(() => cnt['나눔']++);
  const mx = Math.max(1, ...Object.values(cnt));
  return `<div class="card"><h3 class="mt0">나다움 4축의 균형</h3><p class="tiny muted mt0">경험 기록에서 고른 축 + 나눔·배움 기록</p>
  ${PILLARS.map((p) => `<div class="mt8"><div class="row between small"><b>${p.k}</b><span class="muted">${cnt[p.k]}</span></div><div class="bar gold"><i style="width:${cnt[p.k] / mx * 100}%"></i></div></div>`).join('')}
  <p class="small mt16 muted">가장 적은 축: <b>${Object.entries(cnt).sort((a, b) => a[1] - b[1])[0][0]}</b> · <button class="link" onclick="go('diagnose/pillars')">4축 진단하기</button></p></div>`;
}

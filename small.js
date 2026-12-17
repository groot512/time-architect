'use strict';

// Public activity templates contain no participant information.
const SMALL_ACTIVITIES = Object.freeze({
  walk: { pillar:'취향', title:'늘 지나치던 길을 새로 보기', question:'늘 지나치던 길에서 오늘 마음이 머문 것은 무엇인가요?', steps:'20분쯤 천천히 걸으며 눈길이 가는 것 하나를 고르세요. 함께라면 같은 길에서 각자 다른 것을 골라 이야기해 보세요.', cat:'experience', m:30 },
  make: { pillar:'취미', title:'잘할 필요 없는 30분', question:'결과를 보여주지 않아도 다시 하고 싶은 일이 있나요?', steps:'좋아했던 노래를 연주하거나, 종이에 무언가를 그려 보세요. 끝내지 않아도 괜찮아요. 함께라면 서로 어느 순간에 몰입했는지 들어 보세요.', cat:'experience', m:30 },
  read: { pillar:'교양', title:'한 페이지에서 질문 하나', question:'어떤 한 문장이 내 생각을 멈추게 했나요?', steps:'책 한 페이지를 천천히 읽고 질문 하나를 골라요. 함께라면 한 문장을 각자 고른 뒤, 서로 다르게 읽힌 대목을 이야기해 보세요.', cat:'explore', m:30 },
  give: { pillar:'나눔', title:'내가 아는 것을 한 사람과 나누기', question:'나한테는 익숙하지만, 누군가에겐 도움이 될 한 가지는?', steps:'내가 아는 요령 하나를 떠올려요. 먼저 상대에게 도움이 필요한지 묻고, 원한다면 보여 주세요. 내 방식과 다른 방법이 있다면 그것도 들어 보세요.', cat:'relation', m:30 }
});
function smallItem(id) { return Object.hasOwn(SMALL_ACTIVITIES, id) ? SMALL_ACTIVITIES[id] : null; }
function smallPlan(id) {
  const entries = Object.entries(S.weeks || {}).sort(([a], [b]) => b.localeCompare(a));
  for (const [wk, value] of entries) {
    const p = value.plans.find((item) => item.smallId === id && (!item.done || wk === thisWeek()));
    if (p) return { wk, p };
  }
  return null;
}
function vSmall(id) {
  const a = smallItem(id);
  if (!a) return `<div class="eyebrow">취향 · 취미 · 교양 · 나눔</div><h1>이번 주에 해볼 작은 일</h1><p class="lead">하나만 골라요. 잘할 필요도, 남에게 보여줄 필요도 없어요.</p>
    <div class="grid g2 small-tiles">${Object.entries(SMALL_ACTIVITIES).map(([k, x]) => `<a class="card small-tile" href="#/small/${k}"><span class="tag">${x.pillar} · ${x.m}분</span><h2>${x.title}</h2><p class="muted mt0">${x.question}</p></a>`).join('')}</div>
    <p class="muted small mt16">쉬어 가거나 마음이 바뀌어도 괜찮아요.</p><a href="#/home">홈으로</a>`;
  const found = smallPlan(id);
  const linked = found && S.experiences.find((e) => e.id === found.p.expId);
  return `<a href="#/small" class="small">다른 활동 고르기</a><div class="eyebrow mt16">${a.pillar} · 약 ${a.m}분</div><h1>${a.title}</h1>
    <p class="lead">${a.question}</p><div class="card sage"><h2>화면 밖에서 이렇게 해봐요</h2><p>${a.steps}</p></div>
    <div class="row mt16 small-actions">${found ? `<button class="btn" onclick="smallReflect('${id}')">${linked ? '내 두 줄 다시 보기' : '다녀왔어요 · 두 줄 남기기'}</button>` : `<button class="btn" onclick="startSmall('${id}')">혼자 해보기</button>`}
    <button class="btn ghost" onclick="showSmallInvite('${id}')">한 사람 초대하기</button></div>
    ${found ? `<p class="small muted mt16">${linked ? '두 줄을 내 경험에 저장했어요.' : '내 활동에 담았어요. 다녀온 뒤 여기서 돌아볼 수 있어요.'} <a href="#/home">오늘로</a></p>` : '<p class="small muted mt16">로그인 없이 시작할 수 있어요.</p>'}`;
}
function startSmall(id) {
  const a = smallItem(id); if (!a) return;
  if (!smallPlan(id)) {
    week(thisWeek()).plans.push({ id:uid(), t:a.title, c:a.cat, m:a.m, day:null, part:null, done:false, smallId:id });
    S._started = true; save();
  }
  render();
}
function smallHomeCard() {
  const pending = Object.keys(SMALL_ACTIVITIES).find((id) => {
    const found = smallPlan(id); return found && !found.p.done;
  });
  return `<section class="card sage small-home"><h2>${pending ? '내가 고른 작은 일' : '이번 주에 해볼 작은 일'}</h2>
    <p>${pending ? SMALL_ACTIVITIES[pending].title : '좋아하는 것, 더 알고 싶은 것, 누군가와 나누고 싶은 것에서 시작해요.'}</p>
    <a class="btn" href="#/small${pending ? '/' + pending : ''}">${pending ? '활동 이어보기' : '작은 일 고르기'}</a></section>`;
}
function showSmallInvite(id) {
  const a = smallItem(id); if (!a) return;
  const url = new URL('start.html', location.href);
  url.searchParams.set('a', id);
  const saveLabel = smallPlan(id) ? '' : `<button class="btn ghost" onclick="startSmall('${id}'); closeModal()">나도 활동에 담기</button>`;
  openModal(`<h2>한 사람에게 건네는 질문</h2>
    <div class="card sage"><b>${a.title}</b><p class="mt8">${a.question}</p></div>
    <p class="small muted mt16">이 링크는 누구나 열 수 있어요. 활동과 질문만 담겨 있고, 이름·장소·내 기록은 들어가지 않아요.</p>
    <label class="f" for="smallLink">활동 링크</label><input id="smallLink" type="text" readonly value="${esc(url.href)}" onclick="this.select()">
    <div class="row mt16"><button class="btn" onclick="copyText(val('smallLink'))">링크 복사</button>${navigator.share ? '<button class="btn ghost" onclick="shareSmall()">공유하기</button>' : ''}${saveLabel}<button class="link" onclick="closeModal()">닫기</button></div>`);
  ui.smallShare = { title: a.title, text: a.question, url: url.href };
}
function shareSmall() { if (navigator.share && ui.smallShare) navigator.share(ui.smallShare).catch(() => {}); }
function smallReflect(id, wk, planId) {
  const p = wk && S.weeks[wk]?.plans.find((x) => x.id === planId && x.smallId === id);
  const f = p ? { wk, p } : smallPlan(id); if (!f) return;
  ui.smallReflectionTarget = { wk: f.wk, planId: f.p.id, id };
  const prior = S.experiences.find((e) => e.id === f.p.expId);
  const notes = prior?.smallNotes || [];
  openModal(`<h2>다녀와서 두 줄</h2><p class="small muted">내 경험에만 남아요. 한 줄만 적어도 괜찮아요.</p>
    <label class="f" for="smallSeen">내가 보고 느낀 것</label><textarea id="smallSeen" maxlength="1000">${esc(notes[0] || '')}</textarea>
    <label class="f" for="smallOther">다른 사람 덕분에, 혹은 혼자였기에 새로 보인 것</label><textarea id="smallOther" maxlength="1000">${esc(notes[1] || '')}</textarea>
    <label class="f"><input type="checkbox" id="smallTogether" ${prior?.with === 'with' ? 'checked' : ''}> 누군가와 함께 했어요</label>
    <div class="row mt16"><button class="btn" onclick="saveSmallReflection('${id}')">내 경험에 저장</button><button class="btn ghost" onclick="closeModal()">나중에</button></div>`);
}
function saveSmallReflection(id) {
  const a = smallItem(id), t = ui.smallReflectionTarget;
  const p = t?.id === id && S.weeks[t.wk]?.plans.find((x) => x.id === t.planId && x.smallId === id);
  if (!a || !p) return;
  const f = { p };
  const notes = [val('smallSeen'), val('smallOther')];
  if (!notes.some(Boolean)) return toast('한 줄을 적어 주세요');
  const withWho = $('smallTogether').checked ? 'with' : 'solo';
  let e = S.experiences.find((x) => x.id === f.p.expId);
  if (!e) {
    e = { id:uid(), title:a.title, date:ymd(), cat:a.cat, selfChosen:'yes', offline:true, energy:'flat', inquiryId:'', values:[], pillars:[a.pillar], reflection:[], together:[], createdAt:new Date().toISOString() };
    S.experiences.push(e);
  }
  e.with = withWho;
  e.smallNotes = notes;
  e.note = notes.filter(Boolean).join('\n');
  f.p.done = true; f.p.expId = e.id;
  save(); closeModal(); render(); crisisCheck(e.note);
}
function vDemo() {
  return `<div class="eyebrow">읽기 전용 예시 · 내 기록과 별개</div><h1>같은 길, 다른 풍경</h1>
  <p class="lead">예시를 열어도 내 기록은 바뀌지 않아요.</p>
  <div class="grid g2">
  <div class="card"><span class="tag">취향</span><h2>늘 지나치던 길을 새로 보기</h2><p>친구와 20분만 걸으며 각자 마음에 남는 장면 하나를 골랐어요.</p></div>
  <div class="card"><span class="tag">두 줄 회고</span><h2>우리가 본 것</h2><p>나는 오래된 간판에 눈이 갔어요.</p><p>친구는 가게 앞 빈 의자를 봤어요. 누가 앉는 곳일지 처음 궁금해졌어요.</p></div></div>
  <div class="row mt16"><a class="btn" href="#/small/walk">이 활동 직접 해보기</a><a href="#/home">홈으로</a></div>`;
}

/* 나를 보는 여섯 시선: 자체 성찰 질문. 공식 척도를 옮기거나 채점하지 않는다. */
const SELF_LENSES = [
  { id:'strength', title:'써먹은 강점', focus:'내가 실제로 보여 준 힘', source:'성격 강점 연구 · VIA 참고', example:'회의에서 다들 넘어가려던 숫자를 다시 확인했어요.', qs:['최근 일이나 집안일, 모임에서 내가 한 행동 하나를 떠올려 보세요. 그때 무엇을 잘했나요?', '그 행동이 도움이 된 때와, 같은 방식이 오히려 부담이 된 때는 언제였나요?'], act:'read' },
  { id:'taste', title:'취향·취미·교양', focus:'누가 시키지 않아도 마음이 향하는 곳', source:'플랫폼 자체 관점', example:'도서관에서 반납하다가, 처음 보는 분야의 책을 한참 들춰봤어요.', qs:['볼일이 끝난 뒤에도 눈길이나 손길이 머문 것은 무엇이었나요?', '남에게 보여줄 필요도, 잘할 필요도 없다면 거기에 어떤 시간을 더 써보고 싶나요?'], act:'make' },
  { id:'rhythm', title:'삶의 리듬', focus:'무엇이 나를 채우고 무엇이 지치게 하는가', source:'웰빙 연구 · PERMA 참고', example:'퇴근길 한 정거장을 걸을 때는 숨이 트였지만, 밤늦게까지 메시지에 답한 날은 아무것도 즐기기 어려웠어요.', qs:['지난 일주일에 즐거움이나 몰입, 연결감, 성취감이 남은 순간이 있었나요? 하나만 골라보세요.', '그 시간을 가능하게 한 조건이나 어렵게 한 조건은 무엇이었나요? 내 의지 말고도 시간, 몸 상태, 일과 돌봄을 살펴보세요.'], act:'walk' },
  { id:'meaning', title:'의미와 방향', focus:'이미 의미 있는 것과 아직 찾는 것', source:'삶의 의미 연구 · MLQ 참고', example:'일은 계속하고 있지만, 후배가 혼자 해낼 수 있게 도울 때 특히 보람이 있었어요.', qs:['잘한 일보다 “이 일은 하길 잘했다” 싶었던 장면은 무엇이었나요?', '이미 내 삶에 있는 소중한 것과, 앞으로 직접 경험하며 더 알아보고 싶은 것을 구분해 보세요.'], act:'read' },
  { id:'roles', title:'관계 속의 나', focus:'기대받는 역할과 내가 선택하는 역할', source:'플랫폼 자체 관점', example:'가족 모임 준비는 기꺼이 돕지만, 모든 연락을 혼자 맡는 게 당연해지는 건 달랐어요.', qs:['가족, 직장, 친구나 모임에서 맡는 역할 가운데 기꺼이 하는 일과 어쩔 수 없이 하는 일이 있나요?', '그 역할을 지키면서도 내 시간이나 기준을 지킬 수 있는 작은 경계가 있을까요?'], act:'walk' },
  { id:'community', title:'우리에게 보태는 나', focus:'나의 관심과 이웃의 필요가 만나는 곳', source:'플랫폼 자체 관점', example:'동네 모임에서 자료를 만드는 게 좋았는데, 참여자들이 원한 건 안내를 좀 더 쉽게 받는 것이었어요.', qs:['내가 좋아하는 일이나 배운 것 중 누구와 나눌 때 서로에게 도움이 되는 게 있나요?', '내가 주고 싶은 것과 상대가 실제로 원하는 것이 다를 수도 있어요. 어떤 작은 질문이나 행동으로 확인해 볼까요?'], act:'give' }
];
const SELF_KEY = 'time-architect.self-lenses.v1';
function loadSelfNotes() {
  const data = JSON.parse(localStorage.getItem(SELF_KEY) || '{}');
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}
function selfNotesView() { try { return loadSelfNotes(); } catch (_) { return {}; } }
function selfIntroHtml() {
  const notes = selfNotesView();
  const count = SELF_LENSES.filter((x) => notes[x.id]?.scene).length;
  return `<section><div class="card sage"><div class="eyebrow">생활 속 자기탐색 · 점수 없음</div>
  <h2 class="mt0">나를 보는 여섯 시선</h2><p>직장, 가족, 동네에서 실제로 있었던 장면 하나를 여러 시선으로 돌아봐요. 여섯 가지를 모두 채울 필요는 없어요.</p>
  <div class="row"><a class="btn" href="#/diagnose/lenses">시선 고르기</a>${count ? `<span class="small muted">메모가 있는 시선 ${count}개</span>` : ''}</div></div></section>`;
}
function vSelfLenses(id) {
  const lens = SELF_LENSES.find((x) => x.id === id);
  const notes = selfNotesView();
  if (id && !lens) return '<p>이 시선을 찾지 못했어요. <a href="#/diagnose/lenses">여섯 시선 보기</a></p>';
  if (!lens) return `<a class="link small" href="#/diagnose">‹ 나다움 진단</a>
    <div class="eyebrow mt16">생활 속 자기탐색</div><h1>나를 보는 여섯 시선</h1>
    <p class="lead">검사 결과보다 실제 장면을 먼저 살펴봐요. 오래 생각하지 않아도 돼요. 마음이 가는 질문 하나면 충분해요.</p>
    <div class="grid g3 mt16">${SELF_LENSES.map((x) => `<a class="card" style="text-decoration:none;color:inherit" href="#/diagnose/lenses-${x.id}"><span class="tag line">${notes[x.id]?.scene ? '메모 있음' : '자체 성찰 질문'}</span><h2 class="mt8">${x.title}</h2><p class="muted mt0">${x.focus}</p><span class="tiny muted">${x.source}</span></a>`).join('')}</div>
    <p class="notice mt16">성격을 유형화하거나 점수를 매기지 않아요. 메모는 이 브라우저에만 저장되며 계정 동기화나 앱 백업에 포함되지 않아요.</p>
    <section><div class="card flat"><h2 class="mt0">전통의 시선 · 추후</h2><p class="mb0">사주팔자는 성격 검사나 미래 예측과 섞지 않고, 전통의 표현을 내 경험에 비춰 보는 선택형 성찰로 검토하고 있어요. 지금은 생년월일을 받지 않아요.</p></div></section>`;
  const n = notes[id] || {};
  return `<a class="link small" href="#/diagnose/lenses">‹ 여섯 시선</a><div class="eyebrow mt16">${lens.source}</div><h1>${lens.title}</h1><p class="lead">${lens.focus}</p>
    <div class="card flat"><p class="small mt0"><b>장면 예시</b> · ${lens.example}</p><ol>${lens.qs.map((q) => `<li>${q}</li>`).join('')}</ol></div>
    <form class="card mt16" onsubmit="event.preventDefault(); saveSelfLens('${lens.id}')">
      <label class="f" for="lensScene">내가 겪은 장면</label><textarea id="lensScene" rows="3" required maxlength="1000" placeholder="언제, 어디서, 무슨 일이 있었나요?">${esc(n.scene || '')}</textarea>
      <label class="f" for="lensReading">내가 붙인 해석 · 선택</label><textarea id="lensReading" rows="2" maxlength="1000" placeholder="나는 왜 그랬을까요? 다른 설명도 있나요?">${esc(n.reading || '')}</textarea>
      <label class="f" for="lensStep">이번 주에 해볼 작은 행동 · 선택</label><textarea id="lensStep" rows="2" maxlength="400" placeholder="예: 퇴근길에 동네 도서관에 들러 낯선 책 한 권 펼쳐 보기">${esc(n.step || '')}</textarea>
      <div class="row mt16"><button class="btn" type="submit">이 브라우저에 저장</button>${n.scene ? `<button class="link small" type="button" onclick="deleteSelfLens('${lens.id}')">이 메모 지우기</button>` : ''}</div>
      <p class="small muted mt8">계정이나 외부 서비스로 보내지 않아요.</p>
    </form>
    <div class="card sage mt16"><h2 class="mt0">기록에서 경험으로</h2><p>행동이 잘 떠오르지 않으면 10~30분짜리 활동을 골라보세요.</p><a class="btn soft" href="#/small/${lens.act}">작은 활동 둘러보기</a></div>`;
}
function saveSelfLens(id) {
  if (!SELF_LENSES.some((x) => x.id === id)) return;
  const scene = $('lensScene').value.trim();
  if (!scene) return toast('실제로 겪은 장면을 한 줄 적어 주세요.');
  try {
    const notes = loadSelfNotes();
    notes[id] = {scene, reading:$('lensReading').value.trim(), step:$('lensStep').value.trim()};
    localStorage.setItem(SELF_KEY, JSON.stringify(notes));
  } catch (_) { return toast('저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.'); }
  render();
  toast('이 브라우저에 저장했어요.');
}
function deleteSelfLens(id) {
  if (!SELF_LENSES.some((x) => x.id === id) || !confirm('이 시선에 저장한 메모를 지울까요?')) return;
  try {
    const notes = loadSelfNotes();
    delete notes[id];
    if (Object.keys(notes).length) localStorage.setItem(SELF_KEY, JSON.stringify(notes));
    else localStorage.removeItem(SELF_KEY);
  } catch (_) { return toast('메모를 지우지 못했어요.'); }
  render();
  toast('메모를 지웠어요.');
}

/* 시간의 설계자 — 나다움 셀프 진단 (아름다운 나 = 나다운 나) */
'use strict';
const AGREE5 = ['전혀 아니다', '아니다', '보통', '그렇다', '매우 그렇다'];
const AGREE7 = ['전혀 그렇지 않다', '그렇지 않다', '약간 그렇지 않다', '보통이다', '약간 그렇다', '그렇다', '매우 그렇다'];
const VALUE_CARDS = [
  ['수용', '있는 그대로 받아들여지는 것'], ['성취', '의미 있는 일을 이루는 것'], ['모험', '새롭고 설레는 경험'], ['자율', '스스로 결정하고 독립적인 삶'], ['아름다움', '주변의 아름다움을 알아보는 것'],
  ['돌봄', '다른 사람을 보살피는 것'], ['도전', '어려운 과제에 부딪혀 보는 것'], ['편안함', '즐겁고 편안한 삶'], ['헌신', '오래가는 의미 있는 약속'], ['연민', '타인의 아픔을 느끼고 행동하는 것'],
  ['기여', '세상에 오래 남을 기여'], ['협력', '다른 사람과 함께 일하는 것'], ['창의성', '새로운 생각을 만드는 것'], ['믿음직함', '믿을 수 있는 사람이 되는 것'], ['생태', '자연과 조화롭게 사는 것'],
  ['가족', '행복하고 사랑이 있는 가족'], ['우정', '가깝고 든든한 친구'], ['즐거움', '놀고 즐기는 것'], ['너그러움', '내가 가진 것을 나누는 것'], ['진정성', '나답게 사는 것'],
  ['영성', '영적으로 자라고 성숙하는 것'], ['성장', '계속 변화하고 자라는 것'], ['건강', '몸이 건강하고 튼튼한 것'], ['정직', '솔직하고 진실한 것'], ['희망', '긍정적이고 낙관적인 시선'],
  ['겸손', '겸손하고 소박한 태도'], ['유머', '삶과 세상의 웃긴 면을 보는 것'], ['내면의 평화', '마음의 평온'], ['친밀함', '깊은 속마음을 나누는 관계'], ['정의', '모두에게 공정한 것'],
  ['지식', '배우고 가치 있는 앎을 넓히는 것'], ['여가', '쉬고 즐길 시간'], ['사랑', '사랑하고 사랑받는 것'], ['숙달', '익숙한 일을 깊이 잘하게 되는 것'], ['마음챙김', '지금 이 순간을 의식하며 사는 것'],
  ['개방성', '새로운 경험과 생각에 열린 태도'], ['목적', '삶의 의미와 방향'], ['책임', '책임 있는 결정을 하는 것'], ['단순함', '최소한으로 단순하게 사는 것'], ['고독', '혼자만의 시간과 공간'],
  ['안정', '꾸준하고 변함없는 삶'], ['관용', '나와 다른 사람을 존중하는 것'], ['전통', '존중받아 온 과거의 방식을 따르는 것'], ['자기이해', '나를 깊이 이해하는 것'], ['세계평화', '세상의 평화를 위해 애쓰는 것']
];
const TOOLS = [
  { k: 'pillars', n: '나다움 4축 진단', g: '나다움', time: '3분', d: '취향 · 취미 · 교양 · 나눔, 사람을 사람답게 만드는 네 가지 축에서 지금의 나를 봐요.', src: '시간의 설계자 자체 문항 (검증된 척도 아님)', type: 'likert', scale: AGREE5,
    sub: { 취향: [0, 1, 2], 취미: [3, 4, 5], 교양: [6, 7, 8], 나눔: [9, 10, 11] },
    items: ['내가 무엇을 좋아하고 싫어하는지 분명하게 말할 수 있다', '남의 평가보다 내 마음에 드는지를 기준으로 고른다', '내 공간·옷·물건에 나만의 색이 묻어 있다',
      '대가 없이도 즐겁게 몰입하는 활동이 있다', '지난 한 달 동안 그 활동에 꾸준히 시간을 썼다', '잘하지 못해도 즐기는 것이 하나 이상 있다',
      '최근 새로운 분야의 책·강연·전시를 일부러 찾아본 적이 있다', '나와 다른 생각을 들으면 먼저 이해해 보려 한다', '역사·예술·과학 같은 세계에 대한 호기심이 자주 생긴다',
      '내가 가진 시간·지식·마음을 대가 없이 나눈 경험이 최근에 있다', '누군가에게 배움을 청하거나 도움을 받는 것이 어색하지 않다', '내가 속한 공동체에 기여하고 있다고 느낀다'] },
  { k: 'values', n: '가치 카드 분류', g: '나다움', time: '7분', d: '45장의 가치 카드를 매우 중요 / 중요 / 덜 중요로 나누고, 가장 소중한 다섯 가지를 골라요.', src: 'Miller, C’de Baca, Matthews & Wilbourne (2001) Personal Values Card Sort에서 발췌·번역 (퍼블릭 도메인)', type: 'cards' },
  { k: 'ikigai', n: '이키가이 지도', g: '나다움', time: '10분', d: '좋아하는 것, 잘하는 것, 이웃에게 필요한 것, 나눌 수 있는 것의 겹침에서 나의 자리를 찾아요.', src: '이키가이(生き甲斐) 프레임을 노동 이후 관점으로 변형 (“돈 벌 수 있는 것” → “나눌 수 있는 것”)', type: 'ikigai' },
  { k: 'bestself', n: '최고의 나 글쓰기', g: '나다움', time: '15분', d: '모든 것이 잘 풀린 10년 뒤의 하루를 구체적으로 써 봐요.', src: 'Best Possible Self 글쓰기 연습 (King, 2001) 방식을 차용', type: 'write' },
  { k: 'bigfive', n: '성격 5요인 (Mini-IPIP)', g: '성향', time: '4분', d: '외향성, 친화성, 성실성, 정서적 민감성, 개방성. 좋고 나쁨이 아니라 나의 결을 알아봐요.', src: 'Donnellan et al. (2006) Mini-IPIP 20문항 · IPIP 퍼블릭 도메인 · 비공식 한국어 번역', type: 'likert', scale: AGREE5,
    sub: { 외향성: [0, -5, 10, -15], 친화성: [1, -6, 11, -16], 성실성: [2, -7, 12, -17], '정서적 민감성': [3, -8, 13, -18], 개방성: [4, -9, -14, -19] },
    items: ['모임에서 분위기를 띄우는 편이다', '다른 사람의 감정에 공감한다', '해야 할 일을 바로 처리한다', '기분 변화가 잦다', '상상력이 풍부하다',
      '말을 많이 하지 않는다', '다른 사람의 문제에는 관심이 없다', '물건을 제자리에 두는 것을 자주 잊는다', '대부분의 시간 동안 편안하다', '추상적인 생각에는 관심이 없다',
      '모임에서 여러 사람과 이야기를 나눈다', '다른 사람의 감정을 함께 느낀다', '정돈된 것을 좋아한다', '쉽게 속상해진다', '추상적인 생각을 이해하기 어렵다',
      '주로 눈에 띄지 않게 뒤에 있는 편이다', '다른 사람에게 별로 관심이 없다', '일을 엉망으로 만들 때가 있다', '우울한 기분을 느끼는 일이 드물다', '상상력이 좋은 편은 아니다'] },
  { k: 'needs', n: '기본 심리 욕구', g: '성향', time: '2분', d: '자율 · 유능 · 관계, 사람이 생기를 느끼는 세 가지 조건이 지금 얼마나 채워져 있는지 봐요.', src: '자기결정이론(Deci & Ryan)의 세 욕구 틀을 바탕으로 한 자체 문항', type: 'likert', scale: AGREE5,
    sub: { 자율: [0, 1, 2], 유능: [3, 4, 5], 관계: [6, 7, 8] },
    items: ['요즘 나는 내가 원해서 하는 일을 하고 있다', '내 시간을 어떻게 쓸지 스스로 정한다고 느낀다', '해야 해서가 아니라 하고 싶어서 하는 일이 많다',
      '나는 중요한 일을 해낼 수 있다고 느낀다', '최근 무언가를 배우거나 나아지는 느낌을 받았다', '작은 성취를 자주 경험한다',
      '나를 아끼는 사람들과 연결되어 있다고 느낀다', '마음을 터놓고 이야기할 사람이 있다', '내가 누군가에게 필요한 존재라고 느낀다'] },
  { k: 'wheel', n: '삶의 균형 바퀴', g: '삶의 질', time: '2분', d: '여덟 가지 삶의 영역에 0~10점을 매겨 지금의 바퀴 모양을 그려요.', src: '코칭에서 널리 쓰이는 Wheel of Life 방식 · 영역은 서비스 비전에 맞게 구성', type: 'wheel',
    areas: ['몸과 건강', '마음과 쉼', '관계와 가족', '배움과 교양', '취미와 놀이', '취향과 아름다움', '나눔과 공동체', '일과 성장'] },
  { k: 'perma', n: '웰빙 다섯 영역 (PERMA)', g: '삶의 질', time: '3분', d: '긍정정서 · 몰입 · 관계 · 의미 · 성취, 다섯 영역의 균형을 스스로 점검해요.', src: 'Seligman (2011) PERMA 모델 기반 자체 문항 · 공식 PERMA-Profiler(Butler & Kern, 2016)는 아래 외부 링크', type: 'likert', scale: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], scaleHint: '0 전혀 아니다 ~ 10 매우 그렇다',
    sub: { 긍정정서: [0, 1], 몰입: [2, 3], 관계: [4, 5], 의미: [6, 7], 성취: [8, 9] },
    items: ['최근 기쁨이나 즐거움을 자주 느꼈다', '대체로 마음이 편안하고 만족스러웠다', '시간 가는 줄 모르고 빠져드는 일이 있었다', '하는 일에 흥미와 호기심을 느꼈다',
      '힘들 때 기댈 수 있는 사람이 있다', '사람들과의 관계에서 따뜻함을 느꼈다', '내 삶이 가치 있는 방향으로 가고 있다고 느낀다', '나보다 큰 무언가에 연결되어 있다고 느낀다',
      '스스로 세운 목표를 향해 나아가고 있다', '최근 해낸 일에 뿌듯함을 느꼈다'] },
  { k: 'swls', n: '삶의 만족 척도 (SWLS)', g: '삶의 질', time: '1분', d: '내 삶 전체에 대해 얼마나 만족하는지 다섯 문항으로 봐요.', src: 'Diener, Emmons, Larsen & Griffin (1985) · 비상업적 사용 허용 · 비공식 한국어 번역', commercial: true, type: 'likert', scale: AGREE7, total: true,
    items: ['대체로 나의 삶은 내가 이상적으로 여기는 삶에 가깝다', '내 삶의 조건들은 매우 좋다', '나는 내 삶에 만족한다', '지금까지 나는 삶에서 원하는 중요한 것들을 얻었다', '삶을 다시 산다 해도 거의 바꾸고 싶은 것이 없다'] },
  { k: 'flourish', n: '번영 척도 (Flourishing)', g: '삶의 질', time: '2분', d: '관계, 목적, 낙관, 유능감 등 스스로 느끼는 “잘 살고 있음”을 여덟 문항으로 봐요.', src: 'Diener et al. (2009/2010) Flourishing Scale · 비상업적 사용 허용 · 비공식 한국어 번역', commercial: true, type: 'likert', scale: AGREE7, total: true,
    items: ['나는 목적 있고 의미 있는 삶을 살고 있다', '나의 인간관계는 서로 지지해 주고 보람이 있다', '나는 일상 활동에 몰입하고 흥미를 느낀다', '나는 다른 사람들의 행복과 안녕에 적극적으로 기여한다',
      '나는 나에게 중요한 활동들을 해낼 능력이 있다', '나는 좋은 사람이며 좋은 삶을 살고 있다', '나는 나의 미래에 대해 낙관적이다', '사람들은 나를 존중한다'] }
];
const EXTERNAL = [
  { n: 'VIA 성격 강점 검사', d: '성격 강점을 살펴보는 공식 검사', url: 'https://www.viacharacter.org/', guide: 'https://www.viacharacter.org/faq/permissions-and-guidelines-for-use-and-interpretation' },
  { n: 'PERMA-Profiler (공식)', d: 'Butler & Kern (2016)의 다차원 웰빙 척도', url: 'https://www.peggykern.org/questionnaires.html', guide: 'https://peggykern.org/uploads/5/6/6/7/56678211/the_perma-profiler_101416.pdf#page=2' },
  { n: '삶의 의미 질문지 MLQ', d: '삶의 의미를 느끼는 정도와 탐색하는 정도를 따로 보는 척도', url: 'https://www.michaelfsteger.com/mlq', guide: 'https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART001016011' }
];
const tool = (k) => TOOLS.find((t) => t.k === k);
const latest = (k) => [...(S.diag || [])].filter((r) => r.tool === k).sort((a, b) => b.at.localeCompare(a.at))[0];
const diagHist = (k) => [...(S.diag || [])].filter((r) => r.tool === k).sort((a, b) => a.at.localeCompare(b.at));

/* ---------- 차트 ---------- */
function radar(labels, vals, prev, size = 300) {
  const c = size / 2, R = size / 2 - 46, n = labels.length;
  const pt = (i, r) => [c + r * Math.sin(2 * Math.PI * i / n), c - r * Math.cos(2 * Math.PI * i / n)];
  const poly = (vs) => vs.map((v, i) => pt(i, R * Math.max(0.02, v)).map((x) => x.toFixed(1)).join(',')).join(' ');
  const grid = [0.25, 0.5, 0.75, 1].map((g) => `<polygon points="${labels.map((_, i) => pt(i, R * g).join(',')).join(' ')}" fill="none" stroke="#cbd8d0" stroke-width="1"/>`).join('');
  const axes = labels.map((l, i) => { const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 22); return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#e1e8e3"/><text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" font-size="12" text-anchor="middle" fill="#20332e">${esc(l)}</text>`; }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" style="width:100%;max-width:${size + 40}px;display:block;margin:0 auto">${grid}${axes}
  ${prev ? `<polygon points="${poly(prev)}" fill="none" stroke="#a07845" stroke-dasharray="4 3" stroke-width="1.5"/>` : ''}
  <polygon points="${poly(vals)}" fill="rgba(40,89,71,.22)" stroke="#285947" stroke-width="2"/>${vals.map((v, i) => { const [x, y] = pt(i, R * Math.max(0.02, v)); return `<circle cx="${x}" cy="${y}" r="3.5" fill="#285947"/>`; }).join('')}</svg>`;
}
const level = (p) => p >= 0.75 ? '높은 편' : p > 0.55 ? '보통보다 높은 편' : p >= 0.45 ? '보통' : p >= 0.25 ? '보통보다 낮은 편' : '낮은 편';

/* ---------- 홈 ---------- */
function vDiagnose(k) {
  if (k === 'lenses') return vSelfLenses();
  if (k && k.startsWith('lenses-')) return vSelfLenses(k.slice(7));
  if (k) return vTool(k);
  const groups = ['나다움', '성향', '삶의 질'];
  return `<div class="eyebrow">나다움 진단 · Self Check</div><h1>아름다운 나 = 나다운 나</h1>
  <p class="lead">정답도 등급도 없어요. 지금의 나를 비춰 보는 거울이에요. 한 달에 한 번쯤 다시 해 보면 달라진 나를 볼 수 있어요.</p>
  ${selfIntroHtml()}
  ${reportHtml()}
  ${groups.map((g) => `<section><h2>${g}</h2><div class="grid g3">${TOOLS.filter((t) => t.g === g).map((t) => { const l = latest(t.k); return `<a class="card" style="text-decoration:none;color:inherit;display:flex;flex-direction:column" href="#/diagnose/${t.k}"><div class="row between"><span class="tag ${l ? '' : 'line'}">${l ? l.at.slice(0, 10) + ' 완료' : '아직 안 함'}</span><span class="tiny muted">${t.time}</span></div><h3 class="mt8">${t.n}</h3><p class="small muted mt0" style="flex:1">${t.d}</p>${t.commercial ? '<span class="tiny muted">비상업 시범용 척도</span>' : ''}</a>`; }).join('')}</div></section>`).join('')}
  <section><h2>연구와 공식 검사</h2><p class="small muted">위 생활 성찰 질문과는 별개의 도구예요. 아래 원본 문항과 공식 점수는 이 앱에 넣지 않았어요.</p>
  <div class="grid g3">${EXTERNAL.map((x, i) => `<div class="card flat"><b><a href="${x.url}" target="_blank" rel="noopener noreferrer">${x.n} ↗</a></b><p class="small muted mt8">${x.d}</p><a class="small" href="${x.guide}" target="_blank" rel="noopener noreferrer">${i === 2 ? '한국 대학생 대상 타당화 연구' : '원저작자 사용 안내'} ↗</a></div>`).join('')}</div></section>
  <div class="notice mt24">앱의 성찰 도구는 의학적·심리학적 진단이 아니에요. 마음이 많이 힘들다면 <button class="link" onclick="openModal(helpHtml(false))">전문 상담</button>을 먼저 권해요.<br>
  라이선스: SWLS·Flourishing Scale은 저자가 비상업적 사용을 허용한 척도로, 유료화 전 라이선스 확인 또는 자체 문항 교체가 필요해요. 번역은 공식 한국어판이 아닌 비공식 번역이에요.</div>`;
}
function reportHtml() {
  const p = latest('pillars'), v = latest('values'), b = latest('bigfive'), n = latest('needs'), w = latest('wheel'), ik = latest('ikigai');
  if (!p && !v && !b && !n && !w) return `<div class="card deep"><h2 style="color:#fff" class="mt0">나다움 리포트</h2><p class="muted mt0">진단을 하나씩 마치면 여기에 나의 모습이 모여요. <b style="color:#fff">나다움 4축 진단</b>부터 시작해 보세요.</p><a class="btn gold" href="#/diagnose/pillars">4축 진단 시작 (3분)</a></div>`;
  return `<div class="card"><h2 class="mt0">나다움 리포트</h2><div class="grid g2">
  ${p ? `<div><div class="small muted">나다움 4축</div>${radar(Object.keys(p.scores), Object.values(p.scores), null, 240)}</div>` : ''}
  <div class="stack">
   ${p ? `<p class="mt0"><b>가장 나다운 축</b> ${topKey(p.scores)} · <b>자라날 축</b> ${lowKey(p.scores)}</p>` : ''}
   ${v ? `<p class="mt0"><b>소중한 가치</b> ${v.data.top.map((x) => `<span class="tag gold">${esc(x)}</span>`).join(' ')}</p>` : ''}
   ${b ? `<p class="mt0"><b>성격의 결</b> ${Object.entries(b.scores).sort((a, c) => c[1] - a[1]).slice(0, 2).map(([k]) => k).join(', ')}이(가) 두드러져요</p>` : ''}
   ${n ? `<p class="mt0"><b>채워 줄 욕구</b> ${lowKey(n.scores)}</p>` : ''}
   ${w ? `<p class="mt0"><b>먼저 1점 올리고 싶은 영역</b> ${esc(w.data.focus || lowKey(w.scores))}</p>` : ''}
   ${ik?.data.center ? `<p class="mt0"><b>나의 이키가이</b> ${esc(ik.data.center)}</p>` : ''}
   <p class="tiny muted">진단 결과는 나를 규정하지 않아요. 경험과 함께 계속 바뀌어요.</p></div></div></div>`;
}
const topKey = (s) => Object.entries(s).sort((a, b) => b[1] - a[1])[0][0];
const lowKey = (s) => Object.entries(s).sort((a, b) => a[1] - b[1])[0][0];

/* ---------- 개별 도구 ---------- */
function vTool(k) {
  const t = tool(k); if (!t) return '<p>진단을 찾을 수 없어요.</p>';
  const head = `<button class="link small" onclick="go('diagnose')">‹ 나다움 진단</button><div class="eyebrow mt16">${t.g} · ${t.time}</div><h1>${t.n}</h1><p class="lead">${t.d}</p>`;
  const foot = `<p class="tiny muted mt16">출처: ${esc(t.src)}</p>`;
  if (ui.diagResult === k) return head + resultHtml(k) + foot;
  if (t.type === 'likert') return head + `<div class="card">${t.scaleHint ? `<p class="small muted mt0">${t.scaleHint}</p>` : ''}${t.items.map((it, i) => `<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div style="margin-bottom:8px"><span class="muted small">${i + 1}.</span> ${esc(it)}</div><div class="lk ${t.scale.length > 5 ? 'num' : ''}" style="--n:${t.scale.length}">${t.scale.map((s, si) => `<span class="chip" role="button" title="${esc(s)}" aria-label="${esc(s)}" data-group="dq${i}" data-v="${si}" onclick="pickOne(this)">${t.scale.length > 5 ? (/^\d+$/.test(s) ? s : si + 1) : esc(s)}</span>`).join('')}</div>${t.scale.length > 5 ? `<div class="lk-ends"><span>${esc(t.scale[0])}</span><span>${esc(t.scale[t.scale.length - 1])}</span></div>` : ''}</div>`).join('')}
    <div class="row mt16"><button class="btn" onclick="submitLikert('${k}')">결과 보기</button><span class="tiny muted">모든 문항에 답해 주세요</span></div></div>` + foot;
  if (t.type === 'wheel') return head + `<div class="card">${t.areas.map((a, i) => `<div style="padding:8px 0"><div class="row between"><span>${a}</span><b id="wv${i}">5</b></div><input type="range" min="0" max="10" value="5" id="wr${i}" oninput="$('wv${i}').textContent=this.value"></div>`).join('')}
    <div class="row mt16"><button class="btn" onclick="submitWheel()">바퀴 그리기</button></div></div>` + foot;
  if (t.type === 'cards') return head + cardsHtml() + foot;
  if (t.type === 'ikigai') return head + `<div class="card"><p class="small muted mt0">떠오르는 대로 쉼표로 구분해 적어요. 같은 말이 여러 칸에 나와도 좋아요.</p>
    ${[['love', '좋아하는 것', '시간 가는 줄 모르고 하는 것'], ['good', '잘하는 것', '남들이 칭찬하거나 부탁하는 것'], ['need', '이웃·세상에 필요한 것', '내 주변에서 아쉬운 것, 누군가에게 필요한 것'], ['give', '나눌 수 있는 것', '대가 없이도 기꺼이 내어 줄 수 있는 시간, 지식, 마음']].map(([id, l, h]) => `<label class="f" for="ik_${id}">${l} <span class="tiny muted" style="font-weight:400">${h}</span></label><textarea id="ik_${id}" style="min-height:60px">${esc(latest('ikigai')?.data[id] || '')}</textarea>`).join('')}
    <label class="f" for="ik_center">네 원이 겹치는 곳에 있는 것은? (한 문장)</label><input type="text" id="ik_center" placeholder="예: 동네 아이들에게 숲 이야기를 들려주는 사람" value="${esc(latest('ikigai')?.data.center || '')}">
    <div class="row mt16"><button class="btn" onclick="submitIkigai()">지도 그리기</button></div></div>` + foot;
  if (t.type === 'write') return head + `<div class="card"><p class="mt0">10년 뒤, 모든 것이 바라던 대로 잘 풀린 어느 하루를 상상해 보세요. 그날 아침부터 밤까지, 어디서 누구와 무엇을 하고 있나요? 사실처럼, 구체적으로 써요.</p>
    <div class="chips">${['취향: 내 공간은 어떤 모습인가', '취미: 무엇에 몰입하고 있나', '교양: 무엇을 배우고 있나', '나눔: 누구와 무엇을 나누고 있나'].map((q) => `<span class="tag line">${q}</span>`).join(' ')}</div>
    <textarea id="bsText" style="min-height:260px;margin-top:12px" placeholder="2036년 어느 봄날 아침, 나는…"></textarea>
    <label class="f" for="bsKey">이 글에서 가장 마음에 드는 단어 세 개</label><input type="text" id="bsKey" placeholder="예: 숲, 아이들, 느린 아침">
    <div class="row mt16"><button class="btn" onclick="submitBestSelf()">저장하기</button><span class="tiny muted">15분 정도 멈추지 않고 써 보길 권해요</span></div></div>` + foot;
  return head;
}
function submitLikert(k) {
  const t = tool(k), ans = t.items.map((_, i) => picked('dq' + i)[0]);
  const miss = ans.findIndex((a) => a === undefined); if (miss >= 0) { toast(`${miss + 1}번 문항에 답해 주세요`); document.querySelector(`[data-group="dq${miss}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  const a = ans.map(Number), max = t.scale.length - 1, scores = {}, raw = {};
  if (t.total) { const sum = a.reduce((x, y) => x + y + 1, 0); raw.total = sum; scores.total = (sum - t.items.length) / (t.items.length * max); }
  else Object.entries(t.sub).forEach(([name, idxs]) => {
    const vals = idxs.map((ix) => { const i = Math.abs(ix), rev = Object.is(ix, -0) || ix < 0; const v = a[i]; return rev ? max - v : v; });
    const s = vals.reduce((x, y) => x + y, 0); raw[name] = s + (t.scale[0] === '0' ? 0 : vals.length); scores[name] = s / (vals.length * max);
  });
  saveDiag(k, scores, { raw, answers: a });
}
function submitWheel() { const t = tool('wheel'), scores = {}; t.areas.forEach((a, i) => scores[a] = +$('wr' + i).value / 10); saveDiag('wheel', scores, { focus: '' }); }
function submitIkigai() {
  const d = {}; ['love', 'good', 'need', 'give', 'center'].forEach((id) => d[id] = val('ik_' + id));
  if (!d.love && !d.good) return toast('좋아하는 것과 잘하는 것부터 적어 주세요');
  saveDiag('ikigai', {}, d);
}
function submitBestSelf() { const tx = val('bsText'); if (tx.length < 20) return toast('조금 더 써 볼까요?'); crisisCheck(tx); saveDiag('bestself', {}, { text: tx, keys: val('bsKey') }); }
function saveDiag(k, scores, data) { S.diag.push({ id: uid(), tool: k, at: new Date().toISOString(), scores, data }); save(); ui.diagResult = k; render(); }

function resultHtml(k) {
  const t = tool(k), h = diagHist(k), r = h[h.length - 1], prev = h.length > 1 ? h[h.length - 2] : null;
  const again = `<div class="row mt16"><button class="btn ghost" onclick="ui.diagResult=null;render()">다시 하기</button><button class="btn" onclick="ui.diagResult=null;go('diagnose')">다른 진단 보기</button></div>`;
  let body = '';
  if (t.type === 'likert' && !t.total) {
    const names = Object.keys(r.scores), vals = Object.values(r.scores);
    body = `<div class="grid g2"><div class="card">${radar(names, vals, prev ? names.map((n) => prev.scores[n]) : null)}${prev ? `<p class="tiny muted" style="text-align:center">점선: 지난 결과 (${prev.at.slice(0, 10)})</p>` : ''}</div>
    <div class="card">${names.map((n) => `<div class="mt8"><div class="row between small"><b>${n}</b><span class="muted">${level(r.scores[n])} · ${Math.round(r.scores[n] * 100)}${prev ? ` <span style="color:${r.scores[n] >= prev.scores[n] ? 'var(--green)' : 'var(--gold)'}">(${r.scores[n] >= prev.scores[n] ? '+' : ''}${Math.round((r.scores[n] - prev.scores[n]) * 100)})</span>` : ''}</span></div><div class="bar"><i style="width:${r.scores[n] * 100}%"></i></div>${interp(k, n, r.scores[n])}</div>`).join('')}</div></div>
    ${k === 'pillars' ? pillarSuggest(r.scores) : ''}`;
  } else if (t.total) {
    const sum = r.data.raw.total, band = k === 'swls' ? swlsBand(sum) : '';
    body = `<div class="card" style="text-align:center"><div class="small muted">총점</div><div style="font-size:48px;font-weight:700;color:var(--deep)">${sum}<span class="small muted"> / ${t.items.length * 7}</span></div>${band ? `<p class="quote mt0">${band}</p>` : '<p class="muted">점수가 높을수록 스스로 느끼는 번영감이 커요. 다른 사람과 비교하기보다 지난번의 나와 비교해 보세요.</p>'}
    ${prev ? `<p class="small muted">지난번 ${prev.data.raw.total}점 (${prev.at.slice(0, 10)})</p>` : ''}<div class="bar"><i style="width:${r.scores.total * 100}%"></i></div></div>
    ${k === 'swls' ? '<p class="tiny muted mt8">구간 해석은 Diener의 SWLS 안내 기준(5–35점)을 따랐어요.</p>' : ''}`;
  } else if (t.type === 'wheel') {
    const names = Object.keys(r.scores);
    body = `<div class="grid g2"><div class="card">${radar(names, Object.values(r.scores), prev ? names.map((n) => prev.scores[n]) : null, 320)}</div>
    <div class="card"><p class="mt0">바퀴가 둥글수록 덜컹거리지 않아요. 가장 낮은 영역은 <b>${lowKey(r.scores)}</b>, 가장 높은 영역은 <b>${topKey(r.scores)}</b>이에요.</p>
    <label class="f" for="wFocus">이번 달 먼저 1점 올리고 싶은 영역은?</label><select id="wFocus" onchange="setWheelFocus(this.value)"><option value="">선택</option>${names.map((n) => `<option ${r.data.focus === n ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <p class="small muted mt8">고른 영역에 맞는 활동을 ‘나의 시간’에서 하나 담아 보세요.</p><button class="btn sm soft" onclick="go('time')">나의 시간으로</button></div></div>`;
  } else if (t.type === 'cards') {
    body = `<div class="card gold"><h3 class="mt0">나의 다섯 가치</h3><div class="row">${r.data.top.map((x, i) => `<span class="chip on gold">${i + 1}. ${esc(x)}</span>`).join('')}</div>
    <p class="small mt16">매우 중요 ${r.data.very.length}개 · 중요 ${r.data.imp.length}개</p>
    <div class="row"><button class="btn sm" onclick="applyValues()">나의 방향의 가치로 반영</button></div></div>
    <div class="card mt16"><h3 class="mt0">한 걸음 더</h3><p class="small mt0">각 가치에 대해 스스로 물어봐요: “지난 일주일, 이 가치대로 산 순간은 언제였나?” “이 가치를 위해 이번 주에 할 수 있는 작은 일은?”</p></div>`;
  } else if (t.type === 'ikigai') {
    body = ikigaiSvg(r.data);
  } else if (t.type === 'write') {
    body = `<div class="card"><div class="manifesto">${esc(r.data.text)}</div>${r.data.keys ? `<p class="mt16"><b>마음에 드는 단어</b> ${r.data.keys.split(',').map((x) => `<span class="tag gold">${esc(x.trim())}</span>`).join(' ')}</p>` : ''}
    <p class="small muted">이 글에서 지금 당장 할 수 있는 가장 작은 일은 무엇일까요? 개인 선언문에 한 줄을 옮겨 적어도 좋아요.</p><button class="btn sm soft" onclick="go('direction')">선언문 고쳐 쓰기</button></div>`;
  }
  return body + again;
}
function interp(k, n, v) {
  if (k === 'bigfive' && v >= 0.45 && v <= 0.55) return '<div class="tiny muted" style="margin-top:3px">양쪽 성향을 고루 가지고 있어요.</div>';
  const hi = v > 0.55;
  const M = {
    pillars: { 취향: ['나만의 기준이 분명해요. 그 감각을 기록으로 남겨 보세요.', '좋았던 것 세 가지를 매주 적으면 취향이 선명해져요.'], 취미: ['몰입하는 즐거움이 있어요. 함께할 사람을 찾아도 좋아요.', '잘하지 않아도 되는 작은 놀이 하나를 시작해 보세요.'], 교양: ['세계에 대한 호기심이 살아 있어요. 탐구 노트로 이어 가요.', '이번 주 낯선 분야의 글 한 편을 읽어 보세요.'], 나눔: ['나눔이 일상에 있어요. 멘토로 나서 보는 건 어떨까요?', '배움을 청하는 것부터가 나눔의 시작이에요.'] },
    needs: { 자율: ['스스로 고른 시간이 많아요.', '이번 주 “해야 해서”가 아닌 일 하나를 골라 보세요.'], 유능: ['해내는 감각이 살아 있어요.', '30분 안에 끝낼 수 있는 작은 완성을 만들어 보세요.'], 관계: ['든든한 연결이 있어요.', '먼저 안부 한 통을 보내 보세요.'] },
    bigfive: { 외향성: ['사람들 속에서 에너지를 얻는 편이에요.', '혼자만의 시간에서 에너지를 얻는 편이에요.'], 친화성: ['타인의 마음을 잘 헤아려요.', '자기 판단을 분명히 지키는 편이에요.'], 성실성: ['계획하고 정돈하는 힘이 있어요.', '즉흥적이고 유연한 편이에요.'], '정서적 민감성': ['감정을 섬세하게 느끼는 편이에요. 쉼과 회고가 도움이 돼요.', '감정이 비교적 안정적인 편이에요.'], 개방성: ['새로운 생각과 상상을 즐겨요.', '익숙하고 구체적인 것을 편안해해요.'] },
    perma: { 긍정정서: ['즐거움이 자주 찾아와요.', '작은 즐거움을 일부러 일정에 넣어 보세요.'], 몰입: ['빠져드는 경험이 있어요.', '시간 가는 줄 몰랐던 일을 다시 찾아보세요.'], 관계: ['기댈 사람이 있어요.', '함께 걷거나 밥 먹을 사람 한 명에게 연락해 보세요.'], 의미: ['방향감이 있어요.', '나의 방향에서 질문 하나를 다시 꺼내 보세요.'], 성취: ['나아가는 감각이 있어요.', '아주 작은 목표 하나를 정하고 끝내 보세요.'] }
  };
  const m = M[k]?.[n]; return m ? `<div class="tiny muted" style="margin-top:3px">${hi ? m[0] : m[1]}</div>` : '';
}
function pillarSuggest(s) {
  const low = lowKey(s);
  const map = { 취향: ['전시·미술관 한 곳 천천히 보기', '10분 스케치, 잘 그리지 않아도 됨'], 취미: ['악기·노래 기초 한 가지 따라 하기', '처음 보는 요리 하나 만들어 보기'], 교양: ['뉴스 한 이슈를 다른 관점 3개로 읽기', '도서관에서 끌리는 책 한 권 고르기'], 나눔: ['이웃·지역 봉사 1회', '만든 음식을 누군가와 나누기'] };
  return `<div class="card sage mt16"><h3 class="mt0">${low}을(를) 위한 이번 주 제안</h3><div class="row">${map[low].map((t) => `<button class="btn sm ghost" onclick="addPlan(D.activities.findIndex(a=>a.t===${JSON.stringify(t).replace(/"/g, '&quot;')}))">+ ${t}</button>`).join('')}<button class="btn sm" onclick="ui.tg='profile';go('together')">나눔 프로필 만들기</button></div></div>`;
}
function swlsBand(s) { return s >= 31 ? '삶에 매우 만족하는 편이에요' : s >= 26 ? '삶에 만족하는 편이에요' : s >= 21 ? '대체로 만족하는 편이에요' : s === 20 ? '만족도 불만족도 아닌 중간이에요' : s >= 15 ? '약간 불만족스러운 편이에요' : s >= 10 ? '불만족스러운 편이에요' : '많이 불만족스러운 상태예요. 이야기 나눌 사람이나 전문가의 도움을 권해요'; }
function setWheelFocus(v) { const r = latest('wheel'); r.data.focus = v; save(); toast('이번 달의 영역으로 정했어요'); }
function applyValues() { const r = latest('values'); S.profile.values = [...r.data.top]; save(); toast('나의 방향에 반영했어요'); }

/* 가치 카드 */
function cardsHtml() {
  const st = ui.vc || (ui.vc = { i: 0, very: [], imp: [], low: [], stage: 'sort', top: [] });
  if (st.stage === 'sort' && st.i < VALUE_CARDS.length) {
    const [n, d] = VALUE_CARDS[st.i];
    return `<div class="card" style="text-align:center"><div class="small muted">${st.i + 1} / ${VALUE_CARDS.length}</div><div class="bar mt8"><i style="width:${st.i / VALUE_CARDS.length * 100}%"></i></div>
    <div style="padding:36px 10px"><div style="font-size:32px;font-weight:700;color:var(--deep)">${n}</div><p class="muted">${d}</p></div>
    <div class="row" style="justify-content:center"><button class="btn ghost" onclick="sortCard('low')">덜 중요</button><button class="btn soft" onclick="sortCard('imp')">중요</button><button class="btn" onclick="sortCard('very')">매우 중요</button></div>
    ${st.i > 0 ? '<button class="link small mt16" onclick="undoCard()">이전 카드로</button>' : ''}</div>`;
  }
  st.stage = 'pick';
  const pool = st.very.length >= 5 ? st.very : [...st.very, ...st.imp];
  return `<div class="card"><h3 class="mt0">가장 소중한 다섯 가지를 순서대로 골라요</h3><p class="small muted mt0">‘매우 중요’로 고른 ${st.very.length}개${st.very.length < 5 ? '와 ‘중요’' : ''} 중에서 골라요. 누른 순서가 순위가 돼요.</p>
  <div class="chips">${pool.map((n) => { const i = st.top.indexOf(n); return `<span class="chip gold ${i >= 0 ? 'on' : ''}" onclick="pickTop(${JSON.stringify(n).replace(/"/g, '&quot;')})">${i >= 0 ? i + 1 + '. ' : ''}${esc(n)}</span>`; }).join('')}</div>
  <div class="row mt16"><button class="btn" ${st.top.length ? '' : 'disabled'} onclick="finishCards()">결과 저장 (${st.top.length}/5)</button><button class="link small" onclick="ui.vc=null;render()">처음부터</button></div></div>`;
}
function sortCard(p) { const st = ui.vc; st[p].push(VALUE_CARDS[st.i][0]); st.i++; render(); }
function undoCard() { const st = ui.vc; st.i--; const n = VALUE_CARDS[st.i][0]; ['very', 'imp', 'low'].forEach((p) => st[p] = st[p].filter((x) => x !== n)); render(); }
function pickTop(n) { const st = ui.vc, i = st.top.indexOf(n); if (i >= 0) st.top.splice(i, 1); else if (st.top.length < 5) st.top.push(n); else toast('다섯 개까지 고를 수 있어요'); render(); }
function finishCards() { const st = ui.vc; saveDiag('values', {}, { top: st.top, very: st.very, imp: st.imp }); ui.vc = null; }

/* 이키가이 */
function ikigaiSvg(d) {
  const sp = (s) => (s || '').split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 4);
  const circ = [['좋아하는 것', 'love', 150, 130, '#285947'], ['잘하는 것', 'good', 250, 130, '#a07845'], ['나눌 수 있는 것', 'give', 150, 230, '#6f8fa8'], ['이웃에게 필요한 것', 'need', 250, 230, '#8fb4a0']];
  const words = [...new Set([...sp(d.love), ...sp(d.good), ...sp(d.need), ...sp(d.give)])];
  const multi = words.filter((w) => ['love', 'good', 'need', 'give'].filter((k) => sp(d[k]).includes(w)).length > 1);
  return `<div class="grid g2"><div class="card"><svg viewBox="0 0 400 360" style="width:100%">${circ.map(([l, , x, y, c]) => `<circle cx="${x}" cy="${y}" r="100" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width="1.5"/>`).join('')}
  ${circ.map(([l, k, x, y, c]) => { const ox = x < 200 ? x - 50 : x + 50, oy = y < 180 ? y - 55 : y + 50; return `<text x="${ox}" y="${oy}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${c}">${esc(l)}</text>${sp(d[k]).slice(0, 3).map((w, i) => `<text x="${ox}" y="${oy + 17 + i * 15}" text-anchor="middle" font-size="11.5" fill="#20332e">${esc(w.length > 9 ? w.slice(0, 9) + '…' : w)}</text>`).join('')}`; }).join('')}
  <circle cx="200" cy="180" r="30" fill="#173f38"/><text x="200" y="185" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">나</text></svg></div>
  <div class="card"><h3 class="mt0">겹치는 곳</h3>${d.center ? `<p class="quote mt0">${esc(d.center)}</p>` : '<p class="muted mt0">네 원이 겹치는 문장을 아직 적지 않았어요.</p>'}
  ${multi.length ? `<p class="small">여러 원에 함께 나온 말: ${multi.map((w) => `<span class="tag gold">${esc(w)}</span>`).join(' ')}</p>` : ''}
  <p class="small muted">‘나눌 수 있는 것’은 <button class="link" onclick="ui.tg='profile';go('together')">나눔 프로필</button>의 멘토·튜터 항목으로 옮길 수 있어요.</p></div></div>`;
}

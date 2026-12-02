{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* ---------- data ---------- */
/* chapters the minutes were re-assembled into: [name, section id] */
const CH = {1: ['돈이 들어오는 길', 'money'], 2: ['시작 전에 정할 것', 'start'], 3: ['글 하나 쓰는 순서', 'write'], 4: ['체험단과 협찬', 'review'], 5: ['제휴 링크', 'link'], 6: ['생활 속 글감', 'life'], 7: ['위험한 조언', 'risk']};
/* [start minute, length, topic, nature per minute (n content, e case, q Q&A, p promo, o hosting), chapter per minute (x = not used)]
   Nature inside mixed stretches and the minute-to-chapter mapping are our estimates. */
const R = [[0,5,'인사, 강의 범위 예고','ooonn','x'],[5,6,'강사 경력과 수강생 후기','p','x'],[11,2,'왜 블로그인가','n','1'],[13,7,'알고리즘, 사설 지수, AI 요약','n','2'],[20,5,'AI 자동 발행 금지, AI 쓰임새','n','3'],[25,2,'지금 방식과 바꿀 방식','n','32'],[27,7,'수강생 사례, 체험단에서 대행으로','eeeeppp','4444xxx'],[34,2,'전자책 판매','p','x'],[36,5,'수익의 종류, 검색형과 추천형','n','11333'],[41,7,'같은 소재 다른 제목','n','3333377'],[48,4,'상품 3종 판매','p','x'],[52,6,'체험단 지원법, 사진, 신청 멘트','n','4'],[58,7,'제휴 링크','n','5'],[65,8,'살 사람이 치는 검색어','n','3'],[73,3,'수강생 정보상품, 클립 수익','epp','x'],[76,9,'결혼 준비 블로그','n','6'],[85,5,'웨딩 포인트와 협찬','n','6'],[90,5,'협찬 사례, 해외 호텔 제안','eeenn','66644'],[95,6,'블로그 진단: 패션','eeeepp','2222xx'],[101,5,'블로그 진단: 생활 리뷰','e','2'],[106,9,'육아 블로그, 판매글','n','666666333'],[115,2,'제휴 수수료 협상','np','5x'],[117,4,'휴대폰 사진 재활용','n','6'],[121,2,'여행 제휴 수강생','ep','5x'],[123,3,'AI 사진을 쓸 때와 피할 때','n','3'],[126,1,'상품 조건','p','x'],[127,2,'사진이 없을 때','n','67'],[129,5,'블로그 진단: 패션·미용','e','2'],[134,7,'AI로 시간 줄이기','n','3'],[141,7,'수강생 인터뷰: 웨딩플래너','eeepppp','x'],[148,2,'무료자료, 후기 낭독','p','x'],[150,8,'왜 돈 주고 배우나, 먹튀, 겸직','nnnnnppp','44777xxx'],[158,5,'방송 캡처와 저작권','n','7'],[163,9,'가격과 후기, 마감 안내','p','x'],[172,5,'수강생 인터뷰: 직장인','e','3'],[177,2,'블로그 끝났나','n','1'],[179,2,'쓰던 블로그인가 새 블로그인가','q','2'],[181,6,'구매 문의 응답','p','x'],[187,6,'공무원 겸직, 방치 블로그, GPT 붙여넣기','q','722333'],[193,6,'여행 제휴처, 검색형과 추천형','q','553322'],[199,3,'방문자는 있는데 수익이 없다면','q','5'],[202,3,'할인 기한, 소득의 종류','ppq','xx1'],[205,4,'저품질, AI 도구, 세금','q','223x'],[209,5,'컨설팅 방식과 특가','p','x'],[214,7,'얼굴 없이 협업, 겸업, 결혼 글','q','447766x'],[221,6,'맛집 체험단, 쿠팡, 의료 글','q','445777'],[227,7,'카테고리 추천, 애드포스트','qqqqppp','x12xxxx'],[234,5,'육아기 전환, 원고료와 제휴','q','66611'],[239,4,'인스타와 블로그, 마무리','qqoo','11xx']];
const M = []; R.forEach(([a, n, t, k, c]) => { for (let i = 0; i < n; i++) M.push({m: a + i, t, k: k.length > 1 ? k[i] : k, c: c.length > 1 ? c[i] : c}); });
const hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
const NAME = {n: '내용', e: '사례', q: '질문과 답', p: '홍보', o: '진행'};
const COLS = 20, ROWS = 13;

/* the 21 risky items: [group, what she advised, her words (<q> = verbatim), time, why it is a problem (ours), [source name, url]] */
const K = ['직장과 세금', '저작권과 의료', '사실과 다른 글', '계정과 AI', '돈이 걸린 추천', '아이'];
const X = [
[0, '공무원이면 남편이나 엄마와 공동 운영으로 하고 그 사람 명의로 받아라', '허가가 원칙이라면서도 <q>겸직 허가 내는 게 말도 안 되는 거 알고 계시잖아요</q>라고 했다. 직장에는 <q>철저히 비밀에 붙이셔야 돼요</q>.', '2:36 · 3:07', '허가 없는 영리업무는 징계 사유입니다. 소득은 명의가 아니라 실제로 번 사람 기준이고요. 겸직허가는 소속 기관장에게 신청하는 제도이고 실제로 나옵니다.', ['인사혁신처', 'https://www.mpm.go.kr/mpm/info/infoService/BizService06']],
[0, '회사에 겸업을 들키지 않는 법', '방법을 묻자 <q>두 번이나 알려드렸어요</q>라고만 했다. 녹취에 있는 건 위의 공무원용 방법뿐이다. 본인은 회사에 다니며 얼굴을 가리고 협찬을 받았다고 한다.', '3:35 · 3:40', '취업규칙에 겸업 금지나 신고 조항이 있으면 징계받을 수 있습니다.'],
[0, '육아휴직 중 수익은 적립해 뒀다가 나중에 한꺼번에 받아라', '제휴 사이트와 이야기해 휴직 중에는 소득이 생기지 않게 하는 방식이라고 한다.', '2:37', '주 15시간 이상 일하거나 월 150만 원 이상 벌면 취업으로 봅니다. 기준을 넘으면 급여 신청서에 신고해야 하고, 받는 때만 미루면 부정수급이 될 수 있습니다. 고용센터에 먼저 확인하세요.', ['뉴시스', 'https://mobile.newsis.com/view/NISX20220819_0001983776']],
[0, '협찬은 수익이 아니다', '물품을 받는 것이라 <q>수익은 아니죠</q>, 생활비를 아끼는 개념으로 보라고 한다.', '3:23', '대가로 받은 물건도 시가로 쳐서 과세 소득에 들어갑니다.', ['세무회계 환희', 'https://taxdelight.co.kr/blog/14552/']],
[1, '방송 캡처는 당사자가 문제 삼아야 문제가 된다', '허락이 원칙이라면서 <q>친고죄예요</q>라고 했다. 당근마켓 거래하면서 세금 내느냐고 되물었다.', '2:41', '영리 목적이거나 상습이면 고소 없이도 처벌할 수 있고, 민사 배상은 별개입니다. 강사도 합의금을 요구받은 사례를 들었습니다.', ['저작권법 제140조', 'https://korea.legal/wiki/%ec%a0%80%ec%9e%91%ea%b6%8c%eb%b2%95-%ec%a0%9c140%ec%a1%b0/']],
[1, '연예인이 입은 옷에 제휴 링크를 달아라', '사진을 쓰는 우회법은 책에 있다고 한다.', '1:03', '방송 화면과 연예인 사진은 저작권, 초상권 문제가 됩니다.'],
[1, '병원 후기는 원래 불법이지만 다들 쓴다', '<q>보통은 그냥 신고 당하고 글 내려가고 끝나요</q>. 대기 시간 후기처럼 치료가 아닌 내용은 괜찮다고 한다.', '3:45', '시술비를 무료나 할인으로 받고 쓴 후기는 협찬이라고 밝혀도 위법한 광고로 본다는 변호사 설명이 있습니다. 대기 후기도 협찬이면 광고입니다.', ['메디칼타임즈', 'https://medicaltimes.com/Mobile/News/NewsView.html?ID=1163087']],
[1, '의료인은 자기 병원 글을 써도 된다. 변호사, 병원 블로그도 대신 운영한다', '수강생이 변호사 남편의 블로그와 병원 블로그를 맡아 돈을 번 사례로 소개했다.', '0:29 · 3:46', '의료 광고와 변호사 광고에는 따로 규정이 있습니다.'],
[2, '없는 이야기로 제목을 지어 47만 명이 봤다', '통화 100통을 해야 살 수 있다는 제목이었고, 스스로 <q>죄송합니다. 거짓말했습니다</q>라고 했다.', '0:43', '실제 기업에 대한 허위입니다. 출처 없는 “의사들이 경고하는 90%”, 재난이나 연예인 재산을 쓴 제목, 없는 품귀 묘사도 같은 문제입니다.'],
[2, '안 가 본 숙소도 시크릿 링크로 반값이라는 식으로 쓰면 된다', '화면에 나온 예시 문구다. 써 봤다고 꾸미라는 말은 아니라고 했다.', '2:00', '할인율과 기한이 사실이 아니면 속이는 광고가 됩니다.'],
[2, '내 아기침대 사진으로 비슷한 다른 제품을 팔 수 있다', '말로는 하지 않았고 화면에만 적혀 있었다.', '1:59', '읽는 사람은 사진 속 제품을 파는 줄 압니다.'],
[2, '사진이 없으면 상세페이지 이미지를 고치거나 사람을 합성한다', '이미지를 <q>변형할 수도</q> 있고 사람이 지나가게 <q>합성할 수도</q> 있다고 했다. 여섯 해 전에 다녀온 숙소가 예였다.', '2:05', '남의 사진을 고쳐 쓰면 저작권 문제가 되고, 합성 사진은 후기를 꾸민 것이 됩니다.'],
[2, 'AI 그림을 실제 여행 기록 사진처럼 만드는 프롬프트', '무료 자료의 미리보기 화면에 나왔다.', '2:50', '다녀오지 않은 곳을 다녀온 것처럼 보이게 합니다.'],
[2, '“유일하게 평점이 만점인 여행사”라고 쓴다. 배너를 눌러 줄 사람을 밖에서 데려온다', '앞의 것은 화면에 나온 여행 글 문구다. 뒤의 것은 <q>내 배너만 눌러줄 수 있다면</q> 밖에서 사람을 몰아와도 된다는 말이다.', '0:58 · 3:17', '근거 없는 최상급은 과장 광고가 될 수 있습니다. 광고를 눌러 달라고 부탁하면 부정 클릭으로 볼 수 있으니 애드포스트 정책을 확인하세요.'],
[3, '한 번 쓰고 버릴 블로그라면 자동화해도 된다', '<q>아이디 10개 만들어서 굴릴 거면은 그렇게 하시고요</q>.', '0:20', '강의 화면에 네이버 모든 서비스가 영구 제한된 안내가 나왔습니다.'],
[3, '한 시간 반에 열 개, 하루 열다섯 개도 쓴다', 'AI를 학습시키면 된다고 한다. 엉성한 글은 안 팔린다는 말도 했다.', '2:15 · 3:58', '겪지 않은 글을 쏟아내면 저품질이 될 수 있습니다.'],
[3, '처방약 이야기를 GPT에 풀고 글로 바꾼다', '아기 연고를 예로 들어 화면에 GPT 답변을 보여 줬다.', '2:17', '틀린 약 정보가 그대로 나갈 수 있습니다.'],
[4, '“비트코인 거래소 추천” 글에 추천인 링크를 넣는다', '은행, 카드, 태아보험 글도 예로 나왔다.', '1:07 · 1:46 · 3:19', '읽는 사람이 돈을 잃을 수 있고 금융 광고 규정이 걸립니다. 추천 보상도 광고 표시 대상입니다.'],
[4, '견적글에 힌트만 주고 댓글을 달게 한다', '댓글에 답하거나 카페에 글만 써도 포인트가 나온다고 한다.', '1:23 · 1:25', '포인트를 받으면 광고 표시 대상입니다.'],
[4, '직업을 밝히지 않고 무료 스냅을 찍었다', '웨딩플래너 수강생의 말이다. 영어유치원 족보를 책으로 팔아 한 달 900만 원을 번 사례도 나왔다.', '1:13 · 2:25', '이해관계를 숨긴 후기가 됩니다. 족보는 강사도 지금은 정부가 막았다고 했습니다.'],
[5, '아기 얼굴이 싫으면 엉덩이 사진이라도 올린다', '<q>엉덩이 사진이라도 찍어서 올리세요</q>. AI 일러스트보다 낫다고 한다.', '2:04', '아동의 신체 사진은 악용될 수 있습니다. 손, 발, 뒷모습으로 충분합니다.']];

/* what was said vs what the slide showed: [said, shown, time] */
const V = [
['웨딩 서포터즈', '방문자 수가 하루 500명을 넘긴 블로거에게는 건당 5만 원을 줍니다', '월별 선발제, 포스팅당 5만 점(포인트). 이 공지는 마감', '1:26'],
['협찬 28건을 받은 수강생', '월 300 정도 받았다', '월 50만 원에서 많게는 300만 원가량 생활비 절감', '1:30'],
['LG전자', '엘지전자와 마이리얼트립이라는 여행사 사이트랑 협업을 성공했어요', 'LG전자는 “긍정 협의중”', '1:56'],
['마이리얼트립 우대', '수익 커미션 더 많이 드리는 거 지금 논의하고 있거든요', '세 번 모두 “확정”', '3:37'],
['드라마 추천 글', '그 글 하나로만 8만 명씩 들어오고', '2020년 3월에 쓴 글의 누적 조회 86,277', '2:40'],
['특가 기한', '원래 오늘까지로 하려고 했는데', '가격표에 처음부터 “12월 6일까지”', '3:23'],
['다이렉트결혼준비', '다이렉트 홍보면 제 장을 지지겠습니다', '본인 웨딩홀 글 아래 “유료광고 포함”', '1:26']];

/* ---------- opening manuscript sheet ---------- */
const sheet = $('#sheet'), say = $('#say'), segB = $$('#seg button');
const cells = M.map((d, i) => { const b = el('i', 'c ' + d.k + ('po'.includes(d.k) ? ' cut' : '') + (d.c === 'x' ? ' gone' : '')); b.dataset.i = i; sheet.append(b); return b; });
for (let i = M.length; i < COLS * ROWS; i++) { const b = el('i', 'c blank gone'); sheet.append(b); cells.push(b); }
const hours = [0, 1, 2, 3, 4].map(h => { const s = el('span', 'hr', h + ':00'); s.setAttribute('aria-hidden', 'true'); sheet.append(s); return s; });
const groups = Object.keys(CH).map(c => { const n = M.filter(d => d.c === c).length, a = el('a', 'grp', `<b>${CH[c][0]}</b><small>${n}분</small>`); a.href = '#' + CH[c][1]; sheet.append(a); return {c, a, n}; });
const used = M.filter(d => d.c !== 'x').length, cut = M.filter(d => 'po'.includes(d.k)).length;
const talks = [`원본입니다. 분홍 칸이 홍보예요. 칸을 짚으면 그때 무슨 이야기였는지 나옵니다.`, `홍보와 진행 ${cut}분에 줄을 그었습니다. 남은 ${M.length - cut}분도 순서가 뒤섞여 있어요.`, `그중 ${used}분을 일곱 묶음으로 다시 이었습니다. 묶음 이름을 누르면 그 장으로 갑니다.`];
let stage = -1, tip = -1;
const lay = () => {
  const W = sheet.clientWidth; if (!W) return;
  const g = 38, s = Math.floor((W - g - 1) / COLS), gy = Math.round(s * .38), rh = s + gy; /* g: gutter for the hour labels */
  sheet.style.setProperty('--s', s + 'px');
  let H;
  if (stage < 2) {
    cells.forEach((b, i) => { b.style.transform = `translate(${g + (i % COLS) * s}px,${Math.floor(i / COLS) * rh}px)`; });
    hours.forEach((h, i) => { h.style.transform = `translate(0,${i * 3 * rh + s / 2 - 10}px)`; });
    H = ROWS * rh - gy;
  } else {
    let y = 0; const at = {};
    groups.forEach(q => {
      const rows = Math.ceil(q.n / COLS);
      q.a.style.cssText = `transform:translate(0,${y}px);width:${COLS * s}px;height:40px`; at[q.c] = y + 40; y += 40 + rows * rh + 4;
    });
    const k = {};
    cells.forEach((b, i) => { const d = M[i]; if (!d || d.c === 'x') return; const n = k[d.c] = (k[d.c] ?? -1) + 1; b.style.transform = `translate(${1 + (n % COLS) * s}px,${at[d.c] + Math.floor(n / COLS) * rh}px)`; }); /* regrouped rows start at the left edge */
    H = y - 4;
  }
  sheet.style.height = H + 'px';
};
const setStage = n => {
  if (n === stage) return; stage = n; sheet.dataset.s = n; say.textContent = talks[n];
  segB.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  cells.forEach((b, i) => { b.style.transitionDelay = calm ? '0s' : (n === 1 ? i * 5 : (i % COLS) * 14 + Math.floor(i / COLS) * 22) + 'ms'; });
  lay();
};
let auto = [];
const stopAuto = () => { auto.forEach(clearTimeout); auto = []; };
segB.forEach((b, i) => b.addEventListener('click', () => { stopAuto(); setStage(i); }));
const peek = e => {
  const b = e.target.closest ? e.target.closest('.c') : null, i = b && b.dataset.i != null ? +b.dataset.i : -1;
  if (i === tip) return; if (tip >= 0) cells[tip].classList.remove('on'); tip = i;
  if (i >= 0) { cells[i].classList.add('on'); const d = M[i]; say.textContent = `${hm(d.m)} ${d.t} (${NAME[d.k]})`; } else say.textContent = talks[stage];
};
sheet.addEventListener('pointerover', peek); sheet.addEventListener('pointerdown', peek);
sheet.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') peek({target: document.body}); }); /* a tap keeps its answer on screen */
setStage(0);
new ResizeObserver(lay).observe(sheet);
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); auto = [setTimeout(() => setStage(1), 1500), setTimeout(() => { const r = sheet.getBoundingClientRect(); if (r.bottom > innerHeight * .4 && r.top < innerHeight) setStage(2); }, 4600)] /* regrouping changes the height: skip it if the reader has already scrolled on */; } }), {threshold: .55});
  io.observe(sheet);
}

/* ---------- where each chapter came from (thumbnail of the same sheet) ---------- */
$$('.src').forEach(f => {
  const c = f.dataset.c, on = M.filter(d => d.c === c); let runs = 0, last = -9; on.forEach(d => { if (d.m - last > 1) runs++; last = d.m; });
  f.innerHTML = `<svg viewBox="0 0 100 77" aria-hidden="true">${Array.from({length: COLS * ROWS}, (_, i) => { const d = M[i], hit = d && d.c === c; return `<rect x="${(i % COLS) * 5 + .5}" y="${Math.floor(i / COLS) * 6 + .5}" width="4" height="4" class="${hit ? 'hit' : d ? '' : 'nil'}"/>`; }).join('')}</svg><figcaption>이 장의 재료는 강의 <b>${runs}군데</b>에 흩어져 있던 <b>${on.length}분</b>입니다.</figcaption>`;
});

/* ---------- manuscript-paper lettering: one character per cell ---------- */
$$('.gw').forEach(p => { const t = p.textContent; p.textContent = ''; [...t].forEach((ch, i) => { const s = el('span', ch === ' ' ? 'sp' : '', ch === ' ' ? '' : ch); s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); p.append(s); }); if (p.classList.contains('big')) { p.setAttribute('role', 'heading'); p.setAttribute('aria-level', '2'); } else p.setAttribute('role', 'img'); });

/* ---------- small helpers ---------- */
const choose = (box, names, fn, first = 0) => {
  box.innerHTML = names.map((n, i) => `<button type="button" aria-pressed="${i === first}">${n}</button>`).join('');
  const bs = [...box.children]; bs.forEach((b, i) => b.addEventListener('click', () => { bs.forEach(o => o.setAttribute('aria-pressed', o === b)); fn(names[i], i); }));
};

/* keyword quiz */
const KW = [['가습기 영어', '조회수 욕심에 섞지 말라고 한 말입니다. 가습기를 살 사람이 치는 말이 아닙니다.'], ['가습기 살균제', '이것도 조회수 욕심에 섞지 말라고 한 말입니다.'], ['가습기 공기청정기', '둘을 같이 둬도 되는지 궁금하거나 공기청정 기능이 있는 가습기를 찾는 사람입니다. 천연 가습기와는 맞지 않습니다.'], ['천연 가습기 추천', '이 말입니다. 내 물건과 맞고, 살 생각이 있는 사람이 칩니다.']];
choose($('#kw'), KW.map(k => k[0]), (n, i) => { const o = $('#kw-out'); o.textContent = KW[i][1]; o.dataset.ok = i === 3 ? '1' : '0'; }, -1);

/* commission calculator */
const RT = [['G마켓 0.6%', .6], ['강사 말 3%', 3], ['지그재그 4.2%', 4.2], ['트립닷컴 최대 5%', 5], ['아고다 최대 5.6%', 5.6], ['카카오 9%', 9]];
let rate = 3; const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const calc = () => { const p = +$('#c-p').value, n = +$('#c-n').value; $('#c-po').textContent = p + '만 원'; $('#c-no').textContent = n + '건'; $('#c-out').textContent = won(p * 10000 * n * rate / 100); $('#c-say').textContent = `${p}만 원 × ${n}건 × ${rate}%`; ['c-p', 'c-n'].forEach(id => { const r = $('#' + id); r.style.setProperty('--f', (r.value - r.min) / (r.max - r.min)); }); };
choose($('#c-r'), RT.map(r => r[0]), (n, i) => { rate = RT[i][1]; calc(); }, 1);
['c-p', 'c-n'].forEach(i => $('#' + i).addEventListener('input', calc)); calc();

/* 54 applied, 3 picked */
{ const win = [11, 28, 47]; $('#lot').innerHTML = Array.from({length: 54}, (_, i) => `<i class="${win.includes(i) ? 'win' : ''}">${win.includes(i) ? '<svg viewBox="0 0 48 48"><use href="#m-ring"/></svg>' : ''}</i>`).join('') + '<figcaption>신청 54, 모집 3. 화면에 보인 공고 한 건의 숫자입니다.</figcaption>'; }

/* ---------- the 21 ---------- */
$('#rl').innerHTML = K.map((k, g) => `<h3 id="rg${g}">${k} <small>${X.filter(x => x[0] === g).length}</small></h3>` + X.map((x, i) => x[0] !== g ? '' : `<article class="ri" id="r${i + 1}"><div class="her"><span class="no" aria-hidden="true">${i + 1}<svg viewBox="0 0 48 48"><use href="#m-ring"/></svg></span><h4><span class="sr">위험 ${i + 1}. </span>${x[1]}</h4><p>${x[2]}</p><p class="t">${x[3]}</p></div><div class="why us"><p>${x[4]}</p>${x[5] ? `<a href="${x[5][1]}">${x[5][0]}</a>` : ''}</div></article>`).join('')).join('');
$('#rj').innerHTML = K.map((k, g) => `<a href="#rg${g}">${k}</a>`).join('');

/* said vs shown */
$('#vs').innerHTML = V.map(v => `<li><div class="a"><small>${v[0]} · 들은 말 <span class="t">${v[3]}</span></small><q>${v[1]}</q></div><svg viewBox="0 0 40 20" aria-hidden="true"><use href="#m-arrow"/></svg><div class="b"><small>화면</small><p>${v[2]}</p></div></li>`).join('');

/* ---------- checklist ---------- */
const D = [['시작 전', ['쓰던 블로그로 할지 새로 만들지 정한다', '메인 주제 하나와 곁들이를 정한다', '소개란에 잘 쓰는 분야와 메일을 넣는다', '회사나 기관의 겸업 규정을 확인한다']], ['첫 2주', ['글 6개를 쓴다', '제목에서 나를 빼고 검색어를 넣어 본다', '사진첩에서 글감 세 개를 고른다', '집 근처 체험단에 근거 한 줄을 적어 신청한다']], ['첫 달', ['제휴 사이트 한두 곳에 가입한다', '애드포스트를 신청한다', '추천형 글을 한 편 섞어 본다', '글 쓰는 시간을 단계별로 잰다']], ['늘', ['대가를 받은 글은 첫머리에 표시한다', '발행은 손으로 한다', '겪은 것만 겪었다고 쓴다']]];
let done = {}; try { done = JSON.parse(localStorage.getItem('fable-todo') || '{}') || {}; } catch (e) {}
let nTodo = 0;
$('#list').innerHTML = D.map(d => `<fieldset><legend>${d[0]}</legend>` + d[1].map(t => { const k = 'td' + nTodo++; return `<label for="${k}"><input type="checkbox" id="${k}"${done[k] ? ' checked' : ''}><i aria-hidden="true"><svg viewBox="0 0 48 48"><use href="#m-ring"/></svg></i><span>${t}</span></label>`; }).join('') + '</fieldset>').join('');
$('#count').innerHTML = Array.from({length: nTodo}, () => '<i><svg viewBox="0 0 48 48"><use href="#m-ring"/></svg></i>').join('');
const tally = () => { const n = $$('#list input:checked').length; $$('#count i').forEach((c, i) => c.classList.toggle('on', i < n)); $('#cnt').textContent = n === nTodo ? `열다섯 가지를 다 했어요.` : n ? `${nTodo}가지 중 ${n}가지를 했어요.` : `${nTodo}가지 중 아직 시작 전이에요.`; };
$('#list').addEventListener('change', e => { done[e.target.id] = e.target.checked; try { localStorage.setItem('fable-todo', JSON.stringify(done)); } catch (er) {} tally(); }); tally();

/* ---------- timetable ---------- */
$('#tt tbody').innerHTML = R.map(r => `<tr><td class="t">${hm(r[0])}</td><td>${r[2]}</td><td>${[...new Set(r[3])].map(k => NAME[k]).join(' + ')}</td></tr>`).join('');

$$('a[href^="http"]').forEach(a => { a.rel = 'noopener noreferrer'; });
/* our own remarks are told apart by colour and handwriting; say so in words for screen readers */
$$('.note p:first-child, .why p:first-child').forEach(p => p.prepend(el('span', 'sr', '우리 메모: ')));

/* ---------- reveal on scroll: strokes and bars only, text is always there ---------- */
const seen = e => e.classList.add('in');
if (calm || !('IntersectionObserver' in window)) $$('.part,.bars,.lot,.fix li,h1').forEach(seen);
else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen(e.target); io.unobserve(e.target); } }), {threshold: .35}); $$('.part,.bars,.lot,.fix li,h1').forEach(e => io.observe(e)); }

/* ---------- navigation ---------- */
const nav = $('#nav'), navb = $('#navb'), toc = $('#toc'), links = [...toc.querySelectorAll('a')], secs = links.map(a => $(a.getAttribute('href')));
const shut = () => { nav.classList.remove('open'); navb.setAttribute('aria-expanded', 'false'); };
navb.addEventListener('click', () => { const o = nav.classList.toggle('open'); navb.setAttribute('aria-expanded', o); });
toc.addEventListener('click', e => { if (e.target.closest('a')) shut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); navb.focus(); } });
document.addEventListener('click', e => { if (!nav.contains(e.target)) shut(); });
let cur = -2, tick = false;
const onScroll = () => {
  tick = false; let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; });
  if (k !== cur) { cur = k; links.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); $('#now').textContent = k < 0 ? '목차' : links[k].textContent; }
  $('#prog').style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`;
};
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive: true});
addEventListener('resize', onScroll); onScroll();
document.documentElement.classList.add('js');

/* ---------- cache ----------
   GitHub Pages lets browsers keep this page for 10 minutes, and a tab left open keeps it for days.
   build.py stamps VER with a hash of the page and writes the same hash to version.txt. If they differ, load the new page as ?v=<hash>. */
const VER = '__VER__';
if (location.hostname.endsWith('.github.io')) {
  try {
    if (/[?&]v=/.test(location.search)) history.replaceState(history.state, '', location.pathname + location.hash);
    const y = sessionStorage.getItem('fresh-y'); sessionStorage.removeItem('fresh-y');
    if (y) requestAnimationFrame(() => scrollTo({top: +y, behavior: 'instant'}));
  } catch (e) {}
  let busy = false;
  const check = async () => {
    if (busy) return; busy = true;
    try {
      const res = await fetch('version.txt?t=' + Date.now(), {cache: 'no-store'}), v = (await res.text()).trim();
      if (!res.ok || !/^[0-9a-f]{16}$/.test(v) || v === VER) return;
      const once = v + Math.floor(Date.now() / 120000); /* at most one try every two minutes */
      if (sessionStorage.getItem('fresh') === once) return;
      sessionStorage.setItem('fresh', once); sessionStorage.setItem('fresh-y', String(Math.round(scrollY)));
      await fetch(location.pathname, {cache: 'reload'}); /* also replace the copy kept under the plain address */
      location.replace(location.pathname + '?v=' + v + location.hash);
    } catch (e) {} finally { busy = false; }
  };
  check();
  addEventListener('pageshow', e => { if (e.persisted) check(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
}

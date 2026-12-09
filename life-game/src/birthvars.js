/* ===== 출생 변수 확장 · 지역색 · 80대 이후 · 행동 버튼의 오래가는 효과 ===== */

// ---------- 1) 지역: 권역별 성격 ----------
// house: 집값 배율 · job: 취업 보정 · edu: 학력 목표 보정 · calm: 행복·멘탈 보정(여유) · dialect: 사투리
const REGION_TYPE = {
  서울:{t:'수도권', house:1.6, job:.05, edu:3, calm:-2, dialect:null},
  경기:{t:'수도권', house:1.15, job:.04, edu:1, calm:-1, dialect:null},
  인천:{t:'수도권', house:1.0, job:.03, edu:0, calm:-1, dialect:null},
  부산:{t:'광역시', house:.9, job:0, edu:0, calm:1, dialect:'경상도'},
  대구:{t:'광역시', house:.85, job:-.01, edu:1, calm:0, dialect:'경상도'},
  광주:{t:'광역시', house:.7, job:-.02, edu:0, calm:1, dialect:'전라도'},
  대전:{t:'광역시', house:.75, job:0, edu:1, calm:1, dialect:'충청도'},
  울산:{t:'광역시', house:.8, job:.02, edu:0, calm:0, dialect:'경상도'},
  충북:{t:'지방', house:.6, job:-.03, edu:-1, calm:2, dialect:'충청도'},
  전북:{t:'지방', house:.55, job:-.04, edu:-1, calm:2, dialect:'전라도'},
  경남:{t:'지방', house:.65, job:-.02, edu:-1, calm:1, dialect:'경상도'},
  강원:{t:'지방', house:.55, job:-.04, edu:-1, calm:3, dialect:'강원도'},
  경북:{t:'지방', house:.5, job:-.04, edu:-1, calm:2, dialect:'경상도'},
  전남:{t:'지방', house:.45, job:-.05, edu:-2, calm:3, dialect:'전라도'},
  제주:{t:'지방', house:.8, job:-.04, edu:-1, calm:4, dialect:'제주'},
};
function regInfo(S){ return REGION_TYPE[S.region.name.split(' ')[0]] || {t:'지방',house:.7,job:0,edu:0,calm:0}; }

// ---------- 2) 태어날 때 정해지는 것들 ----------
const ZODIAC = ['원숭이','닭','개','돼지','쥐','소','호랑이','토끼','용','뱀','말','양'];
const PARENT_JOBS = [
  {k:'회사원', w:S=>3, fx:{}, d:'평범한 월급쟁이 집'},
  {k:'자영업', w:S=>2, fx:{인:3}, d:'가게를 하는 집'},
  {k:'공무원', w:S=>1+(S.wealth>=5?.5:0), fx:{멘:3}, d:'안정적인 공무원 집'},
  {k:'교사', w:S=>.8+(S.wealth>=5?.4:0), fx:{학:4}, d:'교사 부모'},
  {k:'농어업', w:S=>S.region.name.match(/군|전남|경북|강원|제주|충북|전북/)?2.5:.3, fx:{체:4}, d:'농사·어업을 짓는 집'},
  {k:'의료인', w:S=>S.wealth>=8?1:.15, fx:{학:5}, d:'의사·약사 부모'},
  {k:'공장 노동자', w:S=>S.wealth<=5?1.5:.4, fx:{체:2}, d:'공장에서 일하는 부모'},
  {k:'운전기사', w:S=>S.wealth<=4?1:.2, fx:{}, d:'택시·버스를 모는 부모'},
  {k:'예술가', w:S=>.3, fx:{행:3}, d:'예술 하는 부모'},
];
const _ngBV = newGame;
newGame = function(name, mode){
  const r=_ngBV(name, mode);
  const B={};
  B.zodiac = ZODIAC[S.birthYear%12];
  B.month = ri(1,12);
  B.fast = S.birthYear<2003 && B.month<=2;                            // 빠른년생
  B.parentJob = wpick(PARENT_JOBS, x=>x.w(S)).k;
  B.order = S.siblings===0? '외동' : pick(S.siblings===1? ['첫째','막내'] : ['첫째','둘째','막내']);
  B.twin = R()<.015;
  B.multi = R()<.04;                                                   // 다문화 가정
  B.grand = R()<.15;                                                   // 조부모와 함께
  B.lefty = R()<.08;
  B.pet = R()<.25;
  B.mover = R()<.12;                                                   // 이사가 잦은 집
  B.abroad = S.wealth>=7 && R()<.04;                                   // 해외에서 몇 년
  B.allergy = R()<.1;
  B.religion = wpick([['무교',5],['기독교',2],['불교',1.5],['천주교',1]], x=>x[1])[0];
  S.birth = B;
  // 능력치 시작값 보정
  const pj = PARENT_JOBS.find(x=>x.k===B.parentJob); add(S, pj.fx);
  if(B.order==='외동') add(S,{학:2, 인:-3}); if(B.order==='막내') add(S,{매:3, 인:2}); if(B.order==='첫째') add(S,{멘:-2});
  if(B.twin) add(S,{인:5}); if(B.grand) add(S,{인:2, 행:2}); if(B.pet) add(S,{행:3}); if(B.allergy) add(S,{체:-5});
  if(B.multi || B.abroad){ S.h.eng=(S.h.eng||0)+15; }
  if(B.parentJob==='의료인') S.f.add('의대도전');
  if(B.parentJob==='농어업') S.f.add('시골집');
  return r;
};
function birthSummary(S){ const B=S.birth; if(!B) return '';
  const L=[`${B.zodiac}띠 · ${B.month}월생${B.fast?' (빠른년생)':''}`, `${B.order}`, `부모님: ${B.parentJob}`];
  if(B.twin) L.push('쌍둥이'); if(B.multi) L.push('다문화 가정'); if(B.grand) L.push('조부모와 함께'); if(B.pet) L.push('강아지 키우는 집');
  if(B.lefty) L.push('왼손잡이'); if(B.mover) L.push('이사가 잦은 집'); if(B.abroad) L.push('어릴 때 해외 거주'); if(B.allergy) L.push('아토피 체질');
  if(B.religion!=='무교') L.push(`${B.religion} 집안`);
  const ri2=regInfo(S); L.push(`${ri2.t}${ri2.dialect?' · '+ri2.dialect+' 사투리':''}`);
  return L.join(' · '); }
// 출생 카드에 붙인다
const _birthB = MS.birth.build;
MS.birth.build = function(S,d){ const r=_birthB(S,d); r.text += '\n\n' + birthSummary(S); return r; };

// 지역 효과: 취업 · 학력 · 여유
const _shBV = snowHunt;
snowHunt = function(S){ return _shBV(S) + regInfo(S).job; };
const _stBV = statTargets;
statTargets = function(S,A){ const T=_stBV(S,A); const g=regInfo(S);
  if(T.학!=null && S.age<=19) T.학=clamp(T.학+g.edu,5,98);
  if(T.행!=null) T.행=clamp(T.행+g.calm*.6,5,98); if(T.멘!=null) T.멘=clamp(T.멘+g.calm*.4,5,98);
  if(S.memories) T.행=clamp(T.행+Math.min(6,S.memories*.8),5,98);        // 여행의 추억
  if(S.healthUntil && S.age<S.healthUntil) T.체=clamp(T.체+5,5,98);       // 건강 관리 효과
  if(S.filial) T.행=clamp(T.행+Math.min(3,S.filial*.5),5,98);             // 효도한 마음
  return T; };

// ---------- 3) 출생 변수·지역 사건 ----------
const B_=S=>S.birth||{};
const BIRTH_EV = [
 {id:'b_fast', a:[19,22], if:S=>B_(S).fast, w:3, t:'빠른년생이라 대학 동기는 언니(형)라 부르고, 고등학교 친구는 동갑이다. 족보가 꼬였다.', c:[
  {l:'다 친구 하자고 한다', run:S=>{ add(S,{인:4}); return '술자리 서열 정리가 한 시간 걸렸다.'; }},
  {l:'나이대로 깍듯이', run:S=>{ add(S,{인:1, 멘:-1}); return '“너 원래 우리랑 동갑 아니야?” 소리를 자주 들었다.'; }}]},
 {id:'b_twin', a:[8,40], if:S=>B_(S).twin, w:3, t:'쌍둥이 형제가 내 시험에 대신 들어가자고 장난처럼 말한다.', c:[
  {l:'한 번 해본다', run:S=>{ if(R()<.5){ add(S,{행:5, risk:4}); return '아무도 몰랐다. 지금도 둘만의 비밀이다.'; } add(S,{멘:-6, hon:-1}); return '선생님이 3초 만에 알아봤다. 둘 다 반성문.'; }},
  {l:'말도 안 된다', run:S=>{ add(S,{인:2}); return '대신 둘이 같이 밤새 공부했다.'; }}]},
 {id:'b_multi', a:[9,16], if:S=>B_(S).multi, w:3, t:'반 친구가 우리 엄마(아빠) 말투를 흉내 냈다.', c:[
  {l:'엄마(아빠) 나라 말로 받아친다', run:S=>{ add(S,{매:4, 인:3}); return '반 애들이 “우와, 2개 국어?” 하며 몰려들었다.'; }},
  {l:'선생님께 말한다', run:S=>{ add(S,{멘:-2}); return '사과는 받았지만 한동안 마음이 쓰렸다.'; }}]},
 {id:'b_grand', a:[10,30], if:S=>B_(S).grand, w:2, t:'함께 살던 할머니(할아버지)가 요즘 자꾸 같은 이야기를 반복하신다.', c:[
  {l:'처음 듣는 것처럼 들어드린다', run:S=>{ add(S,{par:5, 행:2}); return '전쟁 때 피난 이야기. 다섯 번째 들어도 끝은 늘 같았다. “그래도 살았지.”'; }},
  {l:'방으로 들어간다', run:S=>{ add(S,{멘:-1}); return '나중에 그 목소리가 많이 그리웠다.'; }}]},
 {id:'b_pet', a:[12,25], if:S=>B_(S).pet, w:2, t:'어릴 때부터 같이 자란 강아지가 숨을 고르게 쉬지 못한다. 열다섯 살이다.', c:[
  {l:'마지막까지 곁에 있는다', run:S=>{ add(S,{멘:-4, 행:-3, 인:1}); hl(S,`${S.age}세, 첫 반려견을 떠나보냈다`); return '내 무릎 위에서 잠들었다. 그날 처음으로 아빠가 우는 걸 봤다.'; }}]},
 {id:'b_lefty', a:[7,12], if:S=>B_(S).lefty, w:2, t:'급식 시간, 오른손잡이 짝꿍이랑 팔꿈치가 자꾸 부딪힌다.', c:[
  {l:'자리를 바꿔 달라고 한다', run:S=>{ add(S,{인:1}); return '창가 끝자리가 내 고정석이 됐다.'; }},
  {l:'오른손 연습을 한다', run:S=>{ add(S,{멘:-1, 학:1}); return '숟가락은 오른손, 연필은 왼손. 이상한 양손잡이가 됐다.'; }}]},
 {id:'b_mover', a:[8,15], if:S=>B_(S).mover, w:3, t:'아빠 발령으로 또 전학이다. 이번이 세 번째.', c:[
  {l:'먼저 말을 건다', run:S=>{ add(S,{인:5, 멘:-2}); return '첫날부터 짝꿍을 만들었다. 전학의 달인이 됐다.'; }},
  {l:'조용히 지낸다', run:S=>{ add(S,{학:2, 인:-3}); return '쉬는 시간마다 책을 읽었다.'; }}]},
 {id:'b_abroad', a:[13,18], if:S=>B_(S).abroad, w:3, t:'해외에서 몇 년 살다 돌아왔다. 영어 시간에 선생님 발음을 고쳐주고 싶다.', c:[
  {l:'참는다', run:S=>{ add(S,{인:2}); return '수행평가 때 원어민 발음으로 만점을 받았다.'; }},
  {l:'손을 들고 말한다', run:S=>{ add(S,{인:-4, 매:2}); return '교실이 싸해졌다. “잘난 척”이라는 별명이 붙었다.'; }}]},
 {id:'b_parentjob', a:[10,17], if:S=>['자영업','농어업'].includes(B_(S).parentJob), w:3, t:S=>B_(S).parentJob==='자영업'?'주말마다 부모님 가게를 도와야 한다. 친구들은 놀러 간다는데.':'농번기다. 학교 끝나면 논(배)에 나와 일손을 거들라고 한다.', c:[
  {l:'돕는다', run:S=>{ add(S,{체:3, par:6, 돈:30}); return '손님(마을 어른)들이 “효자(효녀) 났네” 했다. 용돈이 생겼다.'; }},
  {l:'친구들이랑 논다', run:S=>{ add(S,{행:4, par:-4}); return '저녁에 집에 오니 부모님 어깨가 축 처져 있었다.'; }}]},
 {id:'b_parentmed', a:[15,18], if:S=>B_(S).parentJob==='의료인', w:3, t:'“우리 집안에 의사 한 명은 더 있어야지.” 저녁 식탁의 압박이 시작됐다.', c:[
  {l:'의대를 목표로 한다', run:S=>{ add(S,{학:4, 멘:-5}); S.f.add('의대도전'); return '방 벽에 의대 커트라인을 붙였다.'; }},
  {l:'내 길을 가겠다고 한다', run:S=>{ add(S,{par:-6, 행:4}); return '아빠가 한참 말이 없었다. 엄마가 몰래 응원해줬다.'; }}]},
 {id:'b_religion', a:[15,60], if:S=>B_(S).religion!=='무교', w:1.5, t:S=>`${B_(S).religion} 모임에서 봉사를 함께하자고 한다.`, c:[
  {l:'함께한다', run:S=>{ add(S,{인:5, 멘:3, hon:2}); return '주말마다 무료 급식소에서 밥을 펐다.'; }},
  {l:'요즘은 바쁘다', run:S=>{ return '어머니가 서운해하셨다.'; }}]},
 {id:'b_allergy', a:[5,25], if:S=>B_(S).allergy, w:2, t:'환절기마다 아토피가 올라온다. 밤새 긁다가 잠을 못 잤다.', c:[
  {l:'큰 병원에서 치료한다', run:S=>{ add(S,{돈:-50, 체:4}); return '연고를 바꾸니 좋아졌다. 반팔을 입을 수 있게 됐다.'; }},
  {l:'참는다', run:S=>{ add(S,{멘:-3}); return '여름에도 긴소매를 입었다.'; }}]},
 // 지역
 {id:'rg_seoul', a:[20,45], if:S=>regInfo(S).t==='수도권', w:2, t:'출근길 지옥철. 사람들 사이에 끼여 발이 땅에 닿지 않는다.', c:[
  {l:'한 시간 일찍 나온다', run:S=>{ add(S,{체:-2, 멘:2}); return '텅 빈 첫차가 이렇게 평화로운 줄 몰랐다.'; }},
  {l:'회사 근처로 이사', run:S=>{ add(S,{돈:-300, 행:4}); return '월세는 올랐지만 아침 30분이 생겼다.'; }}]},
 {id:'rg_up', a:[18,30], if:S=>regInfo(S).t!=='수도권', w:2, t:'서울로 올라가야 할까? 친구들은 다 떠났다.', c:[
  {l:'올라간다', run:S=>{ add(S,{돈:-500, 멘:-3, 인:2}); S.f.add('상경'); return '고시원 창문 없는 방. 그래도 기회는 많았다.'; }},
  {l:'고향에 남는다', run:S=>{ add(S,{행:4, 인:2}); S.f.add('고향지킴이'); return '부모님 근처에서 동네 친구들과 늙어가기로 했다.'; }}]},
 {id:'rg_busan', a:[10,60], if:S=>S.region.name.startsWith('부산'), w:2, t:'사직 야구장. 9회말 역전 찬스, 3만 명이 봉다리를 머리에 썼다.', c:[
  {l:'목이 터져라 응원', run:S=>{ add(S,{행:6, 인:2}); return '역전승! 모르는 아저씨랑 얼싸안았다.'; }},
  {l:'TV로 본다', run:S=>{ add(S,{행:2}); return '치킨을 먹으며 소리만 질렀다.'; }}]},
 {id:'rg_daegu', a:[8,70], if:S=>S.region.name.startsWith('대구'), w:2, t:'대프리카의 여름. 낮 기온 39도, 아스팔트에서 신발 밑창이 녹는다.', c:[
  {l:'에어컨 아래 칩거', run:S=>{ add(S,{돈:-20, 행:1}); return '전기요금 고지서가 무서웠다.'; }},
  {l:'계곡으로 피서', run:S=>{ add(S,{체:2, 행:4}); return '팔공산 계곡물에 발을 담갔다.'; }}]},
 {id:'rg_jeju', a:[15,19], if:S=>S.region.name.startsWith('제주'), w:3, t:'고3. 육지 대학에 가면 비행기를 타야 집에 올 수 있다.', c:[
  {l:'육지로 간다', run:S=>{ add(S,{인:-2, 멘:-2, 학:2}); return '명절마다 결항을 걱정하며 공항에 간다.'; }},
  {l:'섬에 남는다', run:S=>{ add(S,{행:4}); return '감귤밭 사이로 자전거를 탄다.'; }}]},
 {id:'rg_gangwon', a:[7,18], if:S=>S.region.name.startsWith('강원'), w:2, t:'폭설로 버스가 끊겼다. 학교에서 휴교 문자가 왔다.', c:[
  {l:'눈사람 만들러 나간다', run:S=>{ add(S,{행:5, 체:2}); return '동네 애들이 다 나와 있었다. 손가락이 얼 때까지 놀았다.'; }}]},
 {id:'rg_countryside', a:[7,15], if:S=>regInfo(S).t==='지방' && /군|시/.test(S.region.name), w:1.5, t:'학교 가는 버스가 하루 세 대뿐이다. 첫차를 놓쳤다.', c:[
  {l:'자전거로 40분', run:S=>{ add(S,{체:4}); return '종아리가 단단해졌다.'; }},
  {l:'지각한다', run:S=>{ add(S,{멘:-2}); return '선생님이 “또 버스냐” 하며 웃었다.'; }}]},
 {id:'rg_dialect', a:[20,35], if:S=>regInfo(S).dialect && S.f.has('상경'), w:2, t:S=>`서울 회사 면접. 긴장하니 ${regInfo(S).dialect} 사투리가 튀어나왔다.`, c:[
  {l:'자연스럽게 쓴다', run:S=>{ if(R()<.6){ add(S,{매:3, 인:3}); return '면접관이 웃었다. “어디 출신이세요? 저도요!”'; } add(S,{멘:-3}); return '분위기가 묘하게 식었다.'; }},
  {l:'표준어로 고친다', run:S=>{ add(S,{멘:-1}); return '고향에 전화할 때만 원래 말투가 나온다.'; }}]},
];
// ---------- 4) 80대 이후 ----------
const OLD_EV = [
 {id:'o_88', a:[88,88], w:6, t:'미수(88세) 잔치. 자식들이 식당을 잡았다.', c:[
  {l:'노래 한 곡 부른다', run:S=>{ add(S,{행:10, kid:5}); return '손주들이 휴대폰으로 찍었다. 음정은 틀렸지만 박수가 제일 컸다.'; }},
  {l:'조용히 웃기만 한다', run:S=>{ add(S,{행:6}); return '촛불을 끄며 무슨 소원을 빌었는지는 비밀이다.'; }}]},
 {id:'o_great', a:[80,98], if:S=>S.kids>0, w:3, t:'증손주가 태어났다는 연락이 왔다. 사진 속 아기가 나를 닮았다고 한다.', c:[
  {l:'직접 보러 간다', run:S=>{ add(S,{체:-3, 행:12}); S.titles.add('증손주를 본'); return '아기를 안았다. 손이 떨렸지만 놓치지 않았다.'; }},
  {l:'영상통화로 본다', run:S=>{ add(S,{행:8}); return '화면 속 아기가 하품을 했다. 하루 종일 그 장면만 생각났다.'; }}]},
 {id:'o_care', a:[80,98], w:3, t:'혼자 지내기가 버겁다. 요양원에 들어갈지 가족과 이야기한다.', c:[
  {l:'요양원에 들어간다', run:S=>{ add(S,{인:3, 체:3, 행:-3}); return '방에 가족사진을 걸었다. 옆방 어르신과 바둑 친구가 됐다.'; }},
  {l:'집에서 버틴다', run:S=>{ add(S,{행:3, 체:-4}); return '익숙한 냄새, 익숙한 창문. 여기가 좋다.'; }}]},
 {id:'o_album', a:[80,99], w:2, t:'장롱 위에서 오래된 사진첩을 꺼냈다.', c:[
  {l:'한 장 한 장 이름을 적는다', run:S=>{ add(S,{멘:5, kid:3}); return `${S.birthYear}년생, 첫 돌 사진부터. 뒷면에 이름과 날짜를 적었다.`; }}]},
 {id:'o_home', a:[80,95], w:2, t:'태어난 동네에 한 번 가보고 싶다.', c:[
  {l:'자식에게 부탁해 다녀온다', run:S=>{ add(S,{행:8, kid:3}); return `${S.region.name}. 골목은 그대로인데 가게는 다 바뀌었다. 다니던 학교는 아직 있었다.`; }},
  {l:'지도 앱으로만 본다', run:S=>{ add(S,{행:3}); return '손가락으로 옛길을 따라가 봤다.'; }}]},
 {id:'o_100', a:[100,100], w:8, t:'만 100세. 정부에서 장수 지팡이 ‘청려장’이 도착했다.', c:[
  {l:'짚고 동네 한 바퀴', run:S=>{ add(S,{행:10, hon:5}); return '동네 사람들이 박수를 쳤다. 구청 소식지에 실렸다.'; }}]},
 {id:'o_letter', a:[82,99], w:2, t:'자식(조카)에게 마지막 편지를 미리 써둘까?', c:[
  {l:'쓴다', run:S=>{ add(S,{멘:6}); S.f.add('마지막편지'); return '“너희 덕분에 좋은 인생이었다.” 봉투에 날짜는 적지 않았다.'; }},
  {l:'아직 이르다', run:S=>{ return '내일도 아침이 올 것 같았다.'; }}]},
 {id:'o_tech', a:[80,98], w:1.5, t:'손주가 AI 스피커를 사 왔다. “할머니(할아버지), 이제 말로 다 하세요.”', c:[
  {l:'트로트를 틀어달라고 한다', run:S=>{ add(S,{행:5}); return '하루 종일 노래를 틀었다. 가끔 날씨도 물어본다.'; }},
  {l:'기계는 싫다', run:S=>{ add(S,{행:-1}); return '스피커는 서랍 속으로 들어갔다.'; }}]},
];
[...BIRTH_EV, ...OLD_EV].forEach(e=>{ e.rep=true; EVENTS.push(e); EVMAP[e.id]=e; MAJOR.add(e.id); const f=e.if; e.if=S=>(!f||f(S)) && !(S.evLast && S.evLast[e.id]!=null); });

// ---------- 5) 행동 버튼: 오래가는 효과 ----------
(function(){
  const T=ACTM.trip; const tr=T.run; T.d='150만 원으로 훌쩍 떠난다 · 추억이 쌓일수록 평생 행복↑';
  T.run=S=>{ S.money+=50; S.memories=(S.memories||0)+1; return tr(S); };
  const H=ACTM.health; const hr=H.run; H.d='종합검진 + 운동 · 5년 동안 체력↑, 큰 병 위험↓';
  H.run=S=>{ S.healthUntil=S.age+5; if(R()<.35 && S.f.has('지병')) S.f.delete('지병'); return hr(S); };
  const P=ACTM.parents; const pr=P.run; P.d='부모님과 밥 한 끼 · 효도할수록 마음이 편해진다';
  P.run=S=>{ S.filial=(S.filial||0)+1; return pr(S); };
})();
// 건강 관리 중에는 병으로 죽을 확률이 줄어든다 (사고는 그대로)
const _ytBV = yearTick;
yearTick = function(S,ms){
  const care = S.healthUntil && S.age<S.healthUntil;
  const was=S.dead; _ytBV(S,ms);
  if(care && S.dead && !was && !/사고|전쟁|조난|낙뢰|납치|순직|감금/.test(S.cause||'') && R()<.3){ S.dead=false; S.cause=null; S.queue=S.queue.filter(q=>q.kind!=='death'); }
};

// 노년·출생·재미 사건도 인생마다 절반만 일어난다 (늦게 추가된 사건들은 앞의 '이번 인생 OFF' 규칙을 못 받았다)
const _ngBV2 = newGame;
newGame = function(name, mode){ const r=_ngBV2(name,mode); S.evOff2={}; [...LATE, ...OLD_EV].forEach(e=>{ if(R()<.5) S.evOff2[e.id]=1; }); return r; };
[...LATE, ...OLD_EV].forEach(e=>{ const f=e.if; e.if=S=>!(S.evOff2&&S.evOff2[e.id]) && f(S); });

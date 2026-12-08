/* ===== 재미 개선 1회차 =====
   1) 조용한 구간 자동 빨리 감기 (paceMult)
   2) 멈춤은 중요한 순간에 먼저 (중요도 예산)
   3) 50~90대 전용 사건
   4) 엔딩 16종
   5) 인생을 바꾼 선택 기록
   6) 내가 먼저 하는 행동 (ACTIONS)
   7) 자잘한 정리: 10살 꿈 질문 중복, 아이에게 어른 반전, 직업 사건 반복 */

// ---------- 7) 정리 ----------
(function(){ const e=EVENTS.find(x=>x.id==='dream'); if(e) e.manual=true; })();
const KID_TWIST_BAD=/회사|주차|차에|보이스피싱|SNS|복권|중고/;
const _rcPol0 = resolveCard;
resolveCard = function(S,d,i){
  if(S && S.age<18 && typeof TWISTS!=='undefined'){ const keep=TWISTS.slice(); TWISTS.length=0; keep.filter(x=>!KID_TWIST_BAD.test(x.t)).forEach(x=>TWISTS.push(x)); const r=_rcPol0(S,d,i); TWISTS.length=0; keep.forEach(x=>TWISTS.push(x)); return r; }
  return _rcPol0(S,d,i);
};
// 직업 사건은 한 인생에서 같은 것 최대 2번
const JOB_EV_TWICE=new Set(['cr_algo','cr_burn','dl_rain','sb_rent','tc_parent','md_er','sl_target']);
JOB_EVENTS.forEach(e=>{ const f=e.if; e.if=S=>f(S) && !(S.evCnt && (S.evCnt[e.id]||0)>=(JOB_EV_TWICE.has(e.id)?2:1)); });

// ---------- 1) 빨리 감기 ----------
function paceMult(S){
  if(!S) return 1;
  const q=S.quietM||0, a=S.age;
  let m = a>=70? 2 : a>=55? 1.5 : 1;
  if(q>=30) m*=2; else if(q>=18) m*=1.6; else if(q>=10) m*=1.25;
  return Math.min(m, 3.5);
}
const _mtPol = monthTick;
monthTick = function(S){ _mtPol(S); S.quietM=(S.quietM||0)+1; };

// ---------- 2) 중요도 예산 ----------
const HIGH_EV = new Set(['marry','meet_someone','breakup','divorce','buy_house','career_change','parents_care','job_exit','dropout_alt','quit_travel','coin_allin','drunk_drive','speeding_call','headhunt','chicken','wedding','pay_uiri','pay_jeonu','pay_runaway','kid_wedding','will']);
function evImportance(d){ if(d.kind!=='ev') return d.kind==='news'? 1 : 2; const id=d.id||'';
  if(HIGH_EV.has(id) || /^(r_|cel_|f_|late_)/.test(id) || (typeof JOB_EV_IDS!=='undefined' && JOB_EV_IDS.has(id)) || /kid|baby|birth|marri|love/.test(id)) return 2;
  return 1; }
const _isdPol = isDecision;
isDecision = function(d,card){
  if(d.kind==='ev' || d.kind==='news'){
    const base=_isdPolBase(d,card); if(!base) return false;
    if(d._budget!=null) return d._budget;
    S.decTok = S.decTok==null? 1 : S.decTok;
    const imp=evImportance(d);
    const ok = imp>=2 ? S.decTok>=-.5 : S.decTok>=1.6;   // 중요한 건 조금 빌려서라도 멈추고, 사소한 건 여유 있을 때만
    if(ok) S.decTok-=1;
    d._budget=ok; if(ok) S.quietM=0; return ok;
  }
  const r=_isdPol(d,card); if(r) S.quietM=0; return r;
};
function _isdPolBase(d,card){ // 예산을 빼고 원래 규칙만
  if(d.kind==='ev') return MAJOR.has(d.id) && card.choices.some(c=>c.ok);
  if(d.kind==='news') return !!NEWS[d.idx].decide && card.choices.some(c=>c.ok);
  return false;
}

// ---------- 3) 50~90대 사건 ----------
const LATE = [
 {id:'late_love', a:[60,85], if:S=>!S.f.has('기혼')||S.f.has('사별')||S.f.has('이혼'), w:2, t:'복지관 노래교실에서 매주 옆자리에 앉는 사람이 있다. 오늘은 커피를 두 잔 사 왔다.', c:[
  {l:'같이 산책하자고 한다', run:S=>{ if(R()<.55){ add(S,{행:12, 멘:6}); S.titles.add('황혼의 로맨스'); hl(S,`${S.age}세, 황혼에 새 인연을 만났다`); return '공원 벤치에서 손을 잡았다. 자식들이 단톡방에서 난리가 났다.'; } add(S,{행:2}); return '좋은 친구로 남기로 했다. 그래도 매주 화요일이 기다려진다.'; }},
  {l:'이 나이에 무슨…', run:S=>{ add(S,{멘:-2}); return '커피만 고맙게 받았다.'; }}]},
 {id:'late_grandkid', a:[58,85], if:S=>S.kids>0, w:2, t:'맞벌이 자식이 손주를 맡아줄 수 있냐고 묻는다. 주 5일.', c:[
  {l:'맡는다', run:S=>{ add(S,{체:-6, 행:8, kid:8}); S.f.add('손주'); return '손주가 처음 한 말이 “할미(할비)”였다. 허리는 아프지만 웃는 날이 늘었다.'; }},
  {l:'주말에만 본다', run:S=>{ add(S,{kid:-3, 체:2}); return '“섭섭하다”는 말은 안 했지만 표정이 그랬다.'; }}]},
 {id:'late_bucket', a:[60,82], if:S=>S.money>1500, w:2, t:'버킷리스트를 꺼냈다. 하나만 고르라면?', c:[
  {l:'산티아고 순례길 800km', run:S=>{ add(S,{돈:-800}); if(R()<.8){ add(S,{체:4, 멘:10, 행:10}); S.titles.add('순례길 완주'); hl(S,`${S.age}세, 산티아고 순례길 완주`); return '40일을 걸었다. 마지막 날 성당 앞에서 펑펑 울었다.'; } add(S,{체:-6, 행:3}); return '무릎이 버티지 못했다. 그래도 절반은 걸었다.'; }},
  {l:'오로라 보러 북유럽', run:S=>{ add(S,{돈:-1200, 행:12}); return '하늘이 초록색으로 춤췄다. 사진보다 눈에 더 오래 남았다.'; }},
  {l:'아직은 아니다', run:S=>{ return '버킷리스트를 다시 서랍에 넣었다.'; }}]},
 {id:'late_startup', a:[58,70], if:S=>S.retired||!S.job, w:1.5, t:'은퇴했는데 하루가 너무 길다. 동네에 작은 가게 자리가 났다.', c:[
  {l:'카페를 차린다', run:S=>{ add(S,{돈:-4000}); if(R()<.4){ S.job={name:'자영업', sal:ri(2400,4500), hon:2, kind:'자영', co:'동네 카페'}; S.retired=false; add(S,{행:8}); hl(S,`${S.age}세, 은퇴 후 카페를 열었다`); return '단골 할머니들의 아지트가 됐다.'; } add(S,{멘:-10}); return '1년 만에 문을 닫았다. 퇴직금의 절반이 사라졌다.'; }},
  {l:'자격증을 딴다', run:S=>{ add(S,{학:4, 행:4}); return '숲 해설가 자격증. 주말마다 아이들에게 나무 이름을 알려준다.'; }},
  {l:'푹 쉰다', run:S=>{ add(S,{체:3}); return '낮잠이 이렇게 달콤한 줄 몰랐다.'; }}]},
 {id:'late_health', a:[60,90], w:2, t:'검진에서 “조직 검사를 해보자”는 말을 들었다. 결과는 일주일 뒤.', c:[
  {l:'가족에게 말한다', run:S=>{ if(R()<.75){ add(S,{행:6, kid:5}); return '양성이었다. 자식이 퇴근길에 꽃을 사 왔다.'; } S.f.add('지병'); add(S,{멘:-6, kid:6}); return '초기 암이었다. 가족이 돌아가며 병원에 왔다.'; }},
  {l:'혼자 감당한다', run:S=>{ if(R()<.75){ add(S,{멘:-4}); return '양성. 일주일 동안 혼자 잠을 설쳤다.'; } S.f.add('지병'); add(S,{멘:-12}); return '초기 암. 수술 날까지 아무에게도 말하지 않았다.'; }}]},
 {id:'late_inherit_fight', a:[55,80], if:S=>S.siblings>0 && S.f.has('부모별세'), w:1.5, t:'부모님 집을 두고 형제들 사이에 말이 많다.', c:[
  {l:'내 몫을 포기한다', run:S=>{ add(S,{돈:-500, 인:5, 행:4}); return '“네가 제일 착하다.” 그 말이면 됐다. 명절에 다시 모였다.'; }},
  {l:'법대로 하자고 한다', run:S=>{ add(S,{돈:1500, 인:-8, 행:-6}); S.titles.add('상속 분쟁'); return '돈은 받았다. 형제 단톡방이 조용해졌다.'; }}]},
 {id:'late_smart', a:[65,90], w:1.5, t:S=>S.kids>0?'손주가 스마트폰으로 영상 만드는 법을 알려준다고 한다.':'복지관 스마트폰 교실에서 영상 만드는 법을 알려준다고 한다.', c:[
  {l:'배워서 유튜브를 해본다', run:S=>{ if(R()<.12){ add(S,{돈:1200, 행:12, 인:8}); S.titles.add('실버 유튜버'); hl(S,`${S.age}세, 실버 유튜버로 떴다`); return '“할머니(할아버지)의 김치 담그기” 영상이 100만 뷰를 넘었다.'; } add(S,{행:5}); return '구독자 37명. 다 아는 사람이지만 행복하다.'; }},
  {l:'사진 보내는 법만', run:S=>{ add(S,{행:2}); return '가족 단톡방에 꽃 사진을 하루 세 장씩 올린다.'; }}]},
 {id:'late_friend_go', a:[65,92], w:1.5, t:'50년 지기 친구의 부고 문자가 왔다.', c:[
  {l:'장례식장에서 밤을 샌다', run:S=>{ add(S,{체:-3, 멘:-4, 인:3}); return '영정 사진 속 친구가 스무 살 때처럼 웃고 있었다.'; }},
  {l:'조의금만 보낸다', run:S=>{ add(S,{멘:-6}); return '가지 못한 게 오래 마음에 걸렸다.'; }}]},
 {id:'late_move', a:[65,85], if:S=>!!S.house, w:1.2, t:'집을 줄여 실버타운에 들어갈까?', c:[
  {l:'들어간다', run:S=>{ const g=Math.round(S.house.val*.3); add(S,{돈:g, 인:6, 체:3}); S.house.val-=g; return '매일 수영하고, 저녁엔 탁구를 친다. 친구가 생겼다.'; }},
  {l:'정든 집에 남는다', run:S=>{ add(S,{행:3, 인:-2}); return '현관 옆 감나무는 올해도 열매를 맺었다.'; }}]},
 {id:'late_memoir', a:[70,95], w:1.2, t:'자서전을 써보라는 권유를 받았다.', c:[
  {l:'쓴다', run:S=>{ add(S,{멘:8, 행:6}); S.titles.add('자서전 작가'); return `첫 문장은 이렇게 시작했다. “${S.birthYear}년, ${S.region.name}에서…”`; }},
  {l:'말로만 남긴다', run:S=>{ add(S,{kid:3}); return '손주에게 옛날이야기를 해줬다. 녹음 버튼이 눌려 있었다.'; }}]},
 {id:'late_scam', a:[68,92], w:1.2, t:'“어르신, 건강식품 체험관에서 오늘만 선물을 드립니다.”', c:[
  {l:'가본다', run:S=>{ if(R()<.6){ add(S,{돈:-ri(200,900), 멘:-4}); return '선물은 휴지 한 묶음, 영수증은 600만 원짜리 온열 매트.'; } add(S,{행:2}); return '공짜 계란만 받고 나왔다.'; }},
  {l:'자식에게 먼저 물어본다', run:S=>{ add(S,{kid:2}); return '“엄마(아빠), 그거 사기야!” 전화가 왔다.'; }}]},
 {id:'late_reunion', a:[60,85], w:1.5, t:'초등학교 졸업 50주년 동창회. 첫사랑도 온다고 한다.', c:[
  {l:'간다', run:S=>{ add(S,{행:8, 인:6}); return '서로 늙은 얼굴을 보고 한참 웃었다. 첫사랑은 손주 자랑만 했다.'; }},
  {l:'사진으로만 본다', run:S=>{ add(S,{행:1}); return '단톡방 사진 속 얼굴들이 낯설고 반가웠다.'; }}]},
 {id:'late_war_memory', a:[70,95], w:1, t:'밤에 잠이 안 온다. 젊을 때 못 한 일이 자꾸 떠오른다.', c:[
  {l:'오래 연락 안 한 사람에게 전화한다', run:S=>{ if(R()<.6){ add(S,{행:10, 멘:6}); return '“살아 있었구나.” 수화기 너머 목소리가 떨렸다. 한 시간을 울고 웃었다.'; } add(S,{멘:-3}); return '없는 번호였다.'; }},
  {l:'일기장에 적는다', run:S=>{ add(S,{멘:4}); return '쓰고 나니 마음이 가벼워졌다.'; }}]},
 {id:'late_pet', a:[60,88], w:1.2, t:'유기견 보호소에서 나이 든 강아지가 나를 쳐다본다.', c:[
  {l:'입양한다', run:S=>{ add(S,{행:10, 체:3, 멘:5}); S.f.add('반려견'); return '매일 아침 산책이 생겼다. 둘 다 느리게 걷는다.'; }},
  {l:'후원만 한다', run:S=>{ add(S,{행:2, hon:1}); return '매달 사료값을 보낸다.'; }}]},
];
LATE.forEach(e=>{ e.rep=true; EVENTS.push(e); EVMAP[e.id]=e; MAJOR.add(e.id); const f=e.if; e.if=S=>(!f||f(S)) && !(S.evLast && S.evLast[e.id]!=null); });

// ---------- 5) 인생을 바꾼 선택 ----------
const _rcTurn = resolveCard;
resolveCard = function(S,d,i){
  if(!S || !S._decide || i<0) return _rcTurn(S,d,i);
  const b=['학','체','멘','행','인','매'].map(k=>S.s[k]), m0=S.money+(S.inv||0)+(S.house?S.house.val-S.house.loan:0), j0=S.job&&S.job.name, f0=S.f.has('기혼');
  let lab=''; try{ const c=buildCard(S,d); lab=(c.choices[i]&&c.choices[i].l)||''; }catch(e){}
  const txt=_rcTurn(S,d,i);
  const ds=['학','체','멘','행','인','매'].reduce((a,k,j)=>a+Math.abs(S.s[k]-b[j]),0);
  const dm=Math.abs(S.money+(S.inv||0)+(S.house?S.house.val-S.house.loan:0)-m0);
  const score=ds + Math.log10(1+dm)*6 + ((S.job&&S.job.name)!==j0?25:0) + (S.f.has('기혼')!==f0?30:0) + (S.dead?50:0);
  (S.turns=S.turns||[]).push({age:S.age, l:lab.replace(/^★ 꿈 · /,'').slice(0,30), t:String(txt||'').split('\n')[0].slice(0,60), s:Math.round(score)});
  if(S.turns.length>60){ S.turns.sort((a,b)=>b.s-a.s); S.turns.length=30; }
  return txt;
};
function turningPoints(S){ return (S.turns||[]).slice().sort((a,b)=>b.s-a.s).slice(0,3).sort((a,b)=>a.age-b.age); }

// ---------- 4) 엔딩 16종 ----------
const _endPol = ending;
ending = function(S){
  const e=_endPol(S); const T=new Set(e.titles), married=S.f.has('기혼')&&!S.f.has('이혼'), job=S.job||((S.jobHist||[]).slice(-1)[0]);
  const jn=job&&job.name;
  let title=e.title, sub=e.sub;
  const set=(t,s)=>{ title=t; sub=s; };
  if(S.age<30) set('너무 이른 이별','남은 사람들이 오래 기억했다.');
  else if(S.age<55 && !S.f.has('스타')) set('미완의 인생','하고 싶은 일이 아직 많았다.');
  else if(T.has('불륜 스캔들')) set('한 방에 무너진 스타','화려했던 만큼 추락도 깊었다.');
  else if(S.f.has('스타')) set('한 시대를 풍미한 스타','사람들은 아직 그 이름을 기억한다.');
  else if(S.age>=95) set('백세 인생','한 세기를 건너왔다. 바뀐 세상을 다 봤다.');
  else if(e.asset>=300000 && S.wealth0<=6) set('자수성가 부자','맨손으로 시작해 큰 재산을 일궜다.');
  else if(e.asset>=300000) set('대를 이은 부자','물려받은 것을 지켜냈고, 더 불렸다.');
  else if(S.f.has('꿈이룸') && S.dream) set(`꿈을 이룬 ${S.dream}`,'어릴 적 적어 낸 장래희망대로 살았다.');
  else if(S.kids>=3 && (S.h.kid||0)>=60) set('대가족의 어른','명절마다 집이 시끌벅적했다.');
  else if(e.honor>=40) set('존경받은 어른','많은 사람이 고개 숙여 인사했다.');
  else if(e.asset<0) set('빚과 싸운 인생','끝까지 갚으려 애썼다.');
  else if(S.age>=70 && ['황혼의 로맨스','순례길 완주','실버 유튜버'].filter(x=>T.has(x)).length + (T.has('자서전 작가')?.5:0) >= 1.5) set('늦게 꽃핀 인생','남들이 끝났다고 할 때 새로 시작했다.');
  else if(e.succ>=.45 && e.hap>=.42) set('대한민국 1%의 여유','가진 것도, 곁에 있는 사람도 많았다.');
  else if(married && S.kids===0 && e.hap>=.36 && S.age>=55) set('둘이서 행복했던','둘이라서 충분했다.');
  else if(!S.f.has('기혼') && e.avgH>=54 && S.age>=55) set('혼자여서 자유로웠던','누구의 무엇도 아닌, 나로 살았다.');
  else if(married && S.kids>0 && e.hap>=.4 && S.age>=55) set('평범해서 행복했던','특별할 것 없는 날들이 모여 좋은 인생이 됐다.');
  else if(e.succ>=.45 && e.hap>=.42) set('대한민국 1%의 여유','가진 것도, 곁에 있는 사람도 많았다.');
  else if(e.succ>=.45 && !(married && S.kids>0)) set('성공했지만 외로운','통장은 두둑했지만 저녁 식탁은 조용했다.');
  else if(e.succ>=.45) set('일에 바친 인생','가족은 늘 기다렸고, 그래도 곁에 있었다.');
  else if(e.hap>=.42) set('소확행 장인','큰돈은 없었지만 잘 웃었다.');
  else set('헬조선 생존자','끝까지 버텼다. 그것만으로도 대단했다.');
  e.title=title; e.sub=sub; e.turns=turningPoints(S); return e;
};

// ---------- 6) 내가 먼저 하는 행동 ----------
const ACTIONS = [
 {k:'love', n:'고백하기', e:'💌', cd:2, show:S=>S.age>=16 && S.age<=70 && !S.f.has('기혼') && !S.f.has('연애중'), d:'좋아하는 사람에게 마음을 전한다',
  run:S=>{ const p=.25+S.s.매/250+S.s.인/400; if(R()<p){ S.f.add('연애중'); S.loveYears=0; add(S,{행:10}); hl(S,`${S.age}세, 고백이 성공했다`); return '“나도 너 좋아했어.” 그날 밤 잠을 못 잤다.'; } add(S,{멘:-6, 행:-3}); return '“좋은 친구로 지내자.” 이불을 걷어찼다.'; }},
 {k:'move_job', n:'이직 시도', e:'💼', cd:3, show:S=>!!S.job && S.age>=24 && S.age<=55 && !['자영업','귀농'].includes(S.job.name), d:'더 좋은 조건을 찾아 이력서를 낸다',
  run:S=>{ const p=.3+S.s.학/400+S.s.인/400+(S.h.spec||0)/300; if(R()<p){ const up=1.12+R()*.3; S.job.sal=Math.round(S.job.sal*up); S.job.co=undefined; add(S,{행:5}); return `합격! 연봉 ${Math.round((up-1)*100)}% 올려서 옮겼다.`; } add(S,{멘:-4}); return '최종 면접에서 떨어졌다. 아무도 모르게 다시 출근했다.'; }},
 {k:'startup', n:'창업하기', e:'🚀', cd:8, show:S=>S.age>=23 && S.age<=65 && S.money>=3000 && (!S.job || S.job.name!=='자영업'), d:'3천만 원으로 사업 준비. 말솜씨·리더십·재테크가 높을수록 유리',
  run:S=>{ const sk=(ability(S,'말솜씨')+ability(S,'리더십')+ability(S,'재테크'))/3, r=R();
   const big=.06+sk/700, ok=.35+sk/300;
   if(r<big){ add(S,{돈:-3000}); S.job={name:'자영업', sal:ri(12000,40000), hon:4, kind:'자영', co:pick(['작은 스타트업','온라인 쇼핑몰','동네 맛집'])}; S.track=null; S.retired=false; S.titles.add('성공한 사장님'); hl(S,`${S.age}세, 창업 대박`); return '대박! 첫해부터 직원을 다섯 명 뽑았다.'; }
   if(r<big+ok*.6){ add(S,{돈:-3000}); const base=S.job? S.job.sal:3000; S.job={name:'자영업', sal:Math.round(Math.max(3000,base*(1+R()*.4))), hon:2, kind:'자영', co:pick(['내 가게','작은 스타트업','온라인 쇼핑몰'])}; S.track=null; S.retired=false; hl(S,`${S.age}세, 창업했다`); return '자리를 잡았다. 월급쟁이 때보다 조금 낫다.'; }
   add(S,{돈:-1200, 멘:-5}); return '사업계획서를 들고 석 달을 뛰었다. 아니다 싶어 접었다. 준비 비용 1,200만 원은 수업료였다.'; }},
 {k:'trip', n:'여행 떠나기', e:'✈️', cd:1, show:S=>S.age>=18 && S.money>=300, d:'200만 원으로 훌쩍 떠난다',
  run:S=>{ add(S,{돈:-200, 행:6, 멘:5}); const pool=['f_flight','f_pickpocket','f_casino','f_passport'].filter(id=>EVMAP[id] && !(S.evLast&&S.evLast[id]!=null)); if(pool.length && R()<.35){ S.queue.unshift({kind:'ev', id:pick(pool)}); return '공항에 도착했다. 이번 여행은 뭔가 일이 생길 것 같다.'; } return pick(['제주 바다를 보며 아무 생각도 안 했다.','오사카에서 사흘 내내 먹기만 했다.','강릉 커피거리에서 해 지는 걸 봤다.']); }},
 {k:'health', n:'건강 챙기기', e:'🏃', cd:2, show:S=>S.age>=30, d:'종합검진을 받고 운동을 시작한다',
  run:S=>{ add(S,{돈:-80, 체:6, 멘:3}); if(S.f.has('지병') && R()<.3){ S.f.delete('지병'); return '꾸준히 관리했더니 지병 수치가 정상으로 돌아왔다.'; } return '아침마다 동네 한 바퀴. 계단이 덜 숨차다.'; }},
 {k:'parents', n:'부모님께 효도', e:'💐', cd:1, show:S=>S.age>=15 && !S.f.has('부모별세'), d:'부모님을 모시고 밥 한 끼',
  run:S=>{ add(S,{돈:-30, par:6, 행:3}); return pick(['엄마가 사진을 스무 장 찍었다.','아빠가 “요즘 일은 괜찮냐” 세 번 물었다.','계산하려는 부모님 손을 막았다.']); }},
];
const ACTM={}; ACTIONS.forEach(a=>ACTM[a.k]=a);
function actReady(S,a){ return a.show(S) && !(S.actCd && S.actCd[a.k]!=null && S.age < S.actCd[a.k]); }
function doAction(S,k){ const a=ACTM[k]; if(!a || !actReady(S,a)) return null; (S.actCd=S.actCd||{})[k]=S.age+a.cd; S._decide=true; const r=a.run(S); S._decide=false; S.quietM=0; return r; }

// ---------- 2회차: 운이 작용하는 선택 표시 · 첫해 빨리 ----------
const _bcLuck = buildCard;
buildCard = function(S,d){
  const c=_bcLuck(S,d);
  try{ let src=null; if(d.kind==='ev') src=EVMAP[d.id].c; else if(d.kind==='news') src=NEWS[d.idx].c; else if(d.kind==='ms' && d._m) src=d._m.choices;
    if(src) c.choices.forEach((ch,i)=>{ const r=src[i]&&src[i].run; if(r && /R\(\)|ri\(|pick\(/.test(r.toString())) ch.luck=true; }); }catch(e){}
  return c;
};
const _paceBase = paceMult;
paceMult = function(S){ let m=_paceBase(S); if(S && S.age===0) m=Math.max(m, S.dream? 4 : 2.5); return m; };   // 첫해는 꿈 고르기 → 돌잡이까지 빠르게

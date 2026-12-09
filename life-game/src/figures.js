/* ===== 장면 속 사람을 돌잡이·장례식과 같은 일러스트 화풍으로 =====
   사람 이모지(👶👧👦👩👨👵👴🧑🧔👱 등)는 직접 그린 인물로 바꾸고, 소품 이모지는 그대로 둔다. */
const HUMAN_RE = /^(👶|👧|👦|👩|👨|👵|👴|🧑|🧔|👱|🧓|🧒|👸|🤴|👮|👷|💂|🕵️|👩‍[\s\S]*|👨‍[\s\S]*|🧑‍[\s\S]*)$/u;
function figSpec(e){
  const base=[...e][0];
  const m={'👶':{age:'baby'}, '🧒':{age:'kid',g:'N'}, '👧':{age:'kid',g:'F'}, '👦':{age:'kid',g:'M'}, '👩':{age:'adult',g:'F'}, '👨':{age:'adult',g:'M'}, '🧑':{age:'adult',g:'N'}, '🧔':{age:'adult',g:'M',beard:1},
    '👱':{age:'adult',g:'N',blond:1}, '👵':{age:'old',g:'F'}, '👴':{age:'old',g:'M'}, '🧓':{age:'old',g:'N'}, '👮':{age:'adult',g:'N',cap:'#2b3f6b'}, '👷':{age:'adult',g:'N',cap:'#f2c230'}};
  const sp=m[base]||{age:'adult',g:'N'};
  if(/💼/.test(e)) sp.suit=1; if(/🦳/.test(e)) sp.old=1; if(/⚕️/.test(e)) sp.coat='#f4f6f8'; if(/🍳/.test(e)) sp.coat='#ffffff';
  return sp;
}
function figColor(seed){ const P=['#7f9cc7','#d98f8f','#8fbf8a','#e3b868','#a48ad0','#6fb3b0','#c98a5e','#5f6f8c']; return P[Math.abs(seed)%P.length]; }
// x,y = 발끝(바닥) 중앙, h = 전체 키(px)
function drawFigure(g, e, x, y, h, seed, mood){
  const P=DOL_PAL, sp=figSpec(e);
  if(sp.age==='baby'){ dolBaby(g, x, y-h*.32, h*.9, 0, 'sit', 0, 0); return; }
  const kid=sp.age==='kid', old=sp.age==='old'||sp.old, s=h;
  const headR = s*(kid?.16:.13), headY = y - s + headR*1.1;
  const bodyTop = headY + headR*.95, bodyH = y - bodyTop;
  const coat = sp.coat || (sp.suit? '#2f3440' : figColor(seed));
  const hair = sp.blond? '#d8b45c' : old? '#d9d4cc' : P.hair;
  g.save(); g.lineJoin='round'; g.lineCap='round';
  g.fillStyle='rgba(40,25,10,.18)'; g.beginPath(); g.ellipse(x, y, s*.2, s*.04, 0, 0, 6.28); g.fill();
  // 다리
  g.fillStyle = kid? '#4a5a78' : '#3b3f4a'; g.fillRect(x-s*.09, y-bodyH*.42, s*.07, bodyH*.42); g.fillRect(x+s*.02, y-bodyH*.42, s*.07, bodyH*.42);
  // 몸통
  g.fillStyle=coat; dolRR(g, x-s*.17, bodyTop, s*.34, bodyH*.62, s*.08); g.fill(); g.strokeStyle=P.ink; g.lineWidth=Math.max(1,s*.012); g.stroke();
  if(sp.suit){ g.fillStyle='#fff'; g.beginPath(); g.moveTo(x-s*.05,bodyTop); g.lineTo(x,bodyTop+s*.1); g.lineTo(x+s*.05,bodyTop); g.fill(); g.fillStyle='#8c2b2b'; g.fillRect(x-s*.012, bodyTop+s*.02, s*.024, s*.1); }
  // 팔
  g.strokeStyle=coat; g.lineWidth=s*.07; g.beginPath(); g.moveTo(x-s*.16, bodyTop+s*.06); g.lineTo(x-s*.2, bodyTop+bodyH*.5); g.moveTo(x+s*.16, bodyTop+s*.06); g.lineTo(x+s*.2, bodyTop+bodyH*.5); g.stroke();
  g.fillStyle=P.skin; g.beginPath(); g.arc(x-s*.2, bodyTop+bodyH*.52, s*.035, 0, 6.28); g.arc(x+s*.2, bodyTop+bodyH*.52, s*.035, 0, 6.28); g.fill();
  // 긴 머리(여성)
  if(sp.g==='F'){ g.fillStyle=hair; dolRR(g, x-headR*1.05, headY-headR*.4, headR*2.1, headR*(kid?1.9:2.3), headR*.6); g.fill(); }
  // 얼굴
  g.fillStyle=P.skin; g.beginPath(); g.arc(x, headY, headR, 0, 6.28); g.fill(); g.strokeStyle=P.ink; g.lineWidth=Math.max(1,s*.012); g.stroke();
  g.fillStyle=hair; g.beginPath(); g.arc(x, headY-headR*.15, headR*1.02, Math.PI*1.02, Math.PI*1.98); g.fill();
  if(old && sp.g==='F'){ g.beginPath(); g.arc(x, headY-headR*1.05, headR*.35, 0, 6.28); g.fill(); }
  if(sp.cap){ g.fillStyle=sp.cap; g.beginPath(); g.arc(x, headY-headR*.3, headR*1.05, Math.PI, 0); g.fill(); g.fillRect(x-headR*1.3, headY-headR*.35, headR*2.6, headR*.2); }
  if(sp.beard){ g.fillStyle=P.hair; g.beginPath(); g.arc(x, headY+headR*.35, headR*.6, 0, Math.PI); g.fill(); }
  // 표정
  g.strokeStyle=P.ink; g.lineWidth=Math.max(1,s*.014);
  [-1,1].forEach(sd=>{ g.beginPath(); if(mood==='sad') g.arc(x+sd*headR*.38, headY+headR*.05, headR*.12, Math.PI*1.15, Math.PI*1.85); else g.arc(x+sd*headR*.38, headY, headR*.12, Math.PI*1.1, Math.PI*1.9); g.stroke(); });
  g.beginPath(); if(mood==='sad') g.arc(x, headY+headR*.62, headR*.22, Math.PI*1.2, Math.PI*1.8); else g.arc(x, headY+headR*.32, headR*.25, Math.PI*.15, Math.PI*.85); g.stroke();
  g.fillStyle='rgba(242,140,130,.45)'; [-1,1].forEach(sd=>{ g.beginPath(); g.ellipse(x+sd*headR*.55, headY+headR*.3, headR*.16, headR*.1, 0, 0, 6.28); g.fill(); });
  if(old){ g.strokeStyle='rgba(90,60,40,.35)'; g.lineWidth=1; g.beginPath(); g.moveTo(x-headR*.7, headY-headR*.5); g.lineTo(x-headR*.3, headY-headR*.55); g.moveTo(x+headR*.3, headY-headR*.55); g.lineTo(x+headR*.7, headY-headR*.5); g.stroke(); }
  g.restore();
}

// Lanternfall main: run state machine (title→map→combat→reward→boss→end), input, shot staging.
import { W,H,mulberry32,shuffle } from './config.js';
import { STARTER_DECK, RELICS, makeCard, cardDef, rewardChoices } from './cards.js';
import { generateMap, layoutMap } from './map-gen.js';
import { newRun, startCombat, playCard, endTurn, battleGold } from './combat.js';
import { spawnEnemy } from './enemies.js';
import { renderCombat, enemyPos, handCardPos } from './render-combat.js';
import { renderMap } from './render-map.js';
import { renderTitle, renderReward, renderRest, renderShop, renderEvent, renderEnd, relicName } from './render-screens.js';
import { text, rr } from './hud.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
let rng=mulberry32(Number(params.get('seed'))||((Math.random()*1e9)|0));
let screen='title', run=null, map=null, currentId=0, combat=null, ui={selected:-1};
let choices=[], rewardGold=0, stock=[], paused=false, toast='';

function freshRun(){
  run=newRun(rng, STARTER_DECK.map(makeCard));
  map=layoutMap(generateMap(rng)); currentId=map.startId; map.nodes[currentId].done=true;
  combat=null; ui.selected=-1;
}
function gainRelic(){
  const left=RELICS.filter(r=>!run.relics.includes(r.id));
  if(!left.length){ run.gold+=60; return '+60 gold (all relics held)'; }
  const r=left[Math.floor(rng()*left.length)]; run.relics.push(r.id); return 'Relic: '+r.name;
}
function enterNode(node){
  currentId=node.id; node.done=true; run.floor=node.row+1; ui.selected=-1; toast='';
  if(node.type==='battle'||node.type==='elite'||node.type==='boss'){
    combat=startCombat(run,rng,node.type); screen='combat';
    combat.log=node.type==='boss'?'THE DROWNED KEEPER rises!':node.type==='elite'?'An elite blocks the stair!':'Enemies climb toward the light!';
  }else if(node.type==='rest') screen='rest';
  else if(node.type==='event') screen='event';
  else if(node.type==='shop'){
    stock=rewardChoices(rng,3).map(card=>({card,price:45+Math.floor(rng()*45)+(cardDef(card).rarity==='rare'?45:0),sold:false}));
    screen='shop';
  }else screen='map';
}
function afterCombat(){
  if(!combat.won){ screen='defeat'; sfx.lose(); return; }
  rewardGold=battleGold(run,combat,rng); run.gold+=rewardGold;
  if(run.relics.includes('kettle')) run.hp=Math.min(run.maxHp,run.hp+4);
  if(combat.kind==='boss'){ screen='victory'; sfx.win(); return; }
  if(combat.kind==='elite') toast=gainRelic();
  choices=rewardChoices(rng,3); screen='reward'; sfx.coin();
}
function tryPlay(index,target){
  const card=combat.hand[index]; if(!card) return;
  const d=cardDef(card);
  if(combat.energy<d.cost){ combat.log='Not enough Energy for '+d.name; return; }
  if((d.dmg||d.poison)&&!d.aoe&&target===undefined){ ui.selected=index; sfx.select(); return; }
  if(playCard(run,combat,index,target??0,rng)){
    ui.selected=-1; d.dmg?sfx.hit():d.block?sfx.block():sfx.play();
    if(combat.over) setTimeout(afterCombat,650);
  }
}
function doEndTurn(){
  endTurn(run,combat,rng); ui.selected=-1;
  if(run.hp<=0||combat.over) setTimeout(afterCombat,650); else sfx.hurt();
}
function toMap(){ screen='map'; combat=null; }

// ---- deterministic screenshot staging (?shot=combat|map|reward|title&seed=1) ----
function stageShot(name){
  rng=mulberry32(1); freshRun();
  run.floor=5; run.hp=54; run.gold=137;
  run.deck=['jab','jab','guard','guard','oil','tide','beam','hook','brine','salt','prism','chart','anchor','fog','gull','bell'].map(makeCard);
  run.relics=['lens','boots','coin'];
  // walk a path up the map so the map shot shows progress
  let cur=map.nodes[currentId];
  for(let step=0;step<4;step++){ const nx=cur.next[Math.floor(rng()*cur.next.length)]; cur=map.nodes[nx]; cur.done=true; }
  currentId=cur.id; run.floor=cur.row+1;
  if(name==='map'){ screen='map'; return; }
  if(name==='reward'){ choices=[makeCard('beam'),makeCard('nova'),makeCard('phoenix')]; rewardGold=42; screen='reward'; return; }
  if(name==='title'){ screen='title'; return; }
  // combat: a rich mid-fight — 3 enemies, intents up, statuses live, full hand
  combat=startCombat(run,rng,'elite');
  combat.enemies=[spawnEnemy('wraith',rng,5),spawnEnemy('crab',rng,5),spawnEnemy('moth',rng,5)];
  combat.enemies[0].hp=27; combat.enemies[0].poison=4; combat.enemies[0].moveIndex=1; // ATTACK 13
  combat.enemies[1].hp=38; combat.enemies[1].block=12; combat.enemies[1].moveIndex=1; // ATTACK 12
  combat.enemies[2].hp=14; combat.enemies[2].vulnerable=2; combat.enemies[2].moveIndex=0; // ATTACK 7
  combat.hand=['nova','guard','beam','brine','phoenix'].map(makeCard);
  combat.drawPile=run.deck.slice(0,9); combat.discard=run.deck.slice(9,13); combat.exhaust=[makeCard('oil')];
  combat.energy=2; combat.maxEnergy=3; combat.block=8; combat.strength=2; combat.turn=3;
  combat.log='Turn 3 — read the intents, then spend your Energy.';
  screen='combat';
}

// ---- input ----
function toGame(ev){
  const r=canvas.getBoundingClientRect(), s=Math.min(r.width/W,r.height/H);
  return {x:(ev.clientX-r.left-(r.width-W*s)/2)/s, y:(ev.clientY-r.top-(r.height-H*s)/2)/s};
}
const hit=(p,x,y,w,h)=>Math.abs(p.x-x)<=w/2&&Math.abs(p.y-y)<=h/2;
canvas.addEventListener('pointerdown',ev=>{
  const p=toGame(ev); if(paused){paused=false;return;}
  if(screen==='title'){ if(hit(p,640,700,340,66)){freshRun();screen='map';sfx.play();} return; }
  if(screen==='victory'||screen==='defeat'){ if(hit(p,640,700,360,64)){freshRun();screen='map';} return; }
  if(screen==='map'){
    const cur=map.nodes[currentId];
    for(const id of cur.next){ const n=map.nodes[id];
      if(Math.hypot(p.x-n.x,p.y-n.y)<=44){ sfx.select(); enterNode(n); return; } }
    return;
  }
  if(screen==='reward'){
    for(let i=0;i<choices.length;i++) if(hit(p,340+i*300,420,210,300)){
      run.deck.push(choices[i]); toast='Added '+cardDef(choices[i]).name+' to your deck'; sfx.coin(); toMap(); return; }
    if(hit(p,640,700,260,56)) toMap();
    return;
  }
  if(screen==='rest'){
    if(hit(p,430,430,340,260)){ run.hp=Math.min(run.maxHp,run.hp+22); sfx.coin(); toMap(); }
    else if(hit(p,850,430,340,260)){ const up=run.deck.filter(c=>!c.up);
      if(up.length) up[Math.floor(rng()*up.length)].up=true; sfx.play(); toMap(); }
    return;
  }
  if(screen==='event'){
    if(hit(p,430,460,340,260)){ run.hp=Math.max(1,run.hp-8); toast=gainRelic(); sfx.coin(); toMap(); }
    else if(hit(p,850,460,340,260)){ run.gold+=30; sfx.coin(); toMap(); }
    return;
  }
  if(screen==='shop'){
    stock.forEach((s,i)=>{ if(!s.sold&&hit(p,340+i*300,410,200,284)&&run.gold>=s.price){
      run.gold-=s.price; s.sold=true; run.deck.push(s.card); sfx.coin(); } });
    if(hit(p,640,700,300,56)) toMap();
    return;
  }
  if(screen==='combat'&&combat&&!combat.over){
    if(hit(p,1172,668,168,62)){ doEndTurn(); return; }
    // enemy target first when a card is selected
    if(ui.selected>=0) for(let i=0;i<combat.enemies.length;i++){
      const e=combat.enemies[i]; if(e.dead) continue; const pos=enemyPos(combat,i);
      if(hit(p,pos.x,pos.y,190,270)){ tryPlay(ui.selected,i); return; } }
    for(let i=combat.hand.length-1;i>=0;i--){
      const pos=handCardPos(i,combat.hand.length,ui.selected);
      if(hit(p,pos.x,pos.y,pos.w,pos.w*1.42)){ tryPlay(i); return; } }
    ui.selected=-1;
  }
});
addEventListener('keydown',ev=>{
  const k=ev.key.toLowerCase();
  if(k==='m'){ toggleMute(); return; }
  if(k==='p'||k==='escape'){ if(screen==='combat'&&ui.selected>=0&&k==='escape')ui.selected=-1; else paused=!paused; return; }
  if((screen==='victory'||screen==='defeat')&&k==='r'){ freshRun(); screen='map'; return; }
  if(screen==='title'&&(k==='enter'||k===' ')){ freshRun(); screen='map'; return; }
  if(screen==='combat'&&combat&&!combat.over){
    if(k==='e'||k==='enter') doEndTurn();
    const n=Number(k); if(n>=1&&n<=combat.hand.length) tryPlay(n-1);
  }
});

// ---- frame loop ----
function resize(){ canvas.width=innerWidth*devicePixelRatio; canvas.height=innerHeight*devicePixelRatio; }
addEventListener('resize',resize); resize();
let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  if(combat){ for(const e of combat.enemies) if(e.flash>0)e.flash=Math.max(0,e.flash-dt*4);
    for(const f of combat.floaters)f.t+=dt*0.9; combat.floaters=combat.floaters.filter(f=>f.t<1); }
  const s=Math.min(canvas.width/W,canvas.height/H);
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#070b1e'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(s,0,0,s,(canvas.width-W*s)/2,(canvas.height-H*s)/2);
  if(screen==='title') renderTitle(ctx,now);
  else if(screen==='map') renderMap(ctx,run,map,currentId,now);
  else if(screen==='combat') renderCombat(ctx,run,combat,ui,now);
  else if(screen==='reward') renderReward(ctx,run,choices,rewardGold,now);
  else if(screen==='rest') renderRest(ctx,run,now);
  else if(screen==='shop') renderShop(ctx,run,stock,now);
  else if(screen==='event') renderEvent(ctx,run,now);
  else if(screen==='victory') renderEnd(ctx,run,true,now);
  else if(screen==='defeat') renderEnd(ctx,run,false,now);
  if(toast&&(screen==='map'||screen==='reward')) text(ctx,toast,640,760,22,'#ffdf8a');
  if(isMuted()) text(ctx,'MUTED (M)',1210,84,16,'#8fa3c7','right');
  if(paused){ ctx.fillStyle='rgba(5,8,24,.72)'; ctx.fillRect(0,0,W,H);
    text(ctx,'PAUSED',640,360,64,'#ffdf8a'); text(ctx,'P or click to resume · M mute',640,430,22,'#f6ead2','center','normal'); }
  requestAnimationFrame(frame);
}
const shot=params.get('shot');
if(shot) stageShot(shot); else freshRun();
requestAnimationFrame(frame);

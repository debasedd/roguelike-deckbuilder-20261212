// Combat scene: keeper vs drowned enemies, intent banners, the hand fan, energy orb, piles.
import { PALETTE as P } from './config.js';
import { backdrop, drawHud, drawCard, rr, text, button } from './hud.js';
import { currentIntent } from './enemies.js';
import { cardDef } from './cards.js';

export const ENEMY_X=[700,920,1140], ENEMY_Y=330;
export function enemyPos(c,i){ const n=c.enemies.length; return {x: n===1?940: n===2?820+i*250:ENEMY_X[i], y:ENEMY_Y}; }
export function handCardPos(i,n,selected){
  const spread=Math.min(146, 720/Math.max(1,n));
  const x=640+(i-(n-1)/2)*spread, lift=i===selected?-34:0;
  return {x, y:672+Math.abs(i-(n-1)/2)*9+lift, rot:(i-(n-1)/2)*0.055, w:138};
}
function drawKeeper(ctx,x,y,block){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,118,74,15,0,0,7);ctx.fill();
  // coat
  ctx.fillStyle='#274b73';ctx.beginPath();ctx.moveTo(-34,-38);ctx.quadraticCurveTo(-52,60,-46,116);ctx.lineTo(46,116);ctx.quadraticCurveTo(52,60,34,-38);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f2b64f';ctx.fillRect(-5,-38,10,150);
  // head + sou'wester hat
  ctx.fillStyle='#f0c297';ctx.beginPath();ctx.arc(0,-66,27,0,7);ctx.fill();
  ctx.fillStyle='#e8a13c';ctx.beginPath();ctx.ellipse(0,-86,46,13,0,0,7);ctx.fill();ctx.fillRect(-27,-116,54,32);
  ctx.fillStyle='#0b1026';ctx.beginPath();ctx.arc(-9,-66,3.4,0,7);ctx.arc(10,-66,3.4,0,7);ctx.fill();
  ctx.strokeStyle='#0b1026';ctx.lineWidth=3;ctx.beginPath();ctx.arc(1,-52,9,0.15*Math.PI,0.85*Math.PI);ctx.stroke();
  // beard
  ctx.fillStyle='#e8e2d2';ctx.beginPath();ctx.moveTo(-22,-50);ctx.quadraticCurveTo(0,6,22,-50);ctx.quadraticCurveTo(0,-36,-22,-50);ctx.fill();
  // arm + lantern
  ctx.strokeStyle='#274b73';ctx.lineWidth=19;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(30,-24);ctx.lineTo(78,16);ctx.stroke();
  const glow=ctx.createRadialGradient(92,44,4,92,44,74);glow.addColorStop(0,'rgba(255,223,138,.95)');glow.addColorStop(1,'rgba(255,207,122,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(92,44,74,0,7);ctx.fill();
  ctx.strokeStyle='#0b1026';ctx.lineWidth=4;rr(ctx,76,22,32,44,5);ctx.stroke();
  ctx.fillStyle='#ffcf7a';rr(ctx,81,28,22,32,4);ctx.fill();
  ctx.restore();
}
function drawEnemy(ctx,e,x,y,t){
  const bob=Math.sin(t/420+x)*6, s=e.kind==='boss'?1.55:1;
  ctx.save();ctx.translate(x,y+bob);ctx.scale(s,s);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,104-bob/s,66,13,0,0,7);ctx.fill();
  const body=e.flash>0?'#ffffff':e.color;
  if(e.kind==='moth'){
    ctx.fillStyle=body;ctx.globalAlpha=.85;
    for(const dir of[-1,1]){ctx.save();ctx.scale(dir,1);ctx.rotate(-.5+Math.sin(t/90)*.14);
      ctx.beginPath();ctx.ellipse(52,-26,52,26,-.5,0,7);ctx.fill();
      ctx.beginPath();ctx.ellipse(44,22,40,19,.5,0,7);ctx.fill();ctx.restore();}
    ctx.globalAlpha=1;ctx.fillStyle='#4a2545';ctx.beginPath();ctx.ellipse(0,0,25,52,0,0,7);ctx.fill();
    ctx.fillStyle='#ffdf8a';ctx.beginPath();ctx.arc(-10,-38,6,0,7);ctx.arc(10,-38,6,0,7);ctx.fill();
  }else if(e.kind==='eel'){
    ctx.strokeStyle=body;ctx.lineWidth=30;ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(-56,72);ctx.quadraticCurveTo(-70,-10,-6,-34);ctx.quadraticCurveTo(52,-54,40,-96);ctx.stroke();
    ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(38,-100,30,22,-.5,0,7);ctx.fill();
    ctx.fillStyle='#0b1026';ctx.beginPath();ctx.arc(48,-108,5,0,7);ctx.fill();
    ctx.fillStyle='#fff';for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(52+i*5,-88);ctx.lineTo(56+i*5,-78);ctx.lineTo(60+i*5,-88);ctx.fill();}
    ctx.fillStyle='rgba(159,216,232,.8)';for(const[bx,by]of[[-40,30],[-16,-16],[16,-48]]){ctx.beginPath();ctx.arc(bx,by,7,0,7);ctx.fill();}
  }else if(e.kind==='crab'){
    ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,8,64,46,0,0,7);ctx.fill();
    for(const dir of[-1,1]){ctx.beginPath();ctx.arc(dir*76,-26,27,0,7);ctx.fill();
      ctx.fillStyle='#0b1026';ctx.beginPath();ctx.moveTo(dir*76,-26);ctx.lineTo(dir*104,-48);ctx.lineTo(dir*92,-16);ctx.closePath();ctx.fill();ctx.fillStyle=body;
      ctx.strokeStyle=body;ctx.lineWidth=11;for(let l=0;l<3;l++){ctx.beginPath();ctx.moveTo(dir*48,34+l*8);ctx.lineTo(dir*86,62+l*14);ctx.stroke();}}
    ctx.fillStyle='#fff7e6';ctx.beginPath();ctx.arc(-20,-34,13,0,7);ctx.arc(20,-34,13,0,7);ctx.fill();
    ctx.fillStyle='#0b1026';ctx.beginPath();ctx.arc(-20,-34,6,0,7);ctx.arc(20,-34,6,0,7);ctx.fill();
    ctx.fillStyle='#b3541e';ctx.beginPath();ctx.arc(0,-58,17,Math.PI,0);ctx.fill();ctx.fillRect(-20,-60,40,7);
  }else if(e.kind==='wraith'||e.kind==='boss'){
    ctx.fillStyle=body;ctx.globalAlpha=.92;ctx.beginPath();
    ctx.moveTo(-46,86);ctx.quadraticCurveTo(-58,-52,0,-92);ctx.quadraticCurveTo(58,-52,46,86);
    for(let i=0;i<5;i++)ctx.quadraticCurveTo(34-i*18,62+((i%2)*22),18-i*18,86);
    ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle='#0b1026';ctx.beginPath();ctx.ellipse(0,-48,30,36,0,0,7);ctx.fill();
    ctx.fillStyle=e.kind==='boss'?'#ff5a4f':'#cdbdff';ctx.beginPath();ctx.arc(-11,-54,6,0,7);ctx.arc(11,-54,6,0,7);ctx.fill();
    ctx.strokeStyle=body;ctx.lineWidth=15;ctx.lineCap='round';
    for(const dir of[-1,1]){ctx.beginPath();ctx.moveTo(dir*40,-16);ctx.quadraticCurveTo(dir*84,8,dir*76,46);ctx.stroke();}
    if(e.kind==='boss'){ctx.fillStyle='#f2b64f';ctx.beginPath();ctx.moveTo(-30,-96);ctx.lineTo(-16,-128);ctx.lineTo(0,-100);ctx.lineTo(16,-128);ctx.lineTo(30,-96);ctx.closePath();ctx.fill();}
  }else{ // hound
    ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,18,62,38,0,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(-56,-16,30,25,.4,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(-78,-4);ctx.lineTo(-108,10);ctx.lineTo(-72,20);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-100+i*9,10);ctx.lineTo(-96+i*9,20);ctx.lineTo(-91+i*9,10);ctx.fill();}
    ctx.fillStyle='#0b1026';ctx.beginPath();ctx.arc(-62,-24,5,0,7);ctx.fill();
    ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-44,-38);ctx.lineTo(-30,-72);ctx.lineTo(-18,-34);ctx.closePath();ctx.fill();
    ctx.strokeStyle=body;ctx.lineWidth=13;ctx.lineCap='round';
    for(const lx of[-38,34]){ctx.beginPath();ctx.moveTo(lx,44);ctx.lineTo(lx,92);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(58,0);ctx.quadraticCurveTo(96,-34,88,-66);ctx.stroke();
    ctx.fillStyle='rgba(159,216,232,.75)';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(-30+i*17,-14+((i%2)*14),6,0,7);ctx.fill();}
  }
  ctx.restore();
}
function intentBanner(ctx,e,x,y){
  const m=currentIntent(e);
  const col=m.kind==='attack'?'#8e2f2a':m.kind==='defend'?'#1d4e6e':m.kind==='buff'?'#6e5410':'#4a2a7a';
  const icon=m.kind==='attack'?'⚔':m.kind==='defend'?'⛨':m.kind==='buff'?'▲':'✦';
  ctx.fillStyle=col;rr(ctx,x-88,y-21,176,42,12);ctx.fill();
  ctx.strokeStyle='#ffdf8a';ctx.lineWidth=2;rr(ctx,x-88,y-21,176,42,12);ctx.stroke();
  text(ctx,icon+' INTENT: '+m.label,x,y+1,15.5,'#ffffff');
}
function hpBar(ctx,x,y,w,hp,max,block){
  ctx.fillStyle='rgba(8,12,32,.85)';rr(ctx,x-w/2,y,w,24,8);ctx.fill();
  ctx.fillStyle='#3a4468';rr(ctx,x-w/2+3,y+3,w-6,18,6);ctx.fill();
  ctx.fillStyle=hp/max>0.35?'#e4574f':'#ff2e2e';const fw=Math.max(0,(w-6)*hp/max);
  if(fw>2){rr(ctx,x-w/2+3,y+3,fw,18,6);ctx.fill();}
  text(ctx,hp+' / '+max,x,y+13,16,'#ffffff');
  if(block>0){ctx.fillStyle='#39c2b0';ctx.beginPath();ctx.arc(x+w/2+4,y+12,17,0,7);ctx.fill();
    ctx.strokeStyle='#dff7ff';ctx.lineWidth=2;ctx.stroke();text(ctx,String(block),x+w/2+4,y+13,16,'#062a33');}
}
function statusLine(ctx,e,x,y){
  const parts=[];
  if(e.poison)parts.push(['☠ POISON '+e.poison,'#8fe388']);
  if(e.weak)parts.push(['WEAK '+e.weak,'#cdbdff']);
  if(e.vulnerable)parts.push(['VULN '+e.vulnerable,'#ffb199']);
  if(e.strength)parts.push(['STR +'+e.strength,'#ffdf8a']);
  let cx=x-(parts.length-1)*52;
  for(const[s,col]of parts){ctx.fillStyle='rgba(8,12,32,.85)';rr(ctx,cx-50,y-13,100,26,8);ctx.fill();text(ctx,s,cx,y+1,14,col);cx+=104;}
}
export function renderCombat(ctx,run,c,ui,t){
  backdrop(ctx,t);
  // stone platform
  ctx.fillStyle='#232c52';ctx.beginPath();ctx.ellipse(640,508,600,64,0,0,7);ctx.fill();
  ctx.fillStyle='#2d3866';ctx.beginPath();ctx.ellipse(640,494,600,60,0,0,7);ctx.fill();
  ctx.strokeStyle='rgba(242,182,79,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(640,494,560,52,0,0,7);ctx.stroke();
  drawHud(ctx,run,'TURN '+c.turn+'  ·  '+c.kind.toUpperCase());
  // player
  drawKeeper(ctx,300,360);
  text(ctx,'YOU · THE KEEPER',300,214,21,P.amber);
  hpBar(ctx,300,492,190,run.hp,run.maxHp,c.block);
  if(c.block>0)text(ctx,'⛨ BLOCK '+c.block,300,532,19,'#7fe8d8');
  const pst=[]; if(c.strength)pst.push('STR +'+c.strength); if(c.weak)pst.push('WEAK '+c.weak);
  if(pst.length)text(ctx,pst.join('   '),300,560,17,'#ffdf8a');
  // enemies
  c.enemies.forEach((e,i)=>{
    const {x,y}=enemyPos(c,i);
    if(e.dead){ctx.globalAlpha=.28;drawEnemy(ctx,e,x,y+40,t);ctx.globalAlpha=1;
      text(ctx,'DEFEATED',x,y-40,24,'#ff8a80');return;}
    const targeted=ui.selected>=0 && cardDef(c.hand[ui.selected]||{id:'jab'}).dmg;
    if(targeted){ctx.strokeStyle='rgba(255,223,138,.9)';ctx.lineWidth=3;ctx.setLineDash([8,7]);
      ctx.beginPath();ctx.ellipse(x,y,96,128,0,0,7);ctx.stroke();ctx.setLineDash([]);}
    intentBanner(ctx,e,x,y-168);
    drawEnemy(ctx,e,x,y,t);
    text(ctx,e.name,x,y+132,20,P.paper);
    hpBar(ctx,x,y+146,176,e.hp,e.maxHp,e.block);
    statusLine(ctx,e,x,y+188);
  });
  // floaters
  for(const f of c.floaters){
    let fx=300,fy=270-f.t*60;
    if(f.enemy){const i=c.enemies.indexOf(f.enemy);const p=enemyPos(c,Math.max(0,i));fx=p.x;fy=p.y-120-f.t*60;}
    ctx.globalAlpha=Math.max(0,1-f.t);text(ctx,f.text,fx,fy,34,f.color);ctx.globalAlpha=1;
  }
  // hand label + fan
  text(ctx,'YOUR HAND — click a card, then click a target',640,540,18,P.dim,'center','normal');
  c.hand.forEach((card,i)=>{
    const p=handCardPos(i,c.hand.length,ui.selected);
    drawCard(ctx,card,p.x,p.y,p.w,{rot:p.rot,selected:i===ui.selected,lift:i===ui.selected,
      dim:c.energy<cardDef(card).cost});
    text(ctx,String(i+1),p.x-p.w/2+16,p.y+p.w*0.71-14,16,P.dim);
  });
  // energy orb
  const ex=92,ey=668;
  const eg=ctx.createRadialGradient(ex-14,ey-16,8,ex,ey,62);eg.addColorStop(0,'#ffe9b0');eg.addColorStop(.6,'#f2b64f');eg.addColorStop(1,'#b3541e');
  ctx.fillStyle=eg;ctx.beginPath();ctx.arc(ex,ey,58,0,7);ctx.fill();
  ctx.strokeStyle='#fff2cf';ctx.lineWidth=3.5;ctx.stroke();
  text(ctx,c.energy+'/'+c.maxEnergy,ex,ey-8,40,'#3a1e05');
  text(ctx,'ENERGY',ex,ey+30,17,'#3a1e05');
  // deck + discard piles
  pile(ctx,202,690,'DECK',c.drawPile.length,'#274b73');
  pile(ctx,1036,690,'DISCARD',c.discard.length,'#4a3a5e');
  if(c.exhaust.length)text(ctx,'EXHAUST '+c.exhaust.length,1064,606,15,P.dim);
  button(ctx,1172,668,168,62,'END TURN ▸');
  text(ctx,'keys 1–5 select · E end turn',1172,720,15,P.dim,'center','normal');
  if(c.log)text(ctx,c.log,640,86,20,'#ffe9b0');
  if(ui.selected>=0&&c.hand[ui.selected])text(ctx,'Choose a target for '+cardDef(c.hand[ui.selected]).name+'  (Esc to cancel)',640,116,21,'#ffffff');
}
function pile(ctx,x,y,label,n,fill){
  for(let i=2;i>=0;i--){ctx.fillStyle=fill;rr(ctx,x-42+i*4,y-58-i*4,84,116,10);ctx.fill();
    ctx.strokeStyle=P.gold;ctx.lineWidth=2;rr(ctx,x-42+i*4,y-58-i*4,84,116,10);ctx.stroke();}
  text(ctx,'✦',x+8,y-18,34,P.amber);
  text(ctx,label,x+8,y+22,17,P.paper);
  ctx.fillStyle=P.red;ctx.beginPath();ctx.arc(x+48,y-62,19,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  text(ctx,String(n),x+48,y-61,19,'#fff');
}

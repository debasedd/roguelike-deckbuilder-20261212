// Shared drawing helpers, the top HUD bar, and the card face renderer.
import { W, PALETTE as P } from './config.js';
import { cardDef } from './cards.js';
export function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
export function text(ctx,s,x,y,size,color=P.paper,align='center',weight='bold',font='Georgia,serif'){
  ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${font}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);}
export function wrap(ctx,s,x,y,maxW,size,color,lh){
  ctx.font=`${size}px Georgia,serif`;const words=s.split(' ');let line='',yy=y;
  for(const w of words){const t=line?line+' '+w:w;
    if(ctx.measureText(t).width>maxW&&line){text(ctx,line,x,yy,size,color,'center','normal');line=w;yy+=lh;}else line=t;}
  if(line)text(ctx,line,x,yy,size,color,'center','normal');return yy;}
export function backdrop(ctx,t=0){
  const g=ctx.createLinearGradient(0,0,0,800);g.addColorStop(0,'#0a0f2b');g.addColorStop(.55,'#16224d');g.addColorStop(1,'#0e2c47');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,800);
  // stars
  ctx.fillStyle='rgba(255,255,255,.75)';
  for(let i=0;i<90;i++){const x=(i*173)%1280,y=(i*97)%380;ctx.globalAlpha=.25+((i*37)%10)/14;ctx.fillRect(x,y,2,2);}
  ctx.globalAlpha=1;
  // moon + lighthouse beam
  ctx.fillStyle='#f6ead2';ctx.beginPath();ctx.arc(1130,96,42,0,7);ctx.fill();
  ctx.fillStyle='#16224d';ctx.beginPath();ctx.arc(1152,84,38,0,7);ctx.fill();
  const sway=Math.sin(t/2400)*36;
  const beam=ctx.createLinearGradient(150,150,980,300+sway);
  beam.addColorStop(0,'rgba(255,207,122,.34)');beam.addColorStop(1,'rgba(255,207,122,0)');
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(150,140);ctx.lineTo(1000,230+sway);ctx.lineTo(1000,380+sway);ctx.closePath();ctx.fill();
  drawLighthouse(ctx,92,470,1);
  // sea
  ctx.fillStyle='#0d2f4d';ctx.fillRect(0,640,W,160);
  ctx.strokeStyle='rgba(159,216,232,.5)';ctx.lineWidth=2;
  for(let r=0;r<5;r++){ctx.beginPath();for(let x=0;x<=1280;x+=32){const y=662+r*28+Math.sin(x/70+t/500+r)*4;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
}
export function drawLighthouse(ctx,x,base,s=1){
  ctx.save();ctx.translate(x,base);ctx.scale(s,s);
  ctx.fillStyle='#1c2447';ctx.beginPath();ctx.moveTo(-58,170);ctx.lineTo(-30,-140);ctx.lineTo(30,-140);ctx.lineTo(58,170);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e4574f';for(const y of[-92,-18,58]){ctx.fillRect(-42+(y+140)*0.06,y,84-(y+140)*0.12,30);}
  ctx.fillStyle='#0b1026';ctx.fillRect(-36,-178,72,40);
  const glow=ctx.createRadialGradient(0,-158,4,0,-158,58);glow.addColorStop(0,'#ffe9b0');glow.addColorStop(1,'rgba(255,207,122,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,-158,58,0,7);ctx.fill();
  ctx.fillStyle='#ffcf7a';ctx.beginPath();ctx.arc(0,-158,17,0,7);ctx.fill();
  ctx.fillStyle='#0b1026';ctx.beginPath();ctx.moveTo(-44,-178);ctx.lineTo(0,-214);ctx.lineTo(44,-178);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffdf8a';for(const y of[-50,26,102])ctx.fillRect(-7,y,14,20);
  ctx.restore();
}
export function drawHud(ctx,run,extra=''){
  ctx.fillStyle='rgba(8,12,32,.88)';ctx.fillRect(0,0,W,54);
  ctx.fillStyle=P.gold;ctx.fillRect(0,54,W,2);
  text(ctx,'♥ '+run.hp+' / '+run.maxHp,26,28,24,'#ff8a80','left');
  text(ctx,'◈ '+run.gold+' gold',230,28,22,P.amber,'left');
  text(ctx,'FLOOR '+run.floor+' / 9',430,28,22,P.foam,'left');
  text(ctx,'DECK '+run.deck.length+' cards',620,28,22,P.paper,'left');
  if(extra)text(ctx,extra,815,28,18,P.dim,'left','normal');
  // relic row right
  let x=1254;
  for(const id of run.relics){ctx.fillStyle='#24305e';rr(ctx,x-38,8,38,38,9);ctx.fill();ctx.strokeStyle=P.gold;ctx.lineWidth=2;ctx.stroke();
    text(ctx,'✦',x-19,28,22,P.amber);x-=46;}
  if(run.relics.length)text(ctx,'RELICS',x-4,28,15,P.dim,'right');
}
const RARITY={starter:'#8fa3c7',common:'#62c370',uncommon:'#39c2b0',rare:'#f2b64f'};
const TYPE_BG={attack:'#5c2233',skill:'#1d3a5f',power:'#3d2a63'};
export function drawCardArt(ctx,art,x,y,s,color){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=5;ctx.lineCap='round';
  if(art==='flame'||art==='nova'||art==='spark'){ctx.beginPath();ctx.moveTo(0,-34);ctx.quadraticCurveTo(24,-4,14,22);ctx.quadraticCurveTo(6,38,-8,34);ctx.quadraticCurveTo(-26,26,-18,2);ctx.quadraticCurveTo(-12,-16,0,-34);ctx.fill();
    ctx.fillStyle='#ffe9b0';ctx.beginPath();ctx.arc(0,16,9,0,7);ctx.fill();}
  else if(art==='shield'||art==='oath'){ctx.beginPath();ctx.moveTo(0,-36);ctx.lineTo(28,-24);ctx.lineTo(28,8);ctx.quadraticCurveTo(28,30,0,40);ctx.quadraticCurveTo(-28,30,-28,8);ctx.lineTo(-28,-24);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(11,16,38,.55)';ctx.beginPath();ctx.arc(0,2,11,0,7);ctx.fill();}
  else if(art==='wave'){for(const dy of[-18,2,22]){ctx.beginPath();for(let i=-34;i<=34;i+=4){const yy=dy+Math.sin(i/11)*7;i===-34?ctx.moveTo(i,yy):ctx.lineTo(i,yy);}ctx.stroke();}}
  else if(art==='hook'||art==='anchor'){ctx.beginPath();ctx.arc(0,-26,9,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(0,28);ctx.moveTo(-28,8);ctx.quadraticCurveTo(-28,34,0,34);ctx.quadraticCurveTo(28,34,28,8);ctx.stroke();}
  else if(art==='flask'){ctx.beginPath();ctx.moveTo(-8,-34);ctx.lineTo(8,-34);ctx.lineTo(8,-12);ctx.lineTo(24,22);ctx.quadraticCurveTo(26,36,10,36);ctx.lineTo(-10,36);ctx.quadraticCurveTo(-26,36,-24,22);ctx.lineTo(-8,-12);ctx.closePath();ctx.fill();
    ctx.fillStyle='#dff7ff';for(const[bx,by]of[[-8,18],[6,26],[2,8]]){ctx.beginPath();ctx.arc(bx,by,4,0,7);ctx.fill();}}
  else if(art==='wing'){ctx.beginPath();ctx.moveTo(-36,22);ctx.quadraticCurveTo(-6,-30,36,-30);ctx.quadraticCurveTo(16,-8,30,-2);ctx.quadraticCurveTo(4,2,10,16);ctx.quadraticCurveTo(-14,20,-36,22);ctx.fill();}
  else if(art==='fog'){ctx.globalAlpha=.85;for(const[cy,cw]of[[-14,30],[4,38],[20,26]]){ctx.beginPath();ctx.ellipse(0,cy,cw,13,0,0,7);ctx.fill();}ctx.globalAlpha=1;}
  else if(art==='heart'){ctx.beginPath();ctx.moveTo(0,34);ctx.bezierCurveTo(-42,4,-30,-34,-8,-32);ctx.quadraticCurveTo(0,-30,0,-18);ctx.quadraticCurveTo(0,-30,8,-32);ctx.bezierCurveTo(30,-34,42,4,0,34);ctx.fill();}
  else if(art==='beam'){ctx.beginPath();ctx.moveTo(-36,26);ctx.lineTo(36,-26);ctx.lineTo(36,2);ctx.lineTo(-12,32);ctx.closePath();ctx.fill();}
  else if(art==='prism'||art==='star'){ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?14:36,a=-Math.PI/2+i*Math.PI/5;const px=Math.cos(a)*r,py=Math.sin(a)*r;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}ctx.closePath();ctx.fill();}
  else if(art==='bell'){ctx.beginPath();ctx.arc(0,-4,26,Math.PI,0);ctx.lineTo(32,24);ctx.lineTo(-32,24);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(0,32,7,0,7);ctx.fill();}
  else{ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();}
  ctx.restore();
}
// One card face. (x,y) is centre; returns nothing — hit boxes are computed by callers.
export function drawCard(ctx,card,x,y,w,opts={}){
  const d=cardDef(card),h=w*1.42;
  ctx.save();ctx.translate(x,y);if(opts.rot)ctx.rotate(opts.rot);
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=opts.lift?26:12;ctx.shadowOffsetY=opts.lift?14:6;
  ctx.fillStyle=TYPE_BG[d.type];rr(ctx,-w/2,-h/2,w,h,14);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle=opts.selected?'#ffffff':RARITY[d.rarity];ctx.lineWidth=opts.selected?5:3.5;rr(ctx,-w/2,-h/2,w,h,14);ctx.stroke();
  // art window
  const ag=ctx.createLinearGradient(0,-h/2,0,0);ag.addColorStop(0,'#2b3a75');ag.addColorStop(1,'#101a3f');
  ctx.fillStyle=ag;rr(ctx,-w/2+9,-h/2+34,w-18,h*0.40,9);ctx.fill();
  drawCardArt(ctx,d.art,0,-h/2+34+h*0.20,w/150,RARITY[d.rarity]==='#8fa3c7'?'#ffcf7a':RARITY[d.rarity]);
  text(ctx,d.name,0,-h/2+18,Math.max(15,w*0.115),P.paper);
  // cost gem
  ctx.fillStyle='#1b6fd1';ctx.beginPath();ctx.arc(-w/2+4,-h/2+4,w*0.14,0,7);ctx.fill();
  ctx.strokeStyle='#bfe3ff';ctx.lineWidth=2.5;ctx.stroke();
  text(ctx,String(d.cost),-w/2+4,-h/2+5,w*0.17,'#ffffff');
  text(ctx,d.type.toUpperCase()+' · '+d.rarity.toUpperCase(),0,-h/2+46+h*0.40,w*0.082,RARITY[d.rarity]);
  wrap(ctx,d.text,0,h*0.22,w-22,w*0.105,P.paper,w*0.15);
  if(opts.dim){ctx.fillStyle='rgba(8,10,26,.55)';rr(ctx,-w/2,-h/2,w,h,14);ctx.fill();}
  ctx.restore();
}
export function button(ctx,x,y,w,h,label,fill='#b3541e',size=24){
  ctx.fillStyle=fill;rr(ctx,x-w/2,y-h/2,w,h,13);ctx.fill();
  ctx.strokeStyle='#ffcf7a';ctx.lineWidth=2.5;rr(ctx,x-w/2,y-h/2,w,h,13);ctx.stroke();
  text(ctx,label,x,y+1,size,'#fff7e6');
}

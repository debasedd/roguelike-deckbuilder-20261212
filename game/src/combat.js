// Combat rules, pure logic: deck cycling, energy, damage/block/status math, enemy intents.
import { shuffle, RUN } from './config.js';
import { cardDef } from './cards.js';
import { spawnEnemy, currentIntent, advanceIntent, ENCOUNTERS } from './enemies.js';

export function newRun(rng, deck){
  return { hp:RUN.maxHp, maxHp:RUN.maxHp, gold:RUN.startGold, floor:1, deck:[...deck],
    relics:[], stats:{kills:0,cardsPlayed:0,damageDealt:0,turns:0} };
}
export function startCombat(run, rng, kind='battle'){
  const groups=ENCOUNTERS[kind]||ENCOUNTERS.battle;
  const group=groups[Math.floor(rng()*groups.length)];
  const c={ kind, enemies:group.map(id=>spawnEnemy(id,rng,run.floor)),
    drawPile:shuffle(run.deck,rng), hand:[], discard:[], exhaust:[],
    energy:0, maxEnergy:RUN.energy+(run.relics.includes('wick')?1:0),
    block:run.relics.includes('boots')?8:0, strength:run.relics.includes('lens')?1:0,
    weak:0, vulnerable:0, turn:0, over:false, won:false, log:'', floaters:[] };
  startTurn(run,c,rng);
  return c;
}
export function drawCards(c,n,rng){
  for(let i=0;i<n;i++){
    if(c.hand.length>=10) return;
    if(!c.drawPile.length){ if(!c.discard.length) return; c.drawPile=shuffle(c.discard,rng); c.discard=[]; }
    c.hand.push(c.drawPile.pop());
  }
}
export function startTurn(run,c,rng){
  c.turn++; run.stats.turns++;
  c.energy=c.maxEnergy; c.block=0;
  if(c.weak>0)c.weak--; if(c.vulnerable>0)c.vulnerable--;
  drawCards(c, RUN.handSize + (c.turn===1&&run.relics.includes('shell')?1:0), rng);
}
export function damageEnemy(run,c,e,amount){
  let dmg=amount;
  if(e.vulnerable>0) dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(e.block,dmg); e.block-=blocked; dmg-=blocked;
  e.hp-=dmg; e.flash=1; run.stats.damageDealt+=dmg;
  c.floaters.push({x:0,y:0,text:dmg>0?'-'+dmg:'BLOCKED',color:dmg>0?'#ffdf8a':'#9fd8e8',enemy:e,t:0});
  if(e.hp<=0 && !e.dead){ e.dead=true; run.stats.kills++; }
  return dmg;
}
export function damagePlayer(run,c,amount){
  let dmg=amount;
  if(c.vulnerable>0) dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(c.block,dmg); c.block-=blocked; dmg-=blocked;
  run.hp-=dmg;
  c.floaters.push({x:0,y:0,text:dmg>0?'-'+dmg+' HP':'BLOCKED',color:dmg>0?'#ff8a80':'#9fd8e8',player:true,t:0});
  return dmg;
}
export function canPlay(c,card){ return !c.over && c.energy>=cardDef(card).cost; }
// Play hand[index] at enemies[targetIndex] (target ignored for non-attack cards). Returns ok.
export function playCard(run,c,index,targetIndex,rng){
  const card=c.hand[index]; if(!card||!canPlay(c,card)) return false;
  const d=cardDef(card);
  const targets = d.aoe ? c.enemies.filter(e=>!e.dead)
    : (d.dmg||d.poison||d.vulnerable) ? [c.enemies[targetIndex]].filter(e=>e&&!e.dead) : [];
  if((d.dmg||d.poison) && !d.aoe && !targets.length) return false;
  c.energy-=d.cost; c.hand.splice(index,1); run.stats.cardsPlayed++;
  if(d.block) c.block+=d.block;
  if(d.heal) run.hp=Math.min(run.maxHp,run.hp+d.heal);
  if(d.energy) c.energy+=d.energy;
  if(d.strength) c.strength+=d.strength;
  for(const e of targets){
    const hits=d.hits||1;
    if(d.dmg) for(let h=0;h<hits;h++){ let amt=d.dmg+c.strength; if(c.weak>0)amt=Math.floor(amt*0.75); damageEnemy(run,c,e,amt); }
    if(d.poison) e.poison+=d.poison;
    if(d.vulnerable) e.vulnerable+=d.vulnerable;
  }
  if(d.weak) for(const e of c.enemies) if(!e.dead) e.weak+=d.weak;
  if(d.draw) drawCards(c,d.draw,rng);
  (d.exhaust?c.exhaust:c.discard).push(card);
  c.log='Played '+d.name;
  if(c.enemies.every(e=>e.dead)){ c.over=true; c.won=true; }
  return true;
}
// End player turn: discard hand, resolve each living enemy's intent, then a fresh turn.
export function endTurn(run,c,rng){
  if(c.over) return;
  c.discard.push(...c.hand); c.hand=[];
  for(const e of c.enemies){
    if(e.dead) continue;
    if(e.poison>0){ e.hp-=e.poison; e.flash=1; c.floaters.push({text:'POISON -'+e.poison,color:'#8fe388',enemy:e,t:0,x:0,y:0});
      e.poison--; if(e.hp<=0){e.dead=true;run.stats.kills++;continue;} }
    e.block=0;
    const m=currentIntent(e);
    if(m.kind==='attack'){ const hits=m.hits||1;
      for(let h=0;h<hits;h++){ let amt=m.value+e.strength; if(e.weak>0)amt=Math.floor(amt*0.75); damagePlayer(run,c,amt); } }
    else if(m.kind==='defend') e.block+=m.value;
    else if(m.kind==='buff') e.strength+=m.value;
    else if(m.kind==='debuff') c.weak+=m.value;
    if(e.weak>0)e.weak--; if(e.vulnerable>0)e.vulnerable--;
    advanceIntent(e);
  }
  if(c.enemies.every(e=>e.dead)){ c.over=true; c.won=true; return; }
  if(run.hp<=0){ run.hp=0; c.over=true; c.won=false; return; }
  startTurn(run,c,rng);
}
export function battleGold(run,c,rng){
  const base=c.kind==='boss'?120:c.kind==='elite'?55:28;
  return Math.round((base+Math.floor(rng()*18))*(run.relics.includes('coin')?1.4:1));
}
export { currentIntent };

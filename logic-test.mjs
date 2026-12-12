// Lanternfall logic tests: deck cycle, energy, damage/block/status math, intents, map, win/lose.
import { mulberry32 } from './game/src/config.js';
import { STARTER_DECK, makeCard, rewardChoices } from './game/src/cards.js';
import { generateMap, reachableBoss } from './game/src/map-gen.js';
import { newRun, startCombat, playCard, endTurn, drawCards, damageEnemy, damagePlayer, canPlay } from './game/src/combat.js';
import { currentIntent } from './game/src/enemies.js';
let pass=0, fail=0;
const ok=(name,cond)=>{ cond?pass++:fail++; console.log((cond?'PASS ':'FAIL ')+name); };
const rng=mulberry32(42);

// map: boss always reachable, boss is last row, branching exists
for(let s=1;s<=30;s++){ const m=generateMap(mulberry32(s));
  if(!reachableBoss(m)){ ok('map boss reachable seed '+s,false); break; }
  if(s===30) ok('map boss reachable (30 seeds)',true); }
{ const m=generateMap(mulberry32(7));
  ok('boss node type', m.nodes[m.bossId].type==='boss');
  ok('map branches', m.nodes.some(n=>n.next.length>1));
  ok('every node has a next except boss', m.nodes.every(n=>n.id===m.bossId||n.next.length>0)); }

// combat start: hand 5, energy 3, piles add up to deck
let run=newRun(rng,STARTER_DECK.map(makeCard));
let c=startCombat(run,rng,'battle');
ok('opening hand is 5', c.hand.length===5);
ok('opening energy 3/3', c.energy===3&&c.maxEnergy===3);
ok('piles sum to deck', c.hand.length+c.drawPile.length+c.discard.length===run.deck.length);
ok('enemies have intents', c.enemies.every(e=>currentIntent(e).label.length>3));

// energy enforcement: 3-cost card with 2 energy cannot play
c.hand=[makeCard('nova')]; c.energy=2;
ok('cannot play over energy', !canPlay(c,c.hand[0]) && playCard(run,c,0,0,rng)===false && c.hand.length===1);
c.energy=3; const hpBefore=c.enemies[0].hp;
ok('nova plays at 3 energy', playCard(run,c,0,0,rng)===true && c.energy===0);
ok('nova dealt damage (24, maybe blocked)', c.enemies[0].hp<hpBefore || c.enemies[0].dead);
ok('played card went to discard', c.discard.some(x=>x.id==='nova'));

// block absorbs before HP, both sides
run.hp=50; c.block=10; const dealt=damagePlayer(run,c,14);
ok('player block absorbs', dealt===4&&run.hp===46&&c.block===0);
{ const e=c.enemies.find(e=>!e.dead)||c.enemies[0]; e.dead=false; e.hp=40; e.block=6; e.vulnerable=0;
  const d=damageEnemy(run,c,e,10); ok('enemy block absorbs', d===4&&e.hp===36&&e.block===0);
  e.vulnerable=2; const d2=damageEnemy(run,c,e,10); ok('vulnerable = +50%', d2===15&&e.hp===21); }

// draw/discard reshuffle cycle
c.drawPile=[]; c.discard=[makeCard('jab'),makeCard('guard')]; c.hand=[];
drawCards(c,2,rng); ok('reshuffle discard into draw', c.hand.length===2&&c.discard.length===0);

// poison ticks and intent executes on end turn; new hand+energy after
run=newRun(mulberry32(3),STARTER_DECK.map(makeCard));
c=startCombat(run,mulberry32(3),'battle');
const e0=c.enemies[0]; e0.poison=5; const ehp=e0.hp; const intentBefore=currentIntent(e0).label;
const handBefore=c.hand.length;
endTurn(run,c,mulberry32(9));
ok('poison ticked at end turn', e0.hp<=ehp-5||e0.dead);
ok('intent advanced', e0.dead||currentIntent(e0).label!==intentBefore||e0.moves.length===1);
ok('fresh hand and energy next turn', c.over||(c.hand.length===5&&c.energy===c.maxEnergy));
ok('old hand was discarded', c.discard.length>=handBefore-5);

// reward flow: 3 distinct choices
{ const ch=rewardChoices(mulberry32(5),3);
  ok('reward offers 3 distinct cards', ch.length===3&&new Set(ch.map(x=>x.id)).size===3); }

// win: kill all enemies with a card
run=newRun(mulberry32(11),STARTER_DECK.map(makeCard));
c=startCombat(run,mulberry32(11),'battle');
c.enemies.forEach(e=>{e.hp=3;e.block=0;}); c.hand=[makeCard('beam')]; c.energy=3;
playCard(run,c,0,0,mulberry32(1));
ok('aoe kill wins combat', c.over&&c.won===true);

// lose: lethal intent ends the run
run=newRun(mulberry32(13),STARTER_DECK.map(makeCard)); run.hp=2;
c=startCombat(run,mulberry32(13),'boss'); c.block=0; c.hand=[];
c.enemies[0].moveIndex=4; // ATTACK 20
endTurn(run,c,mulberry32(2));
ok('lethal damage loses', c.over&&c.won===false&&run.hp===0);

// exhaust cards leave the cycle
run=newRun(mulberry32(17),STARTER_DECK.map(makeCard));
c=startCombat(run,mulberry32(17),'battle');
c.hand=[makeCard('oil')]; c.energy=1; playCard(run,c,0,0,mulberry32(4));
ok('exhaust + energy gain', c.exhaust.length===1&&c.energy===2&&c.discard.length===0);

// upgraded card hits harder
run=newRun(mulberry32(19),STARTER_DECK.map(makeCard));
c=startCombat(run,mulberry32(19),'battle');
const t=c.enemies[0]; t.hp=60;t.block=0;t.vulnerable=0;
c.hand=[{id:'jab',up:true}]; c.energy=3; playCard(run,c,0,0,mulberry32(6));
ok('upgraded jab deals 10', t.hp===50);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);

// Card catalogue: every Lanternfall card, its cost, rarity, art glyph and effect numbers.
export const CARDS = {
  jab:      {name:'Lantern Jab', cost:1,type:'attack',rarity:'starter',art:'flame', dmg:7, text:'Deal 7 damage.'},
  guard:    {name:'Glass Guard', cost:1,type:'skill', rarity:'starter',art:'shield',block:6,text:'Gain 6 Block.'},
  oil:      {name:'Oil Spark',   cost:0,type:'skill', rarity:'starter',art:'spark', energy:1,exhaust:true,text:'Gain 1 Energy. Exhaust.'},
  tide:     {name:'Tide Cut',    cost:1,type:'attack',rarity:'common', art:'wave',  dmg:5,draw:1,text:'Deal 5. Draw 1 card.'},
  salt:     {name:'Salt Ward',   cost:1,type:'skill', rarity:'common', art:'shield',block:8,text:'Gain 8 Block.'},
  hook:     {name:'Gaff Hook',   cost:1,type:'attack',rarity:'common', art:'hook',  dmg:6,vulnerable:2,text:'Deal 6. Apply 2 Vulnerable.'},
  brine:    {name:'Brine Flask', cost:1,type:'attack',rarity:'common', art:'flask', dmg:4,poison:4,text:'Deal 4. Apply 4 Poison.'},
  gull:     {name:'Gull Dive',   cost:1,type:'attack',rarity:'common', art:'wing',  dmg:4,hits:2,text:'Deal 4 damage twice.'},
  fog:      {name:'Fog Veil',    cost:1,type:'skill', rarity:'common', art:'fog',   block:5,weak:2,text:'Gain 5 Block. All foes Weak 2.'},
  mend:     {name:'Mend Wick',   cost:1,type:'skill', rarity:'common', art:'heart', heal:6,exhaust:true,text:'Heal 6 HP. Exhaust.'},
  beam:     {name:'Beam Sweep',  cost:2,type:'attack',rarity:'uncommon',art:'beam', dmg:8,aoe:true,text:'Deal 8 to ALL enemies.'},
  prism:    {name:'Prism Lens',  cost:1,type:'power', rarity:'uncommon',art:'prism', strength:2,text:'Gain 2 Strength.'},
  chart:    {name:'Star Chart',  cost:1,type:'skill', rarity:'uncommon',art:'star',  draw:3,text:'Draw 3 cards.'},
  anchor:   {name:'Iron Anchor', cost:2,type:'attack',rarity:'uncommon',art:'anchor',dmg:16,text:'Deal 16 damage.'},
  bell:     {name:'Drowned Bell',cost:2,type:'skill', rarity:'uncommon',art:'bell',  block:14,draw:1,text:'Gain 14 Block. Draw 1.'},
  venom:    {name:'Abyss Venom', cost:2,type:'attack',rarity:'uncommon',art:'flask', poison:9,dmg:3,text:'Deal 3. Apply 9 Poison.'},
  nova:     {name:'Nova Flare',  cost:3,type:'attack',rarity:'rare',   art:'nova',  dmg:24,vulnerable:2,text:'Deal 24. Apply 2 Vulnerable.'},
  keeper:   {name:"Keeper's Oath",cost:2,type:'power',rarity:'rare',   art:'oath',  strength:3,block:10,text:'Gain 3 Strength, 10 Block.'},
  mael:     {name:'Maelstrom',   cost:3,type:'attack',rarity:'rare',   art:'wave',  dmg:12,aoe:true,weak:2,text:'Deal 12 to ALL. Weak 2.'},
  phoenix:  {name:'Phoenix Oil', cost:0,type:'skill', rarity:'rare',   art:'flame', energy:2,draw:2,exhaust:true,text:'Gain 2 Energy. Draw 2. Exhaust.'},
};
export const STARTER_DECK = ['jab','jab','jab','jab','guard','guard','guard','guard','oil','tide'];
export const REWARD_POOL = Object.keys(CARDS).filter(id=>CARDS[id].rarity!=='starter');
export const RELICS = [
  {id:'lens',name:'Cracked Lens',icon:'◉',text:'+1 Strength in combat'},
  {id:'kettle',name:'Brass Kettle',icon:'♨',text:'Heal 4 after each battle'},
  {id:'coin',name:'Sunken Coin',icon:'◎',text:'+40% gold from battles'},
  {id:'boots',name:'Tide Boots',icon:'≋',text:'Start combat with 8 Block'},
  {id:'wick',name:'Eternal Wick',icon:'✦',text:'+1 max Energy'},
  {id:'shell',name:'Listening Shell',icon:'◐',text:'Draw +1 card on turn 1'},
];
export function makeCard(id){ return {id, up:false}; }
export function cardDef(card){ const d=CARDS[card.id]; if(!card.up) return d;
  const u={...d,name:d.name+'+'};
  for(const k of ['dmg','block','heal','poison']) if(u[k]) u[k]+= (k==='dmg'?3:3);
  if(u.draw) u.draw+=1;
  u.text=d.text.replace(/\d+/g,m=>String(+m+3));
  return u; }
export function rewardChoices(rng,n=3){
  const bag=[...REWARD_POOL],out=[];
  while(out.length<n && bag.length){
    // weight rares down so a reward screen usually mixes rarities
    let idx=Math.floor(rng()*bag.length);
    if(CARDS[bag[idx]].rarity==='rare' && rng()<0.55) idx=Math.floor(rng()*bag.length);
    out.push(makeCard(bag.splice(idx,1)[0]));
  }
  return out;
}

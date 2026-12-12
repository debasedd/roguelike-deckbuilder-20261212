// Enemy bestiary: drowned things that climb the lighthouse, each with a readable intent cycle.
export const ENEMIES = {
  moth:  {name:'Cinder Moth', hp:26, kind:'moth',  color:'#ef7fae', moves:[
    {kind:'attack',value:7,label:'ATTACK 7'},{kind:'attack',value:9,label:'ATTACK 9'},{kind:'buff',value:2,label:'BUFF +2 STR'}]},
  eel:   {name:'Glass Eel', hp:34, kind:'eel', color:'#39c2b0', moves:[
    {kind:'attack',value:6,hits:2,label:'ATTACK 6×2'},{kind:'defend',value:9,label:'DEFEND +9'},{kind:'attack',value:11,label:'ATTACK 11'}]},
  crab:  {name:'Bell Crab', hp:44, kind:'crab', color:'#f2b64f', moves:[
    {kind:'defend',value:12,label:'DEFEND +12'},{kind:'attack',value:12,label:'ATTACK 12'},{kind:'attack',value:8,label:'ATTACK 8'}]},
  wraith:{name:'Fog Wraith', hp:38, kind:'wraith', color:'#9a7bff', moves:[
    {kind:'debuff',value:2,label:'HEX: WEAK 2'},{kind:'attack',value:13,label:'ATTACK 13'},{kind:'attack',value:8,label:'ATTACK 8'}]},
  hound: {name:'Reef Hound', hp:30, kind:'hound', color:'#62c370', moves:[
    {kind:'attack',value:8,label:'ATTACK 8'},{kind:'attack',value:5,hits:3,label:'ATTACK 5×3'},{kind:'buff',value:2,label:'BUFF +2 STR'}]},
  keeper:{name:'THE DROWNED KEEPER', hp:128, kind:'boss', color:'#e4574f', moves:[
    {kind:'attack',value:14,label:'ATTACK 14'},{kind:'defend',value:16,label:'DEFEND +16'},
    {kind:'attack',value:8,hits:2,label:'ATTACK 8×2'},{kind:'buff',value:3,label:'BUFF +3 STR'},
    {kind:'attack',value:20,label:'ATTACK 20'}]},
};
export const ENCOUNTERS = {
  battle:[['moth','eel'],['hound','moth'],['eel','crab'],['wraith','moth'],['hound','eel','moth']],
  elite:[['crab','wraith'],['wraith','hound','eel']],
  boss:[['keeper','moth']],
};
export function spawnEnemy(id,rng,floor=1){
  const d=ENEMIES[id], hp=Math.round(d.hp*(1+Math.max(0,floor-1)*0.06));
  return {id,name:d.name,kind:d.kind,color:d.color,hp,maxHp:hp,block:0,strength:0,
    poison:0,weak:0,vulnerable:0,moveIndex:Math.floor(rng()*d.moves.length),moves:d.moves,flash:0};
}
export function currentIntent(e){ return e.moves[e.moveIndex % e.moves.length]; }
export function advanceIntent(e){ e.moveIndex=(e.moveIndex+1)%e.moves.length; }

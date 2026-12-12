// Run map generation: a branching tower of rooms that always ends at the boss.
import { RUN } from './config.js';
export const NODE_LABEL = {start:'START',battle:'BATTLE',elite:'ELITE',rest:'REST',shop:'SHOP',event:'EVENT',boss:'BOSS'};
export const NODE_ICON = {start:'⚓',battle:'⚔',elite:'♛',rest:'☾',shop:'◈',event:'?',boss:'☠'};
// Rows 0..RUN.floors-1 bottom→top; row 0 is the dock, the last row is the boss alone.
export function generateMap(rng){
  const rows=[];
  for(let r=0;r<RUN.floors;r++){
    if(r===0) rows.push([{row:r,col:1,type:'start'}]);
    else if(r===RUN.floors-1) rows.push([{row:r,col:1,type:'boss'}]);
    else{
      const n=3, row=[];
      for(let c=0;c<n;c++){
        let type='battle'; const roll=rng();
        if(r===RUN.floors-2) type = c===1?'rest':(roll<0.5?'elite':'battle');
        else if(roll<0.14) type='elite'; else if(roll<0.30) type='rest';
        else if(roll<0.44) type='shop'; else if(roll<0.58) type='event';
        row.push({row:r,col:c,type});
      }
      rows.push(row);
    }
  }
  const nodes=[];
  rows.forEach(row=>row.forEach((n,i)=>{ n.id=nodes.length; n.next=[]; n.done=false; n.x=0; n.y=0; nodes.push(n); }));
  for(let r=0;r<rows.length-1;r++){
    for(const n of rows[r]){
      const targets=rows[r+1].filter(m=>Math.abs(m.col-n.col)<=1);
      const pick=targets.length?targets:[rows[r+1][0]];
      // connect to the nearest column, plus a second branch sometimes
      pick.sort((a,b)=>Math.abs(a.col-n.col)-Math.abs(b.col-n.col));
      n.next.push(pick[0].id);
      if(pick[1] && rng()<0.55) n.next.push(pick[1].id);
    }
    // guarantee every node above is reachable from below
    for(const m of rows[r+1]) if(!rows[r].some(n=>n.next.includes(m.id))){
      const src=[...rows[r]].sort((a,b)=>Math.abs(a.col-m.col)-Math.abs(b.col-m.col))[0];
      src.next.push(m.id);
    }
  }
  return {rows,nodes,startId:rows[0][0].id,bossId:rows[rows.length-1][0].id};
}
export function reachableBoss(map){
  const seen=new Set(), stack=[map.startId];
  while(stack.length){ const id=stack.pop(); if(seen.has(id)) continue; seen.add(id);
    for(const nx of map.nodes[id].next) stack.push(nx); }
  return seen.has(map.bossId);
}
export function layoutMap(map){
  for(const n of map.nodes){
    const rowCount=map.rows[n.row].length;
    n.x = rowCount===1 ? 640 : 460 + n.col*180;
    n.y = 692 - n.row*66;
  }
  return map;
}

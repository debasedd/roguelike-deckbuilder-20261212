// Map scene: the branching tower of rooms, from the dock to the Drowned Keeper.
import { PALETTE as P } from './config.js';
import { backdrop, drawHud, rr, text } from './hud.js';
import { NODE_LABEL, NODE_ICON } from './map-gen.js';
const TYPE_COLOR={start:'#39c2b0',battle:'#e4574f',elite:'#9a7bff',rest:'#62c370',shop:'#f2b64f',event:'#ef7fae',boss:'#ff2e2e'};
export function renderMap(ctx,run,map,currentId,t){
  backdrop(ctx,t);
  drawHud(ctx,run,'CHOOSE A ROOM');
  text(ctx,'THE DROWNED STAIR — map of rooms',640,78,32,P.paper);
  // subtitle sits clear above the boss node (centre y=164, r=34, top edge y=130)
  text(ctx,'Every road climbs to the boss. Pick a glowing room; the run ends at the top.',640,106,17,P.dim,'center','normal');
  const cur=map.nodes[currentId];
  // tower silhouette behind nodes
  ctx.fillStyle='rgba(20,27,61,.72)';rr(ctx,372,138,536,606,26);ctx.fill();
  ctx.strokeStyle='rgba(242,182,79,.4)';ctx.lineWidth=2;rr(ctx,372,138,536,606,26);ctx.stroke();
  // edges
  for(const n of map.nodes)for(const nx of n.next){
    const m=map.nodes[nx], onPath=n.done&&m.done, open=n.id===currentId;
    ctx.strokeStyle=open?'#ffdf8a':onPath?'#62c370':'rgba(159,216,232,.38)';
    ctx.lineWidth=open?4.5:onPath?3.5:2.5;ctx.setLineDash(open?[]:[6,7]);
    ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.quadraticCurveTo((n.x+m.x)/2,(n.y+m.y)/2-8,m.x,m.y);ctx.stroke();ctx.setLineDash([]);
  }
  for(const n of map.nodes){
    const isCur=n.id===currentId, isNext=cur.next.includes(n.id), r=n.type==='boss'?34:26;
    if(isNext){const pulse=6+Math.sin(t/220)*3;ctx.strokeStyle='rgba(255,223,138,.85)';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(n.x,n.y,r+pulse,0,7);ctx.stroke();}
    ctx.fillStyle=n.done?'#2c5c3a':TYPE_COLOR[n.type];
    ctx.beginPath();ctx.arc(n.x,n.y,r,0,7);ctx.fill();
    ctx.strokeStyle=isCur?'#ffffff':'#0b1026';ctx.lineWidth=isCur?5:3;ctx.stroke();
    text(ctx,n.done?'✓':NODE_ICON[n.type],n.x,n.y+1,n.type==='boss'?34:27,'#ffffff');
    // boss label goes beside its node: above it would land on the subtitle line
    if(n.type==='boss')text(ctx,NODE_LABEL[n.type],n.x+r+12,n.y,15,'#ff8a80','left');
    else text(ctx,NODE_LABEL[n.type],n.x,n.y+r+11,14,n.done?'#8fe388':isNext?'#ffdf8a':P.dim);
    if(isCur)text(ctx,'YOU ▸',n.x-r-14,n.y,16,'#ffffff','right');
  }
  // legend
  const items=[['⚔ BATTLE','#e4574f'],['♛ ELITE = relic','#9a7bff'],['☾ REST heal/upgrade','#62c370'],
    ['◈ SHOP','#f2b64f'],['? EVENT','#ef7fae'],['☠ BOSS ends the run','#ff2e2e']];
  items.forEach(([s,col],i)=>text(ctx,s,950,250+i*52,19,col,'left'));
  text(ctx,'HP '+run.hp+'/'+run.maxHp+' · gold '+run.gold,950,600,19,P.paper,'left');
  text(ctx,'Deck: '+run.deck.length+' cards',950,632,19,P.paper,'left');
  text(ctx,'Relics: '+(run.relics.length||'none yet'),950,664,19,P.paper,'left');
}

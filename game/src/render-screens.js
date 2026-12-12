// Title, reward, rest, shop, event and run-end screens.
import { PALETTE as P } from './config.js';
import { backdrop, drawHud, drawCard, drawLighthouse, rr, text, button, wrap } from './hud.js';
import { RELICS } from './cards.js';

export function renderTitle(ctx,t){
  backdrop(ctx,t);
  text(ctx,'LANTERNFALL',640,150,104,'#ffdf8a');
  text(ctx,'Keeper of the Drowned Light',640,222,34,P.foam,'center','normal');
  wrap(ctx,'A roguelike deckbuilder: climb the flooded lighthouse, build your deck room by room, read every enemy intent, and relight the lamp — or drown trying.',640,278,820,22,P.paper,30);
  // preview hand
  const preview=[{id:'jab'},{id:'beam'},{id:'nova'},{id:'guard'},{id:'phoenix'}];
  preview.forEach((c,i)=>drawCard(ctx,c,470+i*140,520+Math.abs(i-2)*12,132,{rot:(i-2)*0.06}));
  button(ctx,640,700,340,66,'▶  BEGIN THE CLIMB','#b3541e',28);
  text(ctx,'Click cards to play · read INTENT banners · 3 Energy a turn · M mute · P pause',640,756,18,P.dim,'center','normal');
}
export function renderReward(ctx,run,choices,gold,t){
  backdrop(ctx,t);drawHud(ctx,run,'VICTORY');
  text(ctx,'ROOM CLEARED!',640,130,52,'#8fe388');
  text(ctx,'+'+gold+' gold   ·   Choose 1 card to add to your deck ('+run.deck.length+' cards)',640,182,24,P.amber);
  choices.forEach((c,i)=>drawCard(ctx,c,340+i*300,420,210,{lift:true}));
  button(ctx,640,700,260,56,'SKIP CARD','#33406e',22);
  text(ctx,'A leaner deck draws its best cards more often. Skipping is a real choice.',640,748,17,P.dim,'center','normal');
}
export function renderRest(ctx,run,t){
  backdrop(ctx,t);drawHud(ctx,run,'REST');
  text(ctx,'☾  THE LAMP ROOM',640,150,48,P.foam);
  text(ctx,'The flame steadies. Choose one:',640,206,24,P.paper);
  panel(ctx,430,430,'REST','Heal 22 HP\n('+run.hp+' → '+Math.min(run.maxHp,run.hp+22)+')','#2c5c3a');
  panel(ctx,850,430,'SMITH','Upgrade a random\ncard in your deck','#6e5410');
}
export function renderShop(ctx,run,stock,t){
  backdrop(ctx,t);drawHud(ctx,run,'SHOP');
  text(ctx,'◈  THE WRECK MERCHANT',640,124,46,P.amber);
  text(ctx,'“Cards from sunken ships, keeper. Gold only.”   You have '+run.gold+' gold.',640,172,22,P.paper);
  stock.forEach((s,i)=>{ drawCard(ctx,s.card,340+i*300,410,200,{dim:s.sold||run.gold<s.price});
    text(ctx,s.sold?'SOLD':'◈ '+s.price+' gold',340+i*300,586,24,s.sold?P.dim:P.amber); });
  button(ctx,640,700,300,56,'LEAVE SHOP ▸','#33406e',22);
}
export function renderEvent(ctx,run,t){
  backdrop(ctx,t);drawHud(ctx,run,'EVENT');
  text(ctx,'?  A VOICE IN THE FOG',640,150,48,'#ef7fae');
  wrap(ctx,'Something below the stairs offers a trade: your blood for a relic of the old keepers. The fog waits for your answer.',640,230,800,23,P.paper,32);
  panel(ctx,430,460,'ACCEPT','Lose 8 HP,\ngain a random relic','#6e2a4a');
  panel(ctx,850,460,'REFUSE','Walk on,\ngain 30 gold','#33406e');
}
function panel(ctx,x,y,title,body,fill){
  ctx.fillStyle=fill;rr(ctx,x-170,y-130,340,260,20);ctx.fill();
  ctx.strokeStyle='#ffdf8a';ctx.lineWidth=3;rr(ctx,x-170,y-130,340,260,20);ctx.stroke();
  text(ctx,title,x,y-76,38,'#ffffff');
  body.split('\n').forEach((line,i)=>text(ctx,line,x,y-6+i*38,25,P.paper,'center','normal'));
}
export function renderEnd(ctx,run,won,t){
  backdrop(ctx,t);
  text(ctx,won?'THE LIGHT BURNS AGAIN':'THE LIGHT GOES OUT',640,170,64,won?'#ffdf8a':'#ff8a80');
  text(ctx,won?'You defeated the Drowned Keeper and relit the lamp. The ships turn for home.'
              :'The tide takes another keeper. The deck reshuffles; the stair remains.',640,238,23,P.paper,'center','normal');
  const rows=[['Floors climbed',run.floor+' / 9'],['Enemies defeated',run.stats.kills],
    ['Cards played',run.stats.cardsPlayed],['Damage dealt',run.stats.damageDealt],
    ['Final deck size',run.deck.length+' cards'],['Relics held',run.relics.length],
    ['Gold',run.gold]];
  ctx.fillStyle='rgba(8,12,32,.82)';rr(ctx,440,290,400,330,18);ctx.fill();
  ctx.strokeStyle=P.gold;ctx.lineWidth=2.5;rr(ctx,440,290,400,330,18);ctx.stroke();
  rows.forEach(([k,v],i)=>{text(ctx,k,480,330+i*42,21,P.dim,'left','normal');text(ctx,String(v),800,330+i*42,22,P.paper,'right');});
  button(ctx,640,700,360,64,'↻  NEW RUN  (R)','#b3541e',26);
}
export function relicName(id){const r=RELICS.find(r=>r.id===id);return r?r.name:id;}

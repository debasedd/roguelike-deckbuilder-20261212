// Lanternfall — layout, palette and run constants for the drowned-light deckbuilder.
export const W = 1280, H = 800;
export const PALETTE = {
  ink:'#0b1026', deep:'#141b3d', sea:'#173a5e', foam:'#9fd8e8', gold:'#f2b64f',
  amber:'#ffcf7a', paper:'#f6ead2', red:'#e4574f', green:'#62c370', violet:'#9a7bff',
  teal:'#39c2b0', pink:'#ef7fae', dim:'#8fa3c7', white:'#ffffff',
};
export const RUN = { maxHp:72, startGold:99, energy:3, handSize:5, floors:9 };
export function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function shuffle(arr,rng){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

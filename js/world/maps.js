'use strict';
// ─────────────────────────────────────────────────────────────
// maps.js — registries for maps, objects and quests, plus route finding
// between maps (used by the guide arrow, fast travel and the test bot).
// See docs/ENGINE.md for every field.
// ─────────────────────────────────────────────────────────────
const MAPS=Object.create(null),OBJ={},QUESTS={},QUEST_ORDER=[];
function defMap(id,d){d.id=id;d.objects=d.objects||[];d.npcs=d.npcs||[];d.exits=d.exits||[];d.triggers=d.triggers||[];
  d.gates=d.gates||{};d.enter=[];if(d.onEnter)d.enter.push({run:d.onEnter});
  /* everything that wants to happen on arrival, in order */
  d.onEnter=async s=>{for(const h of d.enter)if((!h.once||!G.flags[h.once])&&cond(h.if)){await h.run(s);if(h.once)setFlag(h.once);if(World.map!==d)return;}};
  MAPS[id]=d;Terrain.build(d);return d;}
/** Later chapters add to an existing map: extendMap('mosswick',{npcs,objects,exits,triggers,enter:{if,once,run}}) */
function extendMap(id,d){const m=MAPS[id];if(!m){console.warn('extendMap: no map',id);return;}for(const k of['npcs','objects','exits','triggers'])if(d[k])m[k].push(...d[k]);if(d.enter)m.enter.push(...(Array.isArray(d.enter)?d.enter:[d.enter]));if(d.gates)Object.assign(m.gates,d.gates);m._ex=null;}
/** Arrival tile: [x,y], or the name of a gate on that map */
function arrival(id,at){const m=MAPS[id];if(typeof at==='string'){const g=m.gates[at];if(!g){console.warn(`no gate "${at}" on ${id}`);return m.start;}return g;}return at||m.start;}
/** defObj('house',{w,h, size:[pxw,pxh], art(p,o,seed), frames, fps, solid, light, ...}) */
function defObj(id,d){d.id=id;OBJ[id]=d;return d;}
/** Ordered main-story steps. defQuest('findClyde',{text,map,at:[x,y]|npcId,hint}) */
function defQuest(id,d){d.id=id;d.order=QUEST_ORDER.length;QUESTS[id]=d;QUEST_ORDER.push(id);return d;}
/** Has the story reached (or passed) this quest step? */
const questReached=id=>G.quest&&QUESTS[id]&&QUESTS[G.quest]?QUESTS[G.quest].order>=QUESTS[id].order:!!(G.flags.gameDone);
const questPast=id=>G.quest&&QUESTS[id]&&QUESTS[G.quest]?QUESTS[G.quest].order>QUESTS[id].order:!!(G.flags.gameDone);
/** Evaluate a condition: undefined → true, function → fn(), 'flag' → flag set, '!flag' → not set */
function cond(c){if(c===undefined||c===null)return true;if(typeof c==='function')return !!c();if(typeof c==='string')return c[0]==='!'?!G.flags[c.slice(1)]:!!G.flags[c];return !!c;}
/** Every exit of a map, including doors on objects: [{x,y,w,h,to,at,dir,need,no,if}] */
function exitsOf(m){if(m._ex)return m._ex;const r=m.exits.map(e=>Object.assign({w:1,h:1},e));for(const o of m.objects){const d=o[3]&&o[3].door;if(!d)continue;const def=OBJ[o[0]];const dx=d.dx!==undefined?d.dx:(def&&def.doorX!==undefined?def.doorX:Math.floor(((def&&def.w)||1)/2));const fh=(def&&def.h)||1;r.push(Object.assign({w:1,h:1,isDoor:true},d,{x:o[1]+dx,y:o[2]+fh-1,if:d.if||o[3].if}));}m._ex=r;return r;}
/** Shortest list of exits from map a to map b using only exits that are open now. */
function routeMaps(a,b,all){if(a===b)return[];const q=[[a,[]]],seen=new Set([a]);while(q.length){const[id,path]=q.shift();const m=MAPS[id];if(!m)continue;for(const e of exitsOf(m)){if(!e.to||seen.has(e.to)||!MAPS[e.to])continue;if(!all&&(!cond(e.if)||!cond(e.need)))continue;const p=[...path,e];if(e.to===b)return p;seen.add(e.to);q.push([e.to,p]);}}return null;}
/** Something lying on the ground to pick up: ['pickup',x,y,{item:{id:'berry',n:2,flag:'it_x'},if:'!it_x'}] — draws that item's icon in a little leaf nest. */
defObj('pickup',{w:1,h:1,draw(g,x,y,t,o){const it=o.o.item||{},im=ItemArt.get(it.id||'shinyrock'),b=Math.sin(t*.08+o.seed)*1;g.fillStyle='rgba(20,16,50,.25)';g.beginPath();g.ellipse(x+8,y-3,6,2.4,0,0,7);g.fill();g.drawImage(im,x+1,Math.round(y-17+b),14,14);if((t+o.seed)%90<12){g.fillStyle='#fff';const k=(t+o.seed)%90<6?1:2;g.fillRect(x+12,y-15,1,k*2);g.fillRect(x+12-k+1,y-15+k-1,k*2-1,1);}}});

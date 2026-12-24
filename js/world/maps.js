'use strict';
// ─────────────────────────────────────────────────────────────
// maps.js — registries for maps, objects and quests, plus route finding
// between maps (used by the guide arrow, fast travel and the test bot).
// See docs/ENGINE.md for every field.
// ─────────────────────────────────────────────────────────────
const MAPS={},OBJ={},QUESTS={},QUEST_ORDER=[];
function defMap(id,d){d.id=id;d.objects=d.objects||[];d.npcs=d.npcs||[];d.exits=d.exits||[];d.triggers=d.triggers||[];MAPS[id]=d;Terrain.build(d);return d;}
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

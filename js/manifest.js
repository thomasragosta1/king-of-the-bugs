'use strict';
// ─────────────────────────────────────────────────────────────
// manifest.js — the load order. Add new files here and nowhere else.
// Plain <script> tags, no build step: open index.html and it runs.
// ─────────────────────────────────────────────────────────────
const VERSION='2.7.0';
const FILES=[
  'core/app','core/util','core/px','core/pack','core/state','core/input','core/ui','core/scenes','core/fx',
  'data/bugs','data/moves','data/items',
  'art/bugart','art/bugs_a','art/bugs_b','art/bugs_c','art/bugs_d','art/bugs_e','art/bugs_f','art/bugs_g','art/chars','art/items_art','art/gifts_art','art/dive_art','art/dive_places','art/dive_guests',
  'world/terrain','world/maps','world/weather','world/world',
  'art/objects_nature','art/objects_village','art/objects_city','art/objects_weird','art/objects_hive_ant','art/objects_cosmos','art/objects_interior',
  'story/dialog','story/reveal','story/script','story/credits','world/finds','world/fishschool','world/fishfight','world/fishing','world/divelife','world/dive','world/divebig','world/divepic','world/diveland','world/divescene','core/test','core/legacy',
  'audio/audio','audio/songs_a','audio/songs_b',
  'battle/rules','battle/movefx','battle/backdrops','battle/scene','battle/ceremony',
  'menus/title','menus/menu','menus/crests','menus/bag','menus/dex','menus/wardrobe','menus/shop','menus/options','menus/fishlog',
  'mini/runner','mini/cicada','mini/strider','mini/sudoku','mini/dungball','mini/dragonfly','mini/flight','mini/sorting',
  'chapters/ch01',
  'chapters/ch02',
  'chapters/ch03',
  'chapters/ch04',
  'chapters/safari',
  'chapters/ch05',
  'chapters/ch06',
  'chapters/ch07',
  'chapters/ch08',
  'chapters/ch08b',
  'chapters/ch09',
  'chapters/ch10',
  'chapters/ch11',
  'chapters/ch12',
  'chapters/ch13',
  'chapters/ch14',
  'chapters/fund',
  'chapters/post',
  'chapters/fishing',
  'chapters/fishing_fights',
  'chapters/fishing_things',
  'chapters/fishing_story',
  'chapters/fishing_folk',
  'chapters/fishing_derby',
  'chapters/finds_moss',
  'chapters/finds_water',
  'chapters/finds_spore',
  'chapters/finds_dust',
  'chapters/finds_city',
  'chapters/finds_deep',
  'chapters/finds_far',
  'chapters/finds_random',
  'core/main',
];
/** A file didn't arrive. Without it things would go missing from the save, so the game doesn't start (js/boot.js) */
function lost(){lost.n=1;document.getElementById('boot').textContent='Part of the game didn\'t load.\nTap to try again.';for(const e of['pointerdown','keydown'])window.addEventListener(e,()=>location.reload(),{once:true});}
(function(){
  // Written synchronously so the files run in order, before the page finishes loading.
  // After each one the bar on the page moves on. Chapters are much the biggest files, so they count for more.
  const weight=f=>f.startsWith('chapters/')?5:1,all=FILES.reduce((n,f)=>n+weight(f),0);let n=0;
  if(location.protocol==='kotb:')document.write('<script src="app-state.js"><\/script>');   // the iPhone app: what is stored on the phone, written at the moment we ask. See docs/APP.md
  for(const f of FILES){n+=weight(f);document.write(`<script src="js/${f}.js?v=${VERSION}" onerror="lost()"><\/script><script>document.getElementById('boot').style.setProperty('--p','${Math.round(n/all*100)}%')<\/script>`);}
  document.write('<script src="js/boot.js?v='+VERSION+'" onerror="lost()"><\/script>');
})();

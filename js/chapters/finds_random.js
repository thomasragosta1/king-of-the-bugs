'use strict';
// ─────────────────────────────────────────────────────────────
// finds_random.js — things that turn up by chance while you walk. See world/finds.js for how they work.
// ─────────────────────────────────────────────────────────────
{
const WILD=['mossywoods','murkypond','hollow','hivemeadow','safaripark'],TOWN=['mosswick','lilyport','sporeham','joadsrest'],OUT=[...WILD,...TOWN];

// ── a snail with somewhere to be ──
defHappening('snail',{maps:OUT,name:'A SNAIL WITH A SUITCASE',pic:'item:backpack',note:'It was moving out. It had been moving out since spring. The suitcase was empty. It said that was the whole idea.',
  run(h){const a=h.spot({min:4,max:7,open:true});if(!a)return false;h.guest({id:'hap_snail',bugSprite:'snail',name:'SNAIL',x:a[0],y:a[1],go:'cross',speed:96,life:3600,talk:async(s,e)=>{
    await s.say(null,["The snail is pulling a very small *suitcase*. It doesn't stop.",'*"Can\'t chat. I\'m moving out."*','You ask where to.','*"There."* It points at a leaf, about as far away as your shoe.']);await h.seen(s,'snail');}});}});

// ── press A while it falls ──
defHappening('fallingstar',{maps:m=>OUT.includes(m.id)||m.id==='high',weight:7,name:'A FALLING STAR',pic:'item:shinyrock',note:'You made a wish. You are not supposed to say what it was, so this page just says: it was a good one.',
  run(h){const y0=20+rnd(30);Sfx('chime',{v:.5});h.show({life:150,draw(g,t,k){const x=250-k*280,y=y0+k*60;for(let i=0;i<14;i++){g.globalAlpha=(1-i/14)*.9;g.fillStyle=i<3?'#fff':'#f8e890';g.fillRect(Math.round(x+i*4),Math.round(y-i*.9),i<3?3:2,i<3?3:1);}g.globalAlpha=1;},
    wish:async s=>{const i=await s.choose(null,'A *falling star!* Quick, make a wish.',['Snacks','A golden bug','More sleep']);await s.read(i===0?'A berry lands on your head.':i===1?'Somewhere far away, something *sparkles*.':"You yawn. That counts.");if(i===0)await s.give('berry',1);if(i===1)G.lure=Math.max(G.lure,120);await h.seen(s,'fallingstar');}});}});

// ── a message in a bottle ──
const BOTTLE=findArt('bottle',16,16,p=>{p.rect(3,8,8,5,c32('#70b8a0'));p.rect(11,9,3,3,c32('#70b8a0'));p.rect(14,9,1,3,c32('#a87848'));p.rect(5,9,4,3,c32('#f8f0d0'));p.rect(4,8,6,1,c32('#c8f0e0'));});
defHappening('bottle',{maps:['murkypond','lilyport'],name:'A MESSAGE IN A BOTTLE',pic:BOTTLE,note:"It said: 'If you are reading this, please put it back. It was not finished.' You put it back.",
  run(h){const a=h.spot({min:3,max:8,ok:(x,y)=>DIRN.some(d=>/water|shallow/.test(World.kind(x+DIRS[d][0],y+DIRS[d][1])||''))});if(!a)return false;const t=h.thing(null,a[0],a[1],{art:BOTTLE,label:'Look',talk:async s=>{
    await s.read(['A *bottle*, with a note inside.','*"If you are reading this, please put it back. It was not finished."*']);h.unthing(t);Sfx('splash');await s.read('You throw it back in. It seems polite.');await h.seen(s,'bottle');}});}});
}

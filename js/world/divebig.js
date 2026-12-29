'use strict';
// ─────────────────────────────────────────────────────────────
// divebig.js — the giant (Dive.make({giant})) and the horseshoe crab (Dive.make({must,boss:true})), as a part of js/world/dive.js.
//   It gets dark, everybody else is suddenly somewhere else, and far below you two eyes open. They come after the crumb.
//   Whoever keeps rolling leaves them behind, after a second. Whoever lets the crumb hang sees them come closer, and closer, and then it has the crumb in its mouth, with everybody who hangs on it.
//   It pulls everything down once, hard. After that it comes along, and the small ones ride on its back. Twice on the way up it changes its mind: it shudders, and then it pulls.
//   Whoever lets go of the reel then has it tired in a second. Whoever keeps winding gets nowhere, and loses a rider. And whoever does that all the way through both of them loses the giant. The riders stay.
//   d.big.st   wait   not yet          eyes  they follow the crumb (big.k: 0 far away … 1 here)      come  up out of the dark
//              drag   it pulls down    on    it's on the string    pull  it has changed its mind       gone  another time
//   The crab has ten eyes, is there for sure, and pulls three times.
// ─────────────────────────────────────────────────────────────
Object.assign(Dive,{
  TUG:46,
  /** The giant changes its mind: how often, frames of warning, how long it lasts at most, frames without winding until it gives up, winding until a rider falls off, and until the giant is gone (all of it together) */
  PULL:{times:2,warn:20,most:84,calm:20,rider:34,gone:104},
  below(d,g){g.t++;const boss=g.boss,set=st=>{g.st=st;g.t=0;};if(d.st!=='dive'&&g.st!=='on'&&g.st!=='gone'){d.down=0;set(g.st==='pull'?'on':'gone');}
    d.dim+=((g.st==='eyes'||g.st==='come'||g.st==='drag'?1:g.st==='on'||g.st==='pull'?.35*clamp((d.y-60)/240,0,1):0)-d.dim)*.06;d.hush=g.st==='eyes'||g.st==='come'||g.st==='drag';
    switch(g.st){
      case'wait':if(d.plunged&&(boss?d.t>70:d.chain.length&&d.turns>.7&&d.y>d.deep*.42&&d.y<d.deep*.72)){if(++g.n>12){set('eyes');g.k=0;g.x=GW/2+(chance(.5)?-1:1)*60;g.y=Math.min(d.deep-44,Math.max(d.T.y,d.y)+190);g.open=0;Sfx('rumble',{v:.6});Input.buzz(30);for(const b of d.bugs)if(b.st!=='lie'){if(b.st==='see'||b.st==='go')this.rest(b);b.mind=0;}}}else if(!boss&&d.plunged&&d.y<d.deep*.4)set('gone');break;
      case'eyes':{g.open=Math.min(1,g.open+.05);const ready=g.t>24;if(boss)g.k=ready?g.k+.012:0;else if(ready)g.k=clamp(g.k+(d.still>this.K.hang?this.K.brave:-this.K.flee*(d.slow>5?.4:1)),0,1);
        const to=Math.min(d.deep-36,d.y+Math.max(150,Math.min(210,d.T.y-d.y+90))-g.k*70);g.y+=clamp((to-g.y)*.05,-1.7,3);g.x+=(GW/2+Math.sin(g.t*.03)*46*(1-g.k)-g.x)*.05;if(g.t%30===0&&g.k>.1)Sfx('heartbeat',{v:.4+g.k*.5,r:.8+g.k*.3});
        if(g.k>=1){set('come');Sfx('rumble');Fx.shake(4,26);}else if(!boss&&(g.y-d.y>330||d.y<d.deep*.2||g.t>300||(g.run=clamp((g.run||0)+(d.still>this.K.hang?-.5:1),0,99))>(d.slow>5?95:62))){set('gone');Sfx('bubble',{r:.6});}}break;
      case'come':g.y+=(d.y+30-g.y)*.13;g.x+=(d.x-g.x)*.15;if(g.t%2===0)d.puff(g.x+rnd(-46,46),g.y+rnd(0,40),2);if(g.t>=20)this.gulp(d,g,set);break;
      case'drag':if(g.t>this.TUG+4){set('on');if(!boss)this.riders(d);}break;
      case'on':if(d.st!=='dive')break;if(boss){if(g.pulls>0&&d.y<d.deep*(.13+g.pulls*.15)){g.pulls--;this.tugs(d);}break;}
        if(g.pulls===undefined){g.pulls=this.PULL.times;g.next=d.y-rint(60,100);g.fight=0;}if(g.lift>0)g.lift--;if(g.pulls>0&&d.y<g.next&&d.y>90){g.pulls--;g.next=d.y-rint(120,170);g.f=g.c=0;set('pull');Sfx('rumble');Sfx('creak',{r:.6,must:1});Input.buzz(40);Fx.shake(3,18);}break;
      case'pull':this.pulls(d,g,set);break;}},
  /** One of those moments. d.down: pixels a frame that it takes the string down (Dive.step) */
  pulls(d,g,set){const P=this.PULL;if(g.t<P.warn){if(g.t%5===0)d.puff(d.T.x,d.T.y+10,2);return;}const on=d.still<3;if(g.t===P.warn){Sfx('zing',{r:.8});Sfx('roar',{v:.45});Fx.shake(7,24);Input.buzz(60);d.sv+=(chance(.5)?1:-1)*.05;}
    d.down=on?3.1:1.5;if(g.t%4===0){d.puff(d.T.x,d.T.y+16,2);if(on){Sfx('creak',{r:.8+g.f*.006,v:.6,must:1});Input.buzz(30);}}
    if(on){g.c=0;g.f++;g.fight++;if(g.f%P.rider===0)this.slip(d);if(g.fight>P.gone&&d.chain.length>1&&!d.calm){this.off(d,g,set);return;}}else g.c++;
    if(g.c>=P.calm||g.t>P.warn+P.most){d.down=0;if(g.c>=P.calm){g.lift=50;this.knows.pull=true;Sfx('chime');}set('on');}},
  /** One of the riders falls off, but never the last one */
  slip(d){const R=d.chain.filter(c=>c.ride!==undefined);if(R.length<2)return;const c=R[R.length-1];d.chain.splice(d.chain.indexOf(c),1);d.lost++;Object.assign(c,{st:'fall',lostOnce:true,x:c.X,y:c.Y,v:2.4,vx:(c.X>d.x?1:-1)*2.4,vr:.16,f:150,rot:0,cool:0,mind:0,clean:false,ride:undefined});d.bugs.push(c);Sfx('escape',{v:.6});d.pops=[{x:c.x,y:c.y-30,t:0,s:'!',c:'#ffd0c0',z:28}];},
  /** That was too much. It lets go, and the others are still there */
  off(d,g,set){const b=d.chain.find(c=>c.w===g.w);d.down=0;d.chain=d.chain.filter(c=>c!==b);for(const c of d.chain){c.jx=c.X-d.x;c.jy=c.Y-d.y-20;c.ride=undefined;c.j=c.jn=18;}this.pose(d);g.x=b.X;g.y=b.Y;g.k=1;g.open=1;set('gone');Sfx('escape');Fx.shake(5,16);d.stop=8;},
  tugs(d){d.tug=this.TUG;d.owe=0;Sfx('rumble');Sfx('zing',{r:.8});Sfx('creak',{r:.7,must:1});Input.buzz(60);Fx.shake(8,30);d.sv+=.05;},
  /** It has the crumb, and whoever was hanging on that sits on its back now */
  gulp(d,g,set){const old=d.chain,b=this.one(g.w,d.x,d.y+40,{first:true,must:true});d.chain=[];d.eaten=true;d.hang=0;const slow=!g.boss;this.join(d,b);b.no=old.length?old.length+1:1;b.clean=slow;b.jx*=.5;d.pops=[];old.forEach((c,i)=>{c.ride=i;c.jx=c.X-d.x;c.jy=c.Y-d.y-60;c.j=c.jn=18;d.chain.push(c);});this.pose(d);d.stop=12;Sfx('chomp');Sfx('roar',{v:.6});Sfx('gotcha');this.tugs(d);set('drag');for(let i=0;i<9;i++)d.parts.push({k:'c',x:d.x+rnd(-24,24),y:d.y+rnd(-8,8),t:0});},
  /** Two or three small ones have never had such a big friend */
  riders(d){const n=rint(2,3),near=d.bugs.filter(b=>b.w.k==='bug'&&b.st!=='fall'&&!b.shy).sort((a,b)=>Math.abs(a.y-d.y)-Math.abs(b.y-d.y)).slice(0,n);near.forEach((b,i)=>{b.x=d.x+(i&1?1:-1)*(150+i*20);b.y=d.y+rint(-30,60);b.ride=d.chain.filter(c=>c.ride!==undefined).length+i;b.st='go';b.g=0;b.first=true;b.late=6+i*16;});},
});

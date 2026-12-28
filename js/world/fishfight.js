'use strict';
// ─────────────────────────────────────────────────────────────
// fishfight.js — the string between you and a bug. One rule: WHITE string, pull. RED string, let go.
//   Holding A pulls, and so does tapping A, tapping the picture, or a finger that stays on it (a press counts as 12 frames of holding).
//   rest   it's tired: pulling brings it in
//   tell   it's about to go: it turns its head, the string flickers yellow. Pulling still works
//   run    it goes, the string is red. Let go early and it tires sooner. Keep pulling for more than a third of a second and it costs you: it drags the crumb
//          back out (you see the bar run backward), it goes on for longer, and it never wears itself out. A large one goes on until the string snaps.
//          A middle-sized one only does that in a contest, and not before its second or third run (firm: how many runs the string is sure to last)
//   turn   you let go, and it's worn out from all that: it rolls over or leaps. The first press now is a big heave. The press that starts the pulling again IS that press
//   Heavy ones never run: they get stuck on the bottom, and come loose when you let go and pull again. Pull on a stuck one and it digs in deeper.
//   Half a second to react is plenty for everybody. The first three pulls ever wait until you have let go, and cost nothing.
// Six ways to fight (WAYS) times three levels, and who does which: FIGHTS, in chapters/fishing_fights.js. All of it is one plain object, n.f, on the cast going on.
// With "Timing hits" off, the string never breaks, pulling always helps, and every turn is a heave.
// ─────────────────────────────────────────────────────────────
/** bar: frames of pulling · free: before the first run · hard: how fast a red string tightens (it snaps at 1) · max: runs at most. For a middle-sized one */
const WAYS={
  circle:{bar:170,free:45,tell:22,run:[30,34],rest:[44,48],max:4,hard:.019},
  dive:{bar:215,free:50,tell:30,run:[84,104],rest:[86,104],max:2,hard:.013},
  jet:{bar:185,free:42,tell:22,run:[27,33],rest:[42,54],max:4,hard:.021},
  sleep:{bar:240,free:100,tell:32,run:[62,74],rest:[80,98],max:2,hard:.019},
  row:{bar:140,free:36,tell:20,run:[18,20],rest:[34,40],max:3,hard:.016},
  heavy:{bar:150,free:62,tell:0,run:[42,42],rest:[66,74],max:3,hard:.016},
};
/** What pulling on red costs. free: frames that cost nothing · back: how fast it takes the crumb back out, compared to how fast you pull it in · most: how much of the whole pull it can take back in one run · more: frames the run goes on for (a large one goes on until the string snaps) */
const RED={free:22,back:1.15,most:.26,more:36};
const FIGHTS={};
const Pull={
  start(n){const w=n.what,bug=w.k==='bug',F=bug?Fish.way(w.id):{way:'heavy'},Y=WAYS[F.way]||WAYS.row,L=Fish.log(),king=(w.need||0)>9,load=w.load,hard=load!==undefined?load>1:Fish.heavy(w)&&!w.need||king,easy=!hard&&(load!==undefined?!load:bug?w.u<.4&&!w.need:!Fish.heavy(w)),calm=!Opts.timing,new_=L.pulls||0;
    const bar=n.o.teach?70:king?330:Y.bar*(hard?1.4:easy?.5:.8),max=n.o.teach||!bug&&easy?0:king?5:hard?Y.max:easy?1:Math.min(2,Y.max);
    return n.f={bar,max,Y,F,hard,king,mode:'rest',p:0,s:0,m:0,z:0,t:0,runs:0,left:Math.round(Y.free*(easy?.7:1)),credit:0,off:0,strain:0,heaves:0,turns:0,hit:0,a:rnd(Math.PI*2),t0:0,
      tight:Y.hard*(hard?1.1:easy?.7:1),safe:!bug,firm:hard?0:load===1?w.mm<19?2:1:99,red:0,more:0,hi:0,slack:false,learn:new_<3&&bug,soft:calm||new_<3,calm};},
  len(r){return rint(r[0],r[1]);},
  /** One frame. press: a fresh press, held: something is down. Returns 'up' when it's out, 'snap' when the crumb broke */
  step(n,press,held){const f=n.f,Y=f.Y,W=World;f.t++;if(press)f.credit=12;else if(f.credit>0)f.credit--;const pull=f.pull=held||f.credit>0;f.off=pull?0:f.off+1;if(f.hit>0)f.hit--;f.m+=clamp((f.mode==='run'?1:0)-f.m,-.08,.1);
    if(pull&&f.mode!=='run'&&f.t%10===1){Fish.ring(n.bx,n.by,14);if(f.t%20===1)Sfx('wobble',{r:.85+f.p*.6,v:.4,must:1});}
    switch(f.mode){
      case'rest':case'tell':if(pull)f.p+=1/f.bar;f.s=Math.max(0,f.s-(pull?.014:.03));
        if(--f.left<=0){if(f.mode==='tell')this.run(n);else if(f.runs<f.max&&f.p<.84){if(!Y.tell)this.run(n);else{f.mode='tell';f.left=f.tell=Math.round(Math.max(Y.tell,f.learn?42:(Fish.log().pulls||0)<10?34:0));Sfx('tick',{r:1.6,v:.9,must:1});}}else f.left=50;}break;
      case'run':{const age=f.t-f.t0,hv=Y===WAYS.heavy,top=f.soft||f.safe||f.runs<=f.firm?.8:9;let on=false;   // on: it goes on for as long as you pull
        if(f.off>3)f.slack=true;
        if(pull&&!f.soft&&++f.red<=RED.free)on=f.left<2;   // the short ones (row) don't end by themselves before you had time to see the color
        else if(pull&&!f.soft){f.p=Math.max(0,f.hi-RED.most,f.p-RED.back/f.bar);on=f.hard&&!f.safe||f.more++<RED.more;if(!f.told&&f.hi-f.p>.05){f.told=true;Fish.say(f.safe?'It\'s stuck!':hv?'It\'s digging in!':'It\'s pulling away!','#ffc0b0');}}
        if(hv){if(pull){f.s=Math.min(top,f.s+f.tight);if(f.t%12===0)Sfx('thud',{r:1.4,v:.35,must:1});}else f.s=Math.max(0,f.s-.03);f.strain=Math.max(f.strain,f.s);if(f.s>=1)return'snap';if(f.off===8)this.turn(n);else if(!on&&--f.left<=0)this.tired(n);break;}
        if(pull){f.s=Math.min(top,f.s+f.tight);if(f.calm)f.p+=.5/f.bar;if(f.t%Math.max(4,10-Math.floor(f.s*7))===0)Sfx('tick',{r:.9+f.s,v:.8,must:1});if(f.s>.6&&f.t%10===0)Input.buzz(16);}
        else{f.s=Math.max(0,f.s-(f.off>4?.03:0));f.p=Math.max(0,f.p-.0009);if(f.off>=4&&age<30&&!f.cut){f.cut=true;f.left=Math.round(f.left*.6);}}
        f.strain=Math.max(f.strain,f.s);if(f.s>=1)return'snap';if(f.t%6===0)Fish.ring(n.bx,n.by,16);
        if(f.learn&&f.runs===1&&pull&&age<150)break;   // the very first ones wait until you have let go
        if(!on&&--f.left<=0)this.tired(n);break;}
      case'turn':{f.s=Math.max(0,f.s-.05);const k=1-f.left/f.long;f.z=Math.sin(k*Math.PI)*f.high;if(f.hot&&(press||f.calm&&pull&&k>.3)){f.hot=false;f.heaves++;f.p+=f.king?.1:.2;f.hit=14;Sfx('timing_perfect',{r:1+f.heaves*.08});Input.buzz(24);W.burst(n.bx,n.by-f.z-2,'star',9);Fish.drops(10,1.3);if(f.p<1)Fish.say('Heave!','#ffe050');}
        if(pull)f.p+=1/f.bar;if(--f.left<=0){f.z=0;f.hot=false;if(f.high>10){Sfx('splash',{v:.6});Fish.drops(9);Fish.ring();}f.mode='rest';f.left=this.len(Y.rest);}break;}
    }
    return f.p>=1?'up':'';},
  /** The run is over. Worn out, if you let go. If you pulled the whole time it only stops for breath, and there is nothing to heave */
  tired(n){const f=n.f;if(f.slack||f.off||f.soft)this.turn(n);else{f.mode='rest';f.left=Math.round(this.len(f.Y.rest)*.7);f.credit=Math.min(f.credit,6);}},
  run(n){const f=n.f,hv=f.Y===WAYS.heavy;f.mode='run';f.hi=f.p;f.red=f.more=0;f.slack=false;f.runs++;f.left=Math.round(this.len(f.Y.run)*(f.king?.8:1));f.a=rnd(Math.PI*2);f.t0=f.t;f.cut=false;if(hv){Sfx('thud',{r:.8});f.off=0;}else{Sfx('escape',{r:.8,v:.55});Fish.drops(7,.9);}Input.buzz(30);if(f.F.say&&f.runs===1&&!n.o.derby)Fish.say(f.F.say,'#ffd8c8');},
  turn(n){const f=n.f,leap=f.F.leap&&!n.dry;f.mode='turn';f.turns++;f.hot=true;f.high=leap?24:n.dry?3:6;f.long=f.left=leap?42:32;f.credit=0;Sfx(n.dry?'dig':'splash',{r:1.35,v:.65});Fish.drops(leap?10:6,1.1);Fish.ring();},
  /** Where it drags the crumb on a run: {x,y} to add to the straight line, and how deep it is (0…1) */
  way(n){const f=n.f,m=f.m,t=f.t-f.t0,p=World.player,z=f.hard?1.25:1,ax=n.x-p.px-8,ay=n.y-p.py-9,r=Math.hypot(ax,ay)||1,ux=ax/r,uy=ay/r;let x=0,y=0,deep=0;
    if(f.F.float){x=Math.cos(t*.14+f.a)*11;y=-8+Math.sin(t*.14+f.a)*5;}
    else switch(f.F.way){
      case'circle':x=Math.cos(t*.22+f.a)*13;y=Math.sin(t*.22+f.a)*9;break;
      case'row':{const s=Math.sin(t*.32)*12;x=ux*7-uy*s;y=uy*6+ux*s*.8;break;}
      case'jet':{const s=Math.min(1,t/8)*20;x=ux*s-uy*Math.sin(f.a)*13;y=uy*s*.8+ux*Math.sin(f.a)*10;break;}
      case'dive':deep=1;x=Math.sin(t*.3)*1.6;y=4;break;
      case'heavy':x=Math.sin(t*.9)*.8;break;
      default:{const s=Math.min(1,t/26)*17;x=ux*s+Math.sin(t*.7)*1.4;y=uy*s*.8;}}
    return{x:x*m*z,y:y*m*z,deep:deep*m};},
  /** What your finger should be doing: 'down', 'up' or 'hit' (a fresh press). The A button on a phone plays along */
  cue(n){const f=n.f;return f.mode==='run'?'up':f.mode==='turn'&&f.hot?'hit':'down';},
  /** The string: [color, width in world pixels] */
  line(n){const f=n.f;return f.mode==='run'?['#ff4a38',1.5]:f.mode==='tell'?[!Opts.flash||f.t%8<4?'#ffe050':'#fff',1]:['#fff',1];},
  /** Beside the bug and never on top of it. Worked out once, when the pull starts, so that it doesn't jump around */
  place(n){const c=World.cam,p=World.player,o=Fish.over(),X_=v=>o?GW-v:v,Y_=v=>o?GH-v:v,py=Y_((p.py+8-c.y)*2),by=Y_((n.y-c.y)*2),x=(X_((n.x-c.x)*2)+X_((p.px+8-c.x)*2))/2,top=Math.min(py,by)-128,low=Math.max(py,by)+44;n.f.at=[clamp(Math.round(x-122),6,GW-250),top>=6?top:Math.min(low,GH-72)];return n.f.at;},
  hud(n){const f=n.f,cue=this.cue(n),run=cue==='up',bug=n.what.k==='bug',[x0,y]=f.at||this.place(n),shake=run&&f.s>.45?Math.round(Math.sin(f.t*1.7)*(f.s>.75?4:2)):0,x=x0+shake,w=244,h=66,blink=cue==='hit'&&(!Opts.flash||f.t%8<4);
    cutRect(x,y,w,h,'#12141f',7);cutRect(x+2,y+2,w-4,h-4,run?'#b02a24':blink?'#e8a818':'#2c6a48',6);cutRect(x+4,y+4,w-8,h-8,run?'#7a1c20':blink?'#a86c10':'#1d4a36',5);
    this.hand(x+10,y+8,cue,f.t);T(run?'LET GO!':'PULL!',x+66,y+31,28,run?'#ffd0c0':blink?'#fff':'#c8ffb0','left','bold');
    if(f.s>.02){const k=Math.min(1,f.s);for(let i=0;i<5;i++)cutRect(x+w-66+i*11,y+14,9,14,i/5<k?k>.75?'#ff5a40':'#ffb040':'#00000055',2);}
    const bx=x+66,bw=w-82,k=clamp(f.p,0,1);cutRect(bx,y+42,bw,12,'#0c0e16',4);if(run&&f.hi-f.p>.004){const a=bx+2+(bw-4)*k,b=bx+2+(bw-4)*Math.min(1,f.hi);X.fillStyle='#8a2c24';X.fillRect(a,y+44,b-a,8);X.fillStyle='#ffb0a0';for(let u=b-4-(f.t*1.2)%9;u>a+1;u-=9)for(let i=0;i<4;i++)X.fillRect(Math.round(u)+Math.abs(i-1.5)-.5,y+44+i*2,2,2);}cutRect(bx+2,y+44,Math.max(5,(bw-4)*k),8,run?'#ff8a70':'#8af060',3);
    if(bug){const im=BugArt.mini(n.what.id,'right',(f.t>>3)&1,{gold:n.what.gold});X.drawImage(im,Math.round(clamp(bx+bw*k-15,bx-8,bx+bw-20)),y+33,28,25);}else{X.fillStyle='#fff8d8';X.beginPath();X.arc(bx+bw*k,y+48,6,0,7);X.fill();}},
  /** A hand on a button: down, lifted, or just coming down. It comes from above, and the finger points down */
  hand(x,y,cue,t){const A=this._h||(this._h={}),k=cue==='down'?0:cue==='up'?1:(t>>3)&1,im=A[k]||(A[k]=pxCanvas(24,24,p=>{const s=['#8a4a3a','#e8a888','#ffd0b0','#fff0e0'],o=k?0:5;
      p.rect(3,19,18,4,'#12141f');p.rect(4,k?17:19,16,k?5:3,'#d83a34');p.rect(4,k?17:19,16,1,'#ff8a70');
      p.rect(10,1+o,10,2,'#3a78b8');p.rect(10,1+o,10,1,'#78b0e8');p.rect(9,3+o,11,5,s[2]);p.rect(9,3+o,11,1,s[3]);p.rect(7,5+o,2,4,s[1]);   // a sleeve, the back of the hand, the thumb
      for(let i=0;i<3;i++){const h=i<2?4:3;p.rect(14+i*2,7+o,1,h,s[2]);p.rect(15+i*2,7+o,1,h,s[1]);}p.rect(10,8+o,4,6,s[2]);p.rect(10,5+o,1,9,s[3]);p.rect(13,8+o,1,6,s[1]);   // three fingers folded in, one out
      p.outline();}));X.imageSmoothingEnabled=false;X.drawImage(im,x,y,48,48);},
};

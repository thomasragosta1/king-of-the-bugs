'use strict';
// ─────────────────────────────────────────────────────────────
// divepic.js — small pictures for a dive that are painted once and kept: bugs with a light edge (who hangs on your string), bugs that are only half there (who doesn't care yet),
//   the reel, and you with a rod in your hands, large. js/world/divescene.js and js/world/diveland.js put them together.
// ─────────────────────────────────────────────────────────────
// two ways to hold a rod with both hands: winding, and heaving
if(typeof POSES!=='undefined'){if(!POSES.reel)POSES.reel={n:[[0,9],[-14,9]],f:[[-6,8],[-17,5]],cross:true};if(!POSES.heave)POSES.heave={n:[[3,4],[-10,-4]],f:[[-6,2],[-14,-8]],cross:true};}
const DivePic={
  _c:{},
  of:(w,fr)=>w.k==='bug'?BugArt.get(w.id,{frame:fr&1,gold:w.gold}):ItemArt.get(w.k==='thing'?'thing_'+w.id:w.id),
  key:(w,fr)=>w.k+w.id+(w.k==='bug'?fr&1:0)+(w.gold?'g':''),
  tint(im,c,a){const k=makeCanvas(im.width,im.height),g=k.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,k.width,k.height);return k;},
  /** With a light edge, two pixels larger on each side. Whoever has this one is with you */
  rim(w,fr){const n='r'+this.key(w,fr);if(this._c[n])return this._c[n];const im=this.of(w,fr),k=makeCanvas(im.width+4,im.height+4),g=k.getContext('2d'),s=this.tint(im,w.gold?'#ffe050':'#f0ffe8',1);for(const[x,y]of[[1,2],[3,2],[2,1],[2,3],[1,1],[3,3],[1,3],[3,1]])g.drawImage(s,x,y);g.drawImage(im,2,2);return this._c[n]=k;},
  /** Only the light edge: around the big ones that you aren't going to get by accident, so they're seen in water of any color */
  edge(w,fr){const n='e'+this.key(w,fr);if(this._c[n])return this._c[n];const im=this.of(w,fr),k=makeCanvas(im.width+4,im.height+4),g=k.getContext('2d'),s=this.tint(im,'#f4fff0',1);for(const[x,y]of[[1,2],[3,2],[2,1],[2,3]])g.drawImage(s,x,y);g.globalCompositeOperation='destination-out';g.drawImage(im,2,2);return this._c[n]=k;},
  /** Somebody who is only passing by: darker, with some of the water over it */
  dim(w,fr,L){const n='d'+this.key(w,fr)+L.id;return this._c[n]||(this._c[n]=this.tint(this.of(w,fr),mixHex(L.tones[5],'#000000',.2),w.gold?.12:.27));},
  /** Only its shape */
  dark(w){const n='k'+this.key(w,0);return this._c[n]||(this._c[n]=this.tint(this.of(w,0),'#081226',1));},
  /** How far a picture with an empty middle reaches in from the left and the right (l, r), down to where it's full (cut) */
  edges(im){if(im._e)return im._e;const w=im.width,h=im.height,cut=Math.max(0,h-90),D=im.getContext('2d').getImageData(0,0,w,h).data,m=w>>1;let l=0,r=0;for(let y=0;y<cut;y+=2)for(let x=0;x<m;x++){if(D[(y*w+x)*4+3]&&x>=l)l=x+1;if(D[(y*w+w-1-x)*4+3]&&x>=r)r=x+1;}return im._e={l,r,cut};},
  // ── the reel ──
  plate(){return this._c.plate||(this._c.plate=pxCanvas(46,46,p=>{const c=23;p.ell(c,c+1,22,22,'#101420');p.ell(c,c,22,22,'#2c1810');p.ell(c,c,20.6,20.6,'#c88a34');p.ell(c-.6,c-.8,19.4,19.2,'#f0c060');p.ell(c,c,17,17,'#8a5a24');p.ell(c,c,15.8,15.8,'#2a1c18');p.ell(c,c,13.6,13.6,'#8c7448');p.ell(c,c,12.8,12.8,'#f4e8c8');for(let r=11;r>4;r-=2)p.ring(c,c,r,r,r%4<2?'#d0bc8c':'#e4d4a8');p.ell(c,c,4.6,4.6,'#7c4c1c');p.ell(c,c,3.6,3.6,'#e0a848');for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;p.rect(Math.round(c+Math.cos(a)*18.4)-1,Math.round(c+Math.sin(a)*18.4)-1,2,2,'#7c4c1c');}}));},
  /** z: 1 is 92 pixels across. a: where the handle is */
  reel(x,y,z,a){const im=this.plate(),s=92*z;X.drawImage(im,Math.round(x-s/2),Math.round(y-s/2),s,s);const u=x+Math.cos(a)*40*z,v=y+Math.sin(a)*40*z,u0=x-Math.cos(a)*12*z,v0=y-Math.sin(a)*12*z;X.lineCap='round';for(const[c,w]of[['#12141f',11],['#8894b0',7],['#dce4f4',2.5]]){X.strokeStyle=c;X.lineWidth=w*z;X.beginPath();X.moveTo(u0,v0);X.lineTo(u,v);X.stroke();}X.lineCap='butt';
    for(const[c,r,o]of[['#12141f',13,0],['#2c6cb0',11,0],['#58a8e8',8.6,-1.4],['#d8f0ff',3.2,-4]]){X.fillStyle=c;X.beginPath();X.arc(u+o*z,v+o*z,r*z,0,7);X.fill();}},
  // ── you ──
  /** h: {x,y: your feet, z, lean: back from the water 0…1, taut: how much the stick bends, yank 0…1, glad, ha}. Where the hands and the tip are */
  rod(h){const z=h.z/2.5,lean=.04+h.lean*.26+(h.yank||0)*.42,a=-.95-lean*.9,b=h.taut||0;return{lean,hx:h.x+52*z,hy:h.y-(78+(h.yank||0)*26)*z,tx:h.x+(52+Math.cos(a)*96+b*20)*z,ty:h.y-(78+(h.yank||0)*26)*z+(Math.sin(a)*104+b*38)*z};},
  hero(h){const z=h.z,R=this.rod(h),im=Chars.standing({pose:h.glad?'joy':h.yank>.25?'heave':'reel',face:h.glad||h.yank>.3?'glad':h.lean>.55?'strain':''});X.fillStyle='rgba(16,16,48,.28)';X.beginPath();X.ellipse(h.x,h.y-2,18*z,3.6*z,0,0,7);X.fill();
    X.save();X.translate(Math.round(h.x),Math.round(h.y-(h.hop||0)));X.scale(-1,1);if(!h.glad)X.rotate(R.lean*.62);X.scale(1+(h.sq||0)*.22,1-(h.sq||0)*.26);X.drawImage(im,-48*z,-94*z,96*z,96*z);X.restore();},
  stick(h){const z=h.z/2.5,R=this.rod(h),bx=R.hx-44*z,by=R.hy+20*z,mx=lerp(bx,R.tx,.62)-6*z,my=lerp(by,R.ty,.62)-26*z,at=k=>{const q=1-k;return[q*q*bx+2*q*k*mx+k*k*R.tx,q*q*by+2*q*k*my+k*k*R.ty];};X.lineCap='round';
    for(const[c,w0,w1]of[['#2c1810',11,6],['#8a5a30',7,3],['#c08a50',3,1]])for(let i=0;i<12;i++){const[x,y]=at(i/12),[u,v]=at((i+1)/12);X.strokeStyle=c;X.lineWidth=lerp(w0,w1,i/12)*z;X.beginPath();X.moveTo(x,y);X.lineTo(u,v);X.stroke();}X.lineCap='butt';this.reel(R.hx-10*z,R.hy+18*z,.46*z,h.ha||0);return R;},
};

'use strict';
// ─────────────────────────────────────────────────────────────
// chars.js — the people of the game. Every person is data
// (defChar near the bottom), fed to three painters that share it:
//   1. OVERWORLD  16×24-ish walking sprites, from little text masks
//   2. PORTRAIT   76×76 dialogue busts, cel-shaded vector shapes
//   3. BATTLER    64×80 full figures (the portrait's head shapes, scaled)
// Non-humans (pig, camel, Auditor, Mother, cat…) bring their own painters.
//
// Public:  Chars.draw(g,id,x,y,dir,frame,{run,swing,gear})   feet centre at x,y
//          Chars.portrait(id,{mood,talk,blink,gear})         76×76
//          Chars.battler(id,{gear})  Chars.battlerBack(id,{gear})  64×80 / 64×64
//          Chars.preview(gear)                               60×74
// 'player' wears G.gear. See playerSpec() for how gear becomes a look.
// ─────────────────────────────────────────────────────────────
const CHARS={};
/** defChar('margo',{skin,hair,hairStyle,hat,hatC,hatC2,top,topC,topC2,bottom,bottomC,shoes,build,...}) */
function defChar(id,d){CHARS[id]=d;}
const Chars=(()=>{

// ═════════════ COLOUR ═════════════
/** Skin ramp: shadows go warm and red instead of blue, so nobody looks ill. */
const _skin=new Map();
function skinRamp(base){
  let r=_skin.get(base);if(r)return r;
  const[h,s,l]=rgb2hsl(...hexRGB(base)),dark=l<.45;
  const t=(dh,ds,k)=>hslHex(h+dh,clamp(s+ds,0,1),clamp(l*k,0,.97));
  const k=l>.6?1:.4;r=[t(-16,-.34*k,.36),t(-12,-.3*k,.66),t(-7,-.14*k,.86),base,dark?t(5,.02,1.2):hslHex(h+5,Math.min(1,s+.1),l+(1-l)*.5)];
  _skin.set(base,r);return r;}
/** The near-black line colour that belongs to a ramp. */
const inkOf=r=>mixHex(r[0],'#140c1c',.45);
const WHITE='#fbf8f0',INKY='#241a2a';

// ═════════════ 1. OVERWORLD ═════════════
// A body is assembled from legs, torso, head, hair and hat. Hair and hats are text masks,
// three views per line: facing down | left | up. Column 0–15 is the 16px tile, the first
// line sits one pixel above the skull. Shading is automatic (light top-left).
const OW={W:48,H:56,X:16,G:52}; // canvas size, x of column 0, lowest row of the feet

/** Body proportions: b = extra half width, t = torso rows, l = leg rows */
const OWB={kid:{b:-1,t:5,l:3},slim:{b:0,t:7,l:4},normal:{b:0,t:7,l:4},tall:{b:0,t:8,l:6},wide:{b:1,t:7,l:4},round:{b:2,t:7,l:3},huge:{b:3,t:9,l:5},old:{b:0,t:6,l:4},tiny:{b:0,t:5,l:3}};

const HAIR_OW={
short:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxx.xx.xxx.. ..xx.xxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xx........xx.. ......xxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......x..xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ...xxxxxxxxxx...'],
messy:[
'...x.xxx.xx..... .....xxx.xxx.x.. ....xx.xxx.x....',
'..xxxxxxxxxxxx.. ...xxxxxxxxxxxx. ..xxxxxxxxxxxx..',
'.xxxxxxxxxxxxx.. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'..xxxxxxxxxxxxx. .xxxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'.xxxx.xxx.xxxx.. ..xx.xx.xxxxxxx. .xxxxxxxxxxxxxx.',
'..xx...x...xxx.. ..x...x.xxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......x..xxxxx. ..xxxxxxxxxxxx..',
'..x..........x.. ..........xxxx.. .xxxxxxxxxxxxx..',
'................ ..........xx.x.. ...xx.xxx.xxx...'],
side:[
'....xxxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxx.xxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xx.....xxxxx.. .....xxxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......xxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......x..xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ...xxxxxxxxxx...'],
buzz:[
'................ ................ ................',
'....xxxxxxxx.... ....xxxxxxxx.... ....xxxxxxxx....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. ......xxxxxxxx.. ..xxxxxxxxxxxx..',
'................ .......xxxxxxx.. ..xxxxxxxxxxxx..',
'................ .........xxxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ................ ................'],
curly:[
'...xx.xxx.xx.... ....xx.xxx.xx... ....xx.xx.xx....',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxxx. ..xxxxxxxxxxxx..',
'.xxxxxxxxxxxxxx. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxxxxxxxxxxxxx. .xxxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx.xx.xxx.xxx. ..xx.xxxxxxxxx.. .xxxxxxxxxxxxxx.',
'..xx........xx.. ......xxxxxxxxx. .xxxxxxxxxxxxxx.',
'..xx........xx.. .......xx.xxxxx. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. .xxxxxxxxxxxxxx.',
'................ ..........x.xx.. ...xx.xxxx.xx...'],
afro:[
'....xxxxxxxx.... ....xxxxxxxxx... ....xxxxxxxx....',
'...xxxxxxxxxx... ...xxxxxxxxxxx.. ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxxx. ..xxxxxxxxxxxx..',
'.xxxxxxxxxxxxxx. .xxxxxxxxxxxxxxx .xxxxxxxxxxxxxx.',
'.xxxxxxxxxxxxxx. .xxxxxxxxxxxxxxx .xxxxxxxxxxxxxx.',
'.xxxx.xxxx.xxxx. ..x.xxxxxxxxxxxx .xxxxxxxxxxxxxx.',
'.xx..........xx. ......xxxxxxxxxx .xxxxxxxxxxxxxx.',
'.xx..........xx. .......x.xxxxxxx .xxxxxxxxxxxxxx.',
'..x..........x.. .........xxxxxx. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ...xxxxxxxxxx...'],
flat:[
'..xxxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. ......xxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......x..xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ...xxxxxxxxxx...'],
bob:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxxxxxxxxxxxxx. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx........xxx. ......xxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. ......xxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. ......xxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx........xxx. .......xxxxxxxx. .xxxxxxxxxxxxxx.',
'..x..........x.. .........xxxxx.. ..xxxxxxxxxxxx..'],
long:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxx.xxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'.xxxx.....xxxxx. ..xx.xxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. ......xxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. .......xxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. ........xxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx........xxx. ........xxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx........xxx. ........xxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. .........xxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .........xxxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ...xxxxxxxxxx...'],
waves:[
'....xxxxxxxx.... ....xxxxxxxxx... ....xxxxxxxx....',
'...xxxxxxxxxx... ...xxxxxxxxxxx.. ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'.xxxxx.xxxxxxxx. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx......xxxxx. ..xx.xxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx.........xxx. ......xxxxxxxxx. ..xxxxxxxxxxxx..',
'..xx........xx.. ......xxxxxxxx.. ..xxxxxxxxxxxx..',
'.xxx........xxx. .......xxxxxxxx. .xxxxxxxxxxxxxx.',
'xxxx........xxxx .......xxxxxxxxx xxxxxxxxxxxxxxxx',
'.xxx........xxx. ........xxxxxxxx .xxxxxxxxxxxxxx.',
'..x..........x.. .........xxxxx.. ..xx.xxxxxx.xx..'],
pony:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx.x. ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxxxx ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxxxxx ..xxxxdxxdxxxx.',
'..xx..xx...xxx.. ..xx.xxxxxxx.xxxx ..xxxxdxxdxxxx.',
'..x..........x.. .......xxxxx..xxxx ..xxxxxxxxxxx.',
'..x..........x.. .......x..xx..xxxx ..xxxxxxxxxxx.',
'................ ..............xxxx .....xxxxxx...',
'................ ...............xx. .....xxxxxx...',
'................ ...............x.. ......xxxx....',
'................ .................. ......xxx.....'],
bun:[
'......xxxx...... .........xxxxx.. ......xxxx......',
'.....xxxxxx..... ........xxxxxx.. .....xxxxxx.....',
'...xxddddddxx... ...xxxxxdddxx... ...xxddddddxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxx.....xxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. ......xxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......x..xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ..xxxxxxxxxxxx..',
'................ ................ ....xxxxxxxx....'],
braids:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxddxxxxx..',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxddxxxxx..',
'..xxxx.xx.xxxx.. ..xx.xxxxxxxxx.. ..xxxxxddxxxxx..',
'..xx........xx.. .......xxxxxxx.. ..xxxxxddxxxxx..',
'..xx........xx.. .......xxxxxxx.. ..xxxxx..xxxxx..',
'.xxx........xxx. ........xxxx.... .xxxx......xxxx.',
'.xxd........dxx. ........xxd..... .xxx........xxx.',
'.dxx........xxd. ........dxx..... .xxd........dxx.',
'.xxd........dxx. ........xxd..... .dxx........xxd.',
'..xx........xx.. ........xx...... ..xx........xx..',
'..x..........x.. ................ ..x..........x..'],
pigtails:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxddxxxxx..',
'.xxxxxxxxxxxxxx. ..xxxxxxxxxxxx.. .xxxxxxddxxxxxx.',
'xxdxxx.xx.xxxdxx ..xx.xxxddxxxx.. xxdxxxxddxxxxdxx',
'xxd..........dxx .......xxxxxxx.. xxdxxxxddxxxxdxx',
'xxd..........dxx ........xxxxxx.. xxdxxxxxxxxxxdxx',
'xx............xx ........xxxx.x.. xx..xxxxxxxx..xx',
'xx............xx ........xxx..... xx............xx',
'.x............x. .........x...... .x............x.'],
mohawk:[
'......xxxx...... ....xxxxxxxxx... ......xxxx......',
'......xxxx...... ...xxxxxxxxxxxx. ......xxxx......',
'......xxxx...... ...xxxxxxxxxxxxx ......xxxx......',
'....sxxxxxxs.... ...xxxxxxxxxxxxx ....sxxxxxxs....',
'...ssxxxxxxss... ...ssssssssxxxxx ...ssxxxxxxss...',
'..sssxxxxxxsss.. ..sssssssssssxxx ..sssxxxxxxsss..',
'..s...xxxx...s.. ......ssssssssxx ..sssxxxxxxsss..',
'................ .......sssssssx. ..ssssxxxxssss..',
'................ .........sssss.. ..ssssxxxxssss..',
'................ ..........ssss.. ..ssssxxxxssss..',
'................ ................ ......xxxx......'],
quiff:[
'...xxxxxxxx..... .xxxxxxxxxx..... ....xxxxxxxx....',
'..xxxxxxxxxxx... .xxxxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. .xxxxxxxxxxxxx.. ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..x....xxxxxxx.. ......xxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......xxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .......x..xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xx.... ...xxxxxxxxxx...'],
balding:[
'................ ................ ................',
'................ ................ ................',
'................ ................ ................',
'................ ................ ................',
'.xx..........xx. .........xxxxx.. .xx..........xx.',
'.xx..........xx. ........xxxxxxx. .xxxx......xxxx.',
'.xx..........xx. .........xxxxxx. .xxxxxxxxxxxxxx.',
'..x..........x.. ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ...xxxxxxxxxx...'],
bald:[],
locs:[
'....xxxxxxxx.... ....xxxxxxxxx... ....xxxxxxxx....',
'...xxxxxxxxxx... ...xxxxxxxxxxx.. ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxxx. ..xxxxxxxxxxxx..',
'.xxxxxxxxxxxxxx. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxdxx.xx.xxdxx. ..xx.xxdxxxdxxx. .xxdxxdxxdxxdxx.',
'.xxd........dxx. ......xdxxxdxxx. .xxdxxdxxdxxdxx.',
'.xxd........dxx. ......xdxxxdxxx. .xxdxxdxxdxxdxx.',
'.xxd........dxx. ......xdxxxdxxx. .xxdxxdxxdxxdxx.',
'.xx..........xx. ........xxxdxxx. .xxdxxdxxdxxdxx.',
'.xx..........xx. ........xx.dxxx. .xxdxxdxxdxxdxx.',
'..x..........x.. ............xx.. ..x.xx.xx.xx.x..'],
under:[ // Jesse: shaved on one side, long sweep on the other
'....xxxxxxx..... ....xxxxxxxx.... .....xxxxxxx....',
'...xxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxx...',
'..xxxxxxxxxxxxx. ..xxxxxxxxxxxx.. .xxxxxxxxxxxxx..',
'..sxxxxxxxxxxxx. .xxxxxxxxxxxxx.. .xxxxxxxxxxxxs..',
'..ss.xxxxxxxxxx. .xxxxxxxxxxxxx.. .xxxxxxxxxxxss..',
'..s.....xxxxxxx. ..xxxx.ssssxxx.. .xxxxxxxxxxsss..',
'..........xxxxx. .......ss.sssx.. .xxxxxxxxxxsss..',
'...........xxxx. ..........ssss.. .xxxxxxxxxssss..',
'............xx.. ..........sss... ..xxxxxxxxsss...'],
bowl:[
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'.xxxxxxxxxxxxxx. .xxxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxxxxxxxxxxxxx. .xxxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx........xxx. .......xxxxxxxx. .xxxxxxxxxxxxxx.',
'..x..........x.. ........xxxxxxx. .xxxxxxxxxxxxxx.',
'................ ................ ................'],
sleek:[ // a severe, expensive bob
'....xxxxxxx..... ....xxxxxxxxx... .....xxxxxxx....',
'...xxxxxxxxxxx.. ...xxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxxxxxxx. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xxx..xxxxxxxxx. ..xxxxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx......xxxxxx. ....xxxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx........xxxx. .....xxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx.........xxx. .....xxxxxxxxxx. .xxxxxxxxxxxxxx.',
'.xx..........xx. .....xxxxxxxxx.. .xxxxxxxxxxxxxx.',
'.xx..........xx. .....xxxxxxx.... .xxxxxx..xxxxxx.',
'.x............x. .....xxx........ ................'],
topknot:[
'.......xx....... .........xxx.... .......xx.......',
'......xxxx...... .........xxxx... ......xxxx......',
'......dddd...... ........xddx.... ......dddd......',
'....xxxxxxxx.... ....xxxxxxxx.... ....xxxxxxxx....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..x..........x.. .....xxxxxxxxx.. ..xxxxxxxxxxxx..',
'................ .......xxxxxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxxx.. ..xxxxxxxxxxxx..',
'................ ..........xxx... ...xxxxxxxxxx...'],
sidetail:[ // the girl you can play: a swept fringe, a lock down each cheek, and all the rest in HAIR_TAIL
'.....xxxxxx..... .....xxxxxxx.... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
'..xxxxxxxxxxxx.. ..xxxxxxxxxxxx.. ..xxxxxxxxxxxx..',
'..xxxxxxxdxxxx.. ..xxxxdxxxxxxx.. ..xxxxxxxxdxxx..',
'..xxxxxxd.xxxx.. ..xxxd.xxxddxx.. ..xxxxxxddxxxx..',
'..xxx......xxx.. ..xx...xxdxxxx.. ..xxxxddxxxxxx..',
'..xx........xx.. .......xx.xxxx.. ..xddxxxxxxxxx..',
'..xx........xx.. .......xx..xx... ..xxxxxxxxxxxx..',
'..xx........xx.. .......xx....... ...xxxxxxxxxx...',
'...x........x... ........x....... ................'],
};
/** Hair that hangs off the head and swings with every step, drawn whatever is on top (even under a wrestling mask). Per view: where its first
 *  column and row are, seen from the skull; the rows; how many of them are nailed to the head (the rest swings). b = what holds it together,
 *  a hair's breadth away from the eye. Between tail and shoulder there is air: without it she wears a sack. short = on a small child. */
const HAIR_TAIL={
sidetail:{
  0:[14,3,['.hhm...','bhmmx..','bmmmmx.','..hmmx.','...hmx.','...hmx.','...hx..','...hx..','...hmx.','....hmx','.....xx'],4],
  1:[13,2,['.hhm...','bhmmx..','bmmmmx.','.xhmmx.','.xhmmx.','.xhmmx.','.xhmmx.','..hmmx.','..xhmx.','..xhmx.','....hmx','.....hx'],7],
  2:[-5,3,['...mhh.','..xmmmb','.xmmmmb','.hmmm..','.hmx...','.hmx...','..hx...','..hx...','.hmx...','hmx....','hx.....'],4],
  short:{0:[14,3,['.hm..','bhmx.','bmmmx','..hmx','...mx','....x'],3],1:[13,2,['.hhm..','bhmmx.','bmmmmx','.xhmmx','..xhmx','....mx','.....x'],5],2:[-3,3,['..mh.','.xmmb','hmmmb','hmx..','hx...','x....'],3]}},
};
/** How many rows above the skull each mask starts (default 1) */
const HAIR_UP={bun:3,mohawk:3,quiff:2,flat:1,topknot:4,afro:2};

// Hats: a = main colour, b = second colour, c = third (defaults to white), d = dark. UPPER = lit.
const HATS_OW={
cap:[
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaabbbbaaaa.. ..bbbaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..aaabbbbbbaaa.. ..bbbaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..aaaaaaaaaaaa.. dddddddaaaaaaa.. ..aaaaddddaaaa..',
'..dddddddddddd.. ................ ................'],
capback:[ // worn back to front
'.....aaaaaa..... ....aaaaaaa..... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaabbaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaabbbbbbaaa..',
'..aaaaddddaaaa.. ..aaaaaaaaaaaa.. ..aaabbbbbbaaa..',
'..aaad....daaa.. ..aaaaaaaaadddd. ..aaaaaaaaaaaa..',
'................ ................ ..dddddddddddd..'],
beanie:[
'.......bb....... ........bb...... .......bb.......',
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..'],
beret:[
'....aaaaaaa..... ....aaaaaaaa.... .....aaaaaaa....',
'...aaaaaaaaaaaa. ...aaaaaaaaaaaa. .aaaaaaaaaaaa...',
'..aaaaaaaaaaaaaa ..aaaaaaaaaaaaaa aaaaaaaaaaaaaa..',
'..aaaaaaaaaaaaa. ..aaaaaaaaaaaaa. .aaaaaaaaaaaaa..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..'],
straw:[
'.....aaaaaa..... .....aaaaaa..... .....aaaaaa.....',
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'....bbbbbbbb.... ....bbbbbbbb.... ....bbbbbbbb....',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa',
'.dddddddddddddd. .dddddddddddddd. .aaaaaaaaaaaaaa.'],
brim:[ // battered wide-brim
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'...bbbbbbbbbb... ...bbbbbbbbbb... ...bbbbbbbbbb...',
'a..aaaaaaaaaa..a aa.aaaaaaaaaa.aa a..aaaaaaaaaa..a',
'aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa',
'..dddddddddddd.. ..dddddddddddd.. ..aaaaaaaaaaaa..'],
pith:[
'......aaaa...... ......aaaa...... ......aaaa......',
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'...aaaaaaaaaa... ...aaaaaaaaaaa.. ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'.dddddddddddddd. aadddddddddddaaa .aaaaaaaaaaaaaa.'],
scout:[ // campaign hat with four dents
'......aaaa...... .......aaa...... ......aaaa......',
'.....aaadaa..... .....aaaadaa.... .....aadaaa.....',
'....aaaadaaa.... ....aaaaadaaa... ....aaadaaaa....',
'....bbbbbbbb.... ....bbbbbbbbb... ....bbbbbbbb....',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaaa .aaaaaaaaaaaaaa.',
'aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa',
'..dddddddddddd.. ..dddddddddddd.. ................'],
bucket:[
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aaaaaaaaaaaaaa. aaaaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'..dddddddddddd.. .dddddddddddd... ................'],
rain:[ // sou'wester: turned up a little in front, long down the back
'.....aabaaa..... .....aaaaaa..... .....aaabaa.....',
'...aaaabaaaaa... ...aaaabaaaa.... ...aaaaabaaaa...',
'..aaaaabaaaaaa.. ..aaaaaabaaaaa.. ..aaaaaabaaaaa..',
'..aaaaabaaaaaa.. ..aaaaaabaaaaa.. ..aaaaaabaaaaa..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'aaaddddddddddaaa .aaaddddddaaaaaa aaaaaaaaaaaaaaaa',
'aa............aa ..........aaaaaa aaaaaaaaaaaaaaaa',
'................ .............aaa .aaaaaaaaaaaaaa.'],
feather:[ // green felt hat with a feather (Margo)
'............cc.. .........cc..... ..cc............',
'.....aaaa..cc... .....aaa.cc..... ...cc..aaaa.....',
'....aaaaaaacc... ....aaaaacc..... ...ccaaaaaaa....',
'...aaaaaaaacaa.. ...aaaaaacaaa... ...acaaaaaaaa...',
'...bbbbbbbbbbb.. ...bbbbbbbbbb... ...bbbbbbbbbb...',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaaa .aaaaaaaaaaaaaa.',
'.dddddddddddddd. aaaddddddddddaaa .aaaaaaaaaaaaaa.'],
paper:[ // folded paper crown
'..a..a....a..a.. ..a..a...a..a... ..a..a....a..a..',
'..aa.aa..aa.aa.. ..aa.aa.aa.aa... ..aa.aa..aa.aa..',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..aabaacaabaaa.. ..aabaacaabaaa.. ..aaaaaaaaaaaa..',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..dddddddddddd.. ................ ................'],
bottlecap:[ // the Bottlecap: a jagged little tin crown, bent on one side
'....a.a.a.a..... ....a.a.a.a..... .....a.a.a.a....',
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'....abbbbbba.... ....abbbbbba.... ....abbbbbba....',
'.....aaaaaa..... .....aaaaaa..... .....aaaaaa.....'],
mushroom:[
'.....aaaaaa..... .....aaaaaa..... .....aaaaaa.....',
'...aaaacbaaaa... ...aaaaacbaaa... ...aaaacbaaaa...',
'..acbaacbaaaaa.. ..acbaaacbaaaa.. ..aaabaaaaacba..',
'.aacbaaaaacbaaa. .aacbaaaaaacbaa. .aacbaaacbaaaaa.',
'aaaaaaacaaacbaaa aaaaaacbaaaaaaaa aaaaaaacbaaaacba',
'aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa',
'.dccccccccccccd. .dccccccccccccd. .dccccccccccccd.'],
hardhat:[
'......abba...... .....aabbaa..... ......abba......',
'....aaabbaaa.... ....aaabbaaaa... ....aaabbaaa....',
'...aaaabbaaaa... ...aaaabbaaaaa.. ...aaaabbaaaa...',
'..aaaaabbaaaaa.. ..aaaaaaaaaaaa.. ..aaaaabbaaaaa..',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'.aaaaaaaaaaaaaa. aaaaaaaaaaaaaa.. .aaaaaaaaaaaaaa.',
'..dddddddddddd.. .ddddddddddd.... ................'],
swat:[ // SWATCO field helmet: yellow shell, dark visor pushed up
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'.bbbbbbbbbbbbbb. .bbbbbbaaaaaaaa. .aaaaadddaaaaaa.',
'.bbccbbbbbbbbbb. .bccbbbaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ......aaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. .......aaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ........aaaaaaa. .aaaaaaaaaaaaaa.',
'................ ................ ..dddddddddddd..'],
courier:[ // peaked cap of the interstellar post
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. .aaaaaaaaaaaaaa. ..aaaaaaaaaaaa..',
'.aaaaaabbaaaaaa. .aabbaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'..aaaaabbaaaaa.. ..abbaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'..dddddddddddd.. .ddddddd........ ................'],
captain:[
'...cccccccccc... ...ccccccccccc.. ...cccccccccc...',
'..cccccccccccc.. ..cccccccccccccc ..cccccccccccc..',
'..ccccbbbbcccc.. ..ccbbcccccccccc ..cccccccccccc..',
'..aaaabbbbaaaa.. ..aabbaaaaaaaa.. ..aaaaaaaaaaaa..',
'..dddddddddddd.. .dddddddaaaaaa.. ..aaaaaaaaaaaa..'],
nurse:[
'....aaaaaaaa.... ....aaaaaaa..... ....aaaaaaaa....',
'....aaabbaaa.... ....aabbaaa..... ....aaaaaaaa....',
'...aaabbbbaaa... ....abbbbaa..... ...aaaaaaaaaa...',
'...ddddbbdddd... ....ddbbddd..... ................'],
toque:[ // chef
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'...aaadaadaaa... ...aaadaadaaa... ...aaadaadaaa...',
'...aaadaadaaa... ...aaadaadaaa... ...aaadaadaaa...',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..'],
turban:[
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaadaaa... ...aaadaaaaaaa.. ...aaadaaaaaa...',
'..aaaaadaaaaaa.. ..aadaaaaadaaa.. ..aaaaadaaaaaa..',
'.aaaadaaaaaadaa. .aadaaaadaaaaaa. .aadaaaaaadaaaa.',
'.aadaaaaaadaaaa. .aaaaaadaaaaada. .aaaaaadaaaaaaa.',
'..aaaaaaaaaaaa.. ...aaaaaaaaaaaa. ..aaaaaaaaaaaa..'],
wrap:[ // desert headscarf: covers hair, neck and one trailing tail
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'.aaaadaaadaaaaa. ..aaadaaaaaaaaa. .aaaaaaaaaaaaaa.',
'.bbbbbbbbbbbbbb. ..bbbbbbbbbbbbb. .bbbbbbbbbbbbbb.',
'.aa..........aa. ......aaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. .......aaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. .......aaaaaaaa. .aaaaaaaaaaaaaa.',
'.aaa........aaa. ......aaaaaaaaa. .aaaaaaaaaaaaaa.',
'..aaaaaaaaaaaa.. ....aaaaaaaaaaa. ..aaaaaaaaaaaa..',
'...aaadaaaaaa... .....aaaaaa.aaa. ....aaaaaaaaaa..',
'................ .............aa. ..........aaa...'],
hijab:[
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaa... ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aaa........aaa. ..aa..aaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ......aaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ......aaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ......aaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aaa........aaa. .....aaaaaaaaaa. .aaaaaaaaaaaaaa.',
'..aaaaaaaaaaaa.. ....aaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'...aaaadaaaaa... ....aaaaaaaaaa.. ..aaaaaaaaaaaa..',
'....aaaadaaa.... .....aaaaaaa.... ...aaaaaaaaaa...'],
hood:[
'.....aaaaaa..... .....aaaaaaa.... .....aaaaaa.....',
'...aaaaaaaaaa... ...aaaaaaaaaaa.. ...aaaaaaaaaa...',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaaa. ..aaaaaaaaaaaa..',
'.aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aadddddddddaaa. .aaadaaaaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. .aa...daaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ......daaaaaaaa. .aaaaaaaaaaaaaa.',
'.aa..........aa. ......daaaaaaaa. .aaaaaaaaaaaaaa.',
'.aaa........aaa. .....aaaaaaaaaa. .aaaaaaaaaaaaaa.',
'..aaaaaaaaaaaa.. ....aaaaaaaaaa.. ..aaaaaaaaaaaa..'],
headband:[
'................ ................ ................',
'................ ................ ................',
'................ ................ ................',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaaa. ..aaaaaaaaaaaa..',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaaaa ..aaaaaaaaaaaa..',
'................ .............aa. .......aaaa.....'],
bow:[
'.........aa..aa. ........aa..aa.. ................',
'.........aabbaa. ........aabbaa.. ................',
'.........aa..aa. ........aa..aa.. ................'],
boppers:[ // deely boppers
'...a........a... ....a......a.... ...a........a...',
'..aaa......aaa.. ...aaa....aaa... ..aaa......aaa..',
'...a........a... ....a......a.... ...a........a...',
'....d......d.... .....d....d..... ....d......d....',
'.....d....d..... ......d..d...... .....d....d.....',
'....bbbbbbbb.... .....bbbbbb..... ....bbbbbbbb....',
'...b........b... ....b......b.... ...b........b...'],
visor:[ // clerk's green eyeshade
'................ ................ ................',
'................ ................ ................',
'................ ................ ................',
'..bbbbbbbbbbbb.. ..bbbbbbbbbbbb.. ..bbbbbbbbbbbb..',
'.aaaaaaaaaaaaaa. aaaaaaa......... ................',
'..aaaaaaaaaaaa.. .aaaa........... ................'],
goggles:[ // pushed up on the forehead
'................ ................ ................',
'................ ................ ................',
'..aaaaaaaaaaaa.. ..aaaaaaaaaaaa.. ..aaaaaaaaaaaa..',
'...bcbb..bcbb... .bcba........... ................',
'...bbbb..bbbb... .bbba........... ................'],
veil:[ // beekeeper hat; the gauze itself is painted by owVeil
'.....aaaaaa..... .....aaaaaa..... .....aaaaaa.....',
'....aaaaaaaa.... ....aaaaaaaa.... ....aaaaaaaa....',
'....bbbbbbbb.... ....bbbbbbbb.... ....bbbbbbbb....',
'aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa',
'aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa aaaaaaaaaaaaaaaa'],
};
/** Rows above the skull where each hat mask starts */
const HAT_UP={rain:3,cap:1,capback:1,beanie:2,beret:1,straw:3,brim:3,pith:2,scout:3,bucket:3,feather:4,paper:3,bottlecap:3,mushroom:3,hardhat:2,swat:1,courier:2,captain:2,nurse:2,toque:4,turban:2,wrap:1,hijab:1,hood:1,headband:0,bow:2,boppers:6,visor:0,goggles:1,veil:2};
/** Hats that hide the hair on top (the mask is clipped below this skull row), or all of it */
const HAT_CLIP={rain:3,cap:3,capback:2,beanie:4,beret:2,straw:2,brim:2,pith:3,scout:2,bucket:2,feather:2,mushroom:2,hardhat:4,swat:9,courier:3,captain:3,toque:2,turban:3,wrap:99,hijab:99,hood:4,veil:1,paper:0};

/** Paint one view (0 down, 1 left, 2 up) of a text mask. pal maps letters to ramps. clipRow drops lines above that skull row. */
function owMask(p,rows,view,pal,x,y,up,o={}){
  const g=rows.map(r=>r.split(' ').filter(Boolean)[view]||''),on=(i,j)=>g[j]&&g[j][i]!==undefined&&g[j][i]!=='.';
  for(let j=0;j<g.length;j++){const sk=j-up;if(o.below!==undefined&&sk<o.below)continue;
    for(let i=0;i<g[j].length;i++){const ch=g[j][i];if(ch==='.')continue;
      const r=pal[ch];if(!r)continue;if(typeof r==='string'){p.set(x+i,y+sk,r);continue;}
      let t=2;if(!on(i+1,j)||!on(i,j+1)||(i>11&&!on(i+2,j)))t=1;else if(!on(i,j-1)||!on(i-1,j))t=3;
      if(o.shine&&t===2&&sk>=1&&sk<=2&&i>=4&&i<=6+(2-sk))t=sk===1?4:3;
      p.set(x+i,y+sk,r[t]);}}
}
/** The loose part of a haircut. What holds it and the rows next to it stay on the head; the rest is left behind when the head goes down, and flies out on every other step */
function owTail(p,S,q){const T=HAIR_TAIL[S.hairStyle];if(!T)return;const[x,y,rows,fix]=(S.build==='kid'?T.short:T)[q.view],v=q.view,h=S.hairR,out=q.fr===2?(v===2?-1:1):0,lean=q.lean+(q.run&&v===1?1:0),pal={x:h[1],m:h[2],h:h[3],b:S.bandR[2]};
  rows.forEach((r,j)=>{const loose=j>=fix;[...r].forEach((k,i)=>{if(pal[k])p.set(x+i+(loose?out+lean:q.lean),q.hy+y+j-(loose&&q.fr?1:0),pal[k]);});});}
/** The dark line round a finished person. With a tail hanging down the back no chink of daylight is left between neck, tail and what is worn there */
function owLine(p,S,view){p.outline();if(view!==1||!HAIR_TAIL[S.hairStyle])return;const W=p.w,d=p.d,on=i=>d[i]>>>24;for(let i=W;i<d.length-W;i++)if(!on(i)&&on(i-1)&&on(i+1)&&on(i-W)&&on(i+W)&&i%W>OW.X+10)d[i]=c32(S.hairR[0]);}
/** Skull rows as [first col, last col] */
const SKULL=[[4,11],[3,12],[2,13],[2,13],[2,13],[2,13],[2,13],[3,12],[4,11]];

/** Everything about the current pose, shared by the overworld part painters. */
function owPose(S,view,fr,o){
  const B=OWB[S.build]||OWB.normal,bob=fr?1:0,legTop=OW.G-B.l+1,ty=legTop-B.t+bob;
  return{B,b:B.b,fr,bob,legTop,ty,hip:legTop+bob,hy:ty-8,view,run:!!o.run&&fr>0,lean:o.run&&fr&&view===1?-1:0};
}

function owHead(p,S,q){
  const{hy,view}=q,s=S.skinR,x=q.lean;
  SKULL.forEach(([a,b],j)=>{for(let i=a;i<=b;i++)p.set(x+i,hy+j,j===8?s[i<8?2:1]:i>=b-(j>5?1:0)||j===7?s[view===1&&i<5?3:2]:s[3]);});
  if(view===1){p.set(x+1,hy+6,s[3]);p.set(x+8,hy+5,s[2]);p.set(x+8,hy+6,s[1]);p.set(x+9,hy+6,s[2]);}            // nose, ear
  if(view===0){p.rect(x+3,hy+2,3,1,s[4]);}
  if(view===2)return;
  owFace(p,S,q);
}
function owFace(p,S,q){
  const{hy,view}=q,x=q.lean,s=S.skinR,f=view===0,e=S.eyes||'';
  const ex=f?[5,10]:[4],dark=S.eyeDark||'#2a1c30';
  if(S.blush)for(const i of f?[4,11]:[5])p.set(x+i,hy+7,S.blush);
  if(S.freckles)for(const i of f?[4,11]:[3])p.set(x+i,hy+7,s[1]);
  for(const i of ex){
    if(S.shut){const o=x+i+(f&&i>7?1:-1);p.set(x+i,hy+6,dark);p.set(o,hy+6,dark);p.set(x+i,hy+5,s[2]);p.set(o,hy+5,s[3]);continue;}   // asleep
    if(e==='alien'){const w=f?(i<8?[3,4,5]:[10,11,12]):[2,3,4];w.forEach((k,n)=>{p.set(x+k,hy+4+(n===(i<8?0:2)?0:1)-1,dark);p.set(x+k,hy+4,dark);p.set(x+k,hy+5,dark);if(!(n===(i<8?2:0)&&f))p.set(x+k,hy+6,dark);});p.set(x+w[0]+(f&&i>8?1:0),hy+4,'#cfe8f0');continue;}
    if(e==='alienhappy'){const c=i-(f&&i<8?1:0)+(f&&i>8?1:0);p.set(x+c,hy+4,dark);p.set(x+c-1,hy+5,dark);p.set(x+c+1,hy+5,dark);p.set(x+c-1,hy+6,dark);p.set(x+c+1,hy+6,dark);continue;}
    if(e==='aliensleepy'){const c=i-(f&&i<8?1:0)+(f&&i>8?1:0);p.rect(x+c-1,hy+5,3,1,s[1]);p.rect(x+c-1,hy+6,3,1,dark);p.set(x+c-1,hy+6,'#8898b8');continue;}
    if(e==='sleepy'||e==='tired'){const o=x+i+(f&&i>7?1:-1);p.set(x+i,hy+5,s[0]);p.set(o,hy+5,s[0]);p.set(x+i,hy+6,dark);p.set(o,hy+6,'#f4ece8');if(S.bags)p.set(x+i,hy+7,mixHex(s[1],'#7a5a90',.5));continue;}
    if(e==='happy'){p.set(x+i,hy+5,dark);p.set(x+i-1,hy+6,dark);p.set(x+i+1,hy+6,dark);continue;}
    p.set(x+i,hy+5,dark);p.set(x+i,hy+6,dark);
    p.set(x+i+(f&&i>7?1:-1),hy+5,'#fbf8f4');p.set(x+i+(f&&i>7?1:-1),hy+6,'#e8dce0');
    if(S.lash)p.set(x+i+(f&&i>7?1:-1),hy+4,dark);
    if(S.bags)p.set(x+i,hy+7,mixHex(s[1],'#7a5a90',.5));
  }
  // beards sit under the glasses
  const br=S.beardR,bd=S.beard;
  if(bd==='full'||bd==='long'||bd==='curly'){for(let i=f?3:2;i<=(f?12:9);i++){p.set(x+i,hy+7,br[i<8?3:2]);if(i>3&&(f?i<12:i<9))p.set(x+i,hy+8,br[2]);}
    if(f){p.set(x+2,hy+6,br[2]);p.set(x+13,hy+6,br[1]);p.rect(x+7,hy+7,2,1,s[0]);}else{p.set(x+9,hy+5,br[2]);p.set(x+9,hy+6,br[2]);}
    const n=bd==='long'?3:1;for(let j=0;j<n;j++)for(let i=(f?5:3)+j;i<=(f?10:7)-j;i++)p.set(x+i,hy+9+j,br[i<7?2:1]);}
  if(bd==='stache'||bd==='full'&&0)for(const i of f?[5,6,7,8,9,10]:[1,2,3,4])p.set(x+i,hy+7,br[2]);
  if(bd==='bigstache'){for(const i of f?[4,5,6,7,8,9,10,11]:[1,2,3,4,5])p.set(x+i,hy+7,br[i<7?3:2]);if(f){p.set(x+4,hy+8,br[2]);p.set(x+11,hy+8,br[1]);}else p.set(x+5,hy+8,br[1]);}
  if(bd==='goatee')for(const i of f?[6,7,8,9]:[2,3,4])p.set(x+i,hy+8,br[2]);
  if(bd==='stubble')for(const i of f?[4,5,6,7,8,9,10,11]:[2,3,4,5,6,7])p.set(x+i,hy+(i%2?7:8),mixHex(s[2],br[1],.35));
  const g=S.glasses,gc=S.glassesC||'#1c1824';
  if(g==='square'){for(const i of f?[3,9]:[2]){const w=4;p.rect(x+i,hy+4,w,3,gc);p.set(x+i+1,hy+5,'#98a4cc');}if(f)p.rect(x+7,hy+4,2,1,gc);else p.rect(x+6,hy+4,3,1,gc);}
  if(g==='round'||g==='small'){for(const i of f?[4,9]:[3]){p.rect(x+i,hy+4,3,1,gc);p.set(x+i+(i===4||!f?0:2),hy+5,'#d8f0ff');p.set(x+i+(i===4||!f?2:0),hy+5,'#d8f0ff');p.rect(x+i,hy+7,3,1,mixHex(gc,s[2],.35));}if(f)p.rect(x+7,hy+4,2,1,gc);else p.rect(x+6,hy+4,3,1,gc);}
  if(g==='big'){ // as big as saucers, and her eyes with them
    for(const i of f?[3,9]:[2]){const w=4;p.rect(x+i,hy+3,w,1,gc);p.rect(x+i,hy+7,w,1,mixHex(gc,s[2],.3));for(let j=4;j<7;j++){p.set(x+i-1,hy+j,gc);p.set(x+i+w,hy+j,gc);p.rect(x+i,hy+j,w,1,j===4?'#eefaff':'#cfeaf6');}const e=x+i+(f?(i<8?2:1):1);p.rect(e,hy+5,1,2,dark);p.set(e,hy+4,dark);p.set(e+(f&&i>8?1:-1),hy+4,'#ffffff');}if(!f)p.rect(x+7,hy+4,2,1,gc);}
  if(g==='shades'){for(const i of f?[4,9]:[2]){p.rect(x+i,hy+5,3,2,gc);p.set(x+i,hy+5,'#7080a8');}if(f)p.rect(x+7,hy+5,2,1,gc);else p.rect(x+5,hy+5,4,1,gc);}
  if(S.paint)for(const i of f?[4,5,10,11]:[3,4])p.set(x+i,hy+7,S.paint);
}

/** Legs. bottom: pants | shorts | skirt (skirt itself is part of the torso) | trunks | pjs */
function owLegs(p,S,q){
  const{B,b,hip,fr,view,run}=q,G=OW.G,r=S.bottomR,s=S.skinR,sh=S.shoesR,boot=S.boots?3:2,bot=S.bottom;
  const px=(x,y,k,n)=>{ // colour of one leg pixel: n rows below the hip
    if(bot==='shorts')p.set(x,y,n<2?r[k]:s[k+1]);else if(bot==='skirt'||bot==='trunks')p.set(x,y,n<1?r[k]:s[k+1]);else if(bot==='pjs')p.set(x,y,(n&1)?r[k]:r[Math.min(4,k+1)]);else p.set(x,y,r[k]);};
  if(view!==1){
    const lx=b<0?6:5-(b>1?1:0),w=8-lx;
    for(const sd of[-1,1]){const fwd=fr&&((fr===1)===(sd<0)),rear=fr&&!fwd,x0=sd<0?lx:8,end=G-(rear?(run?2:1):0),top=end-(rear?1:boot)+1;
      for(let y=hip-1;y<=end;y++)for(let i=0;i<w;i++){const inner=sd<0?i===w-1:i===0,k=inner?0:rear?1:sd<0?2:1+(i===w-1?0:1);
        if(y>=top)p.set(x0+i,y,sh[inner?0:rear?1:y===top?3:2]);else px(x0+i,y,Math.max(0,inner?1:k),y-hip);}
      if(S.cargo&&!rear)p.rect(sd<0?x0:x0+w-1,hip+1,1,2,r[0]);
      if(!rear){const ox=sd<0?x0-1:x0+w;if(b>=0&&view===0)p.set(ox,G,sh[1]);}}
    return;}
  // side view, facing left
  const leg=(dx,near,lift,toe)=>{const k=near?2:1,x0=6+(b<0?1:0),w=b<0?2:3+(b>1?1:0),n=G-lift-hip+1;
    for(let j=0;j<n;j++){const y=hip+j,off=Math.round(dx*(j+1)/n);const isShoe=j>=n-boot;
      for(let i=0;i<w;i++){if(isShoe)p.set(x0+i+off,y,sh[near?(j===n-boot?3:2):1]);else px(x0+i+off,y,i===w-1?Math.max(0,k-1):k,j);}
      if(isShoe&&j===n-1&&toe)p.set(x0-1+off,y,sh[near?2:1]);}};
  for(let i=6-(b>1?1:0);i<=9+(b>1?1:0);i++)p.set(i,hip-1,r[1]);
  const st=run?4:3;
  if(!fr){leg(1,false,0,0);leg(0,true,0,1);}
  else if(fr===1){leg(st,false,1,0);leg(-st+1,true,0,1);}
  else{leg(-st+1,false,0,1);leg(st,true,1,0);}
  if(S.cargo&&!fr){p.rect(7,hip+1,2,2,r[1]);p.rect(7,hip+1,2,1,r[3]);}
}

/** One hanging or swinging arm in front/back view. sd -1 = screen left */
function owArmFB(p,S,q,sd,o={}){
  const{b,ty,B,fr,view,run}=q,r=S.sleeveR,s=S.skinR,oX=sd<0?3-b:12+b,iX=sd<0?4-b:11+b;
  const fwd=fr&&((fr===1)===(sd>0)),rear=fr&&!fwd,len=Math.min(B.t-2,5+(B.t>8?1:0)),sl=S.sleeve==='short'?2:S.sleeve==='none'?0:99;
  const end=len-(rear?1:0)-(run&&fwd?1:0),sh=fwd&&view===0?-sd:0;
  for(let j=0;j<=end;j++){const y=ty+1+j,ox=oX+(j>=end-1?sh:0),ix=iX+(j>=end-1?sh:0),hand=j>=end-(S.glove?1:0),c=hand?(S.gloveR||s):j<sl?r:s,d=c===s?1:0;
    if(hand&&rear&&view===0)continue;
    p.set(ox,y,c[(sd<0?3:2)-(d&&sd>0?0:0)]);p.set(ix,y,c[hand?2:1]);
    if(j===0&&sl>0)p.set(ix,y,r[2]);}
  if(b>=2)for(let j=1;j<=end;j++)p.set(oX-sd,ty+1+j,(j<sl?r:s)[sd<0?3:1]);
}

/** The torso and everything worn on it. */
function owTorso(p,S,q){
  const{B,b,ty,hip,view,legTop,bob}=q,r=S.topR,r2=S.top2R,s=S.skinR,G=OW.G,top=S.top,H=B.t,br=S.bottomR,inR=S.innerR;
  const x0=view===1?5-(b>1?1:0):5-b-(b<0?-0:0),x1=view===1?10+(b>0?1:0)+(b>2?1:0):10+b;
  const lit=(x,y,c)=>{p.set(x,y,c[x===x0?3:x>=x1-(b>1?1:0)?1:2]);};
  const fill=(y0,y1,c,g=0)=>{for(let y=y0;y<=y1;y++)for(let x=x0-g;x<=x1+g;x++)p.set(x,y,c[x<=x0-g?3:x>=x1+g?1:2]);};
  // base
  const body=top==='bare'?s:top==='overalls'?r:r;
  if(view!==1)for(let x=x0-1+(b<0?1:0);x<=x1+1-(b<0?1:0);x++)p.set(x,ty,body[x<6?3:2]);
  fill(ty,hip-1,body);
  const mid=view===0,sideF=view===1,back=view===2;
  switch(top){
    case'jacket':case'hoodie':case'bomber':{
      if(mid){for(let y=ty;y<hip-1;y++){p.set(7,y,inR[3]);p.set(8,y,inR[2]);}p.set(6,ty+1,r[3]);p.set(9,ty+1,r[1]);if(top!=='jacket'||S.zip)for(let y=ty+3;y<hip;y++){p.set(7,y,r[1]);p.set(8,y,r[2]);}
        if(top==='hoodie'){p.set(6,ty+1,r2[3]);p.set(9,ty+1,r2[2]);p.set(6,ty+2,WHITE);p.set(9,ty+2,WHITE);p.rect(6,hip-3,4,1,r[1]);}}
      if(sideF&&top!=='hoodie'){p.set(x0,ty+2,inR[2]);p.set(x0,ty+3,inR[2]);}
      if(back&&top==='hoodie')p.rect(5,ty,6,2,r[1]);
      for(let x=x0;x<=x1;x++)p.set(x,hip-1,r2[x<8?2:1]);
      if(top==='bomber'){for(let x=x0;x<=x1;x++)p.set(x,ty+3,r2[3]);}break;}
    case'tee':case'sweater':{if(S.print&&mid){const c=S.print;p.rect(7,ty+2,2,2,c);}
      if(top==='sweater'){for(let x=x0;x<=x1;x++)p.set(x,hip-1,r[1]);if(!back)for(let x=x0;x<=x1;x++)if(x&1)p.set(x,ty+3,r2[3]);}break;}
    case'stripes':for(let y=ty;y<hip;y++)if((y-ty)%2===1)for(let x=x0;x<=x1;x++)p.set(x,y,r2[x===x0?3:x===x1?1:2]);break;
    case'plaid':for(let y=ty;y<hip;y++)for(let x=x0;x<=x1;x++)if((y-ty)%3===1||x%3===0)p.set(x,y,((y-ty)%3===1&&x%3===0)?r2[1]:r2[2]);break;
    case'hawaiian':for(const[a,c]of[[5,1],[8,2],[6,4],[10,4],[9,0],[7,6]])if(a<=x1)p.set(a,ty+c,r2[3]);if(mid)p.set(7,ty+1,s[2]);break;
    case'shirt':case'uniform':{
      if(mid){p.set(6,ty+1,r[4]);p.set(9,ty+1,r[3]);for(let y=ty+2;y<hip-1;y+=2)p.set(8,y,top==='uniform'?r2[3]:r[1]);
        if(top==='uniform'){p.set(6,ty+1,r2[3]);p.set(9,ty+1,r2[2]);p.set(10,ty+2,r2[4]);}}
      if(top==='uniform'){for(let x=x0;x<=x1;x++)p.set(x,hip-2,S.beltC||INKY);if(mid)p.set(7,hip-2,r2[4]);}break;}
    case'vest':{ // sleeves & shirt in sleeveC, waistcoat on top
      if(mid){for(let y=ty;y<hip;y++){p.set(7,y,inR[3]);p.set(8,y,inR[2]);}p.set(5,ty+2,r[4]);p.set(10,ty+2,r[3]);p.set(5,ty+4,r[1]);p.set(6,ty+4,r[1]);p.set(9,ty+4,r[1]);p.set(10,ty+4,r[0]);}
      if(sideF){p.rect(x0+1,ty+4,2,1,r[1]);p.set(x0,ty+1,inR[2]);}break;}
    case'suit':{
      if(mid){p.set(7,ty+1,WHITE);p.set(8,ty+1,WHITE);p.set(7,ty+2,S.tieC||WHITE);p.set(8,ty+2,WHITE);p.set(7,ty+3,S.tieC||r[1]);p.set(6,ty+1,r[1]);p.set(9,ty+1,r[1]);p.set(6,ty+2,r[1]);p.set(9,ty+2,r[1]);for(let y=ty+4;y<hip;y++)p.set(8,y,r[1]);}
      if(sideF)p.set(x0,ty+1,WHITE);break;}
    case'coat':{ // long coat over something
      const cb=Math.min(G-1,legTop+Math.max(1,B.l-3)+bob);
      for(let y=hip;y<=cb;y++)for(let x=x0-(view===1?0:0);x<=x1+(view===1?1:0);x++)p.set(x,y,r[x===x0?3:x>=x1?1:2]);
      if(mid){for(let y=ty;y<=cb;y++){p.set(7,y,y<hip?inR[3]:br[1]);p.set(8,y,y<hip?inR[2]:br[0]);}p.set(6,ty+1,r[4]);p.set(6,ty+2,r[1]);p.set(9,ty+1,r[3]);p.set(9,ty+2,r[1]);if(S.tieC){p.set(8,ty+1,S.tieC);p.set(8,ty+2,S.tieC);p.set(7,ty+3,S.tieC);}
        p.set(10,ty+4,r[1]);p.set(5,ty+4,r[1]);if(S.coatOpen===false)for(let y=ty+3;y<=cb;y++){p.set(7,y,r[2]);p.set(8,y,r[1]);}
        if(S.beltC)p.rect(x0,hip-2,x1-x0+1,1,S.beltC);}
      else if(back){p.set(7,cb,r[1]);p.set(8,cb,r[1]);p.set(7,cb-1,r[1]);if(S.beltC)p.rect(x0,hip-2,x1-x0+1,1,S.beltC);}
      else{p.set(x0,ty+1,inR[2]);p.set(x0,ty+2,inR[2]);if(S.beltC)p.rect(x0,hip-2,x1-x0+1,1,S.beltC);}
      break;}
    case'dress':{ // flares over the legs
      const end=Math.min(G-2,legTop+1+bob),c=S.skirtR||r;
      for(let y=hip-1;y<=end;y++){const g=y-hip+1>1?1:y-hip+1;for(let x=x0-g;x<=x1+g;x++)p.set(x,y,c[x<=x0-g?3:x>=x1+g-1?1:(x+g)%3===0?1:2]);}
      for(let x=x0;x<=x1;x++)p.set(x,hip-2,r2[x<8?2:1]);
      if(S.dots&&view!==2)for(const[a,d]of[[6,1],[9,2],[5,B.t],[8,B.t+1],[10,B.t]])p.set(a,ty+d,r2[4]);
      if(mid){p.set(6,ty+1,r2[3]);p.set(9,ty+1,r2[2]);}break;}
    case'apron':{const a=r2;if(!back){const l=mid?6:x0,w=mid?4:3;for(let y=ty+2;y<=Math.min(G-2,hip+1);y++)for(let x=(y>hip-3&&mid?5:l);x<=(y>hip-3&&mid?10:l+w-1);x++)p.set(x,y,a[x===l?3:2]);if(mid){p.set(6,ty+1,a[2]);p.set(9,ty+1,a[2]);p.rect(6,hip-1,4,1,a[1]);}}
      else{p.rect(x0,hip-2,x1-x0+1,1,a[2]);p.set(8,hip-1,a[2]);p.set(7,ty+1,a[2]);p.set(8,ty+1,a[2]);}break;}
    case'overalls':{const a=br;for(let y=ty+3;y<hip;y++)for(let x=x0;x<=x1;x++)p.set(x,y,a[x===x0?3:x===x1?1:2]);
      if(mid){for(const x of[5,10]){p.set(x,ty+1,a[2]);p.set(x,ty+2,a[2]);}p.set(6,ty+2,a[2]);p.set(7,ty+2,a[3]);p.set(8,ty+2,a[2]);p.set(9,ty+2,a[2]);p.set(5,ty+3,S.buttonC||'#f0c840');p.set(10,ty+3,S.buttonC||'#f0c840');p.rect(7,ty+4,2,1,a[1]);}
      else if(back){p.set(6,ty+1,a[2]);p.set(9,ty+1,a[2]);p.set(7,ty+2,a[2]);p.set(8,ty+2,a[2]);}else{p.set(7,ty+1,a[2]);p.set(6,ty+2,a[2]);}break;}
    case'poncho':{const h=H+(B.l>4?1:0);
      for(let j=0;j<h;j++){const g=Math.min(3,1+(j>>1)),y=ty+j;for(let x=x0-g;x<=x1+g;x++){const band=j===3||j===h-2;p.set(x,y,(band?r2:r)[x<=x0-g+1?3:x>=x1+g-1?1:2]);}if(j===h-1)for(let x=x0-g;x<=x1+g;x++)if(x&1)p.set(x,y+1,r[1]);}
      if(mid){p.set(7,ty+1,r[1]);p.set(8,ty+1,r[1]);}break;}
    case'robe':{const end=G-1;for(let y=hip;y<=end;y++){const g=y>hip+1?1:0;for(let x=x0-g;x<=x1+g;x++)p.set(x,y,r[x<=x0-g?3:x>=x1+g-1?1:2]);}
      const l=view===1?x0:7;if(!back)for(let y=ty+1;y<=end;y++){p.set(l,y,r2[3]);if(mid)p.set(l+1,y,r2[2]);}for(let x=x0;x<=x1;x++){p.set(x,hip-2,S.beltC||r2[1]);p.set(x,end,r2[2]);}break;}
    case'tank':if(!back){p.set(x0,ty,s[3]);p.set(x1,ty,s[2]);if(mid){p.set(7,ty,s[2]);p.set(8,ty,s[2]);p.set(7,ty+1,s[2]);}}break;
    case'bare':{if(mid){p.set(6,ty+2,s[2]);p.set(7,ty+2,s[1]);p.set(8,ty+2,s[1]);p.set(9,ty+2,s[2]);p.set(7,ty+4,s[2]);p.set(8,ty+4,s[1]);}
      for(let x=x0;x<=x1;x++){p.set(x,hip-1,br[x===x0?3:x===x1?1:2]);p.set(x,hip-2,S.beltC||'#e8b830');}if(mid)p.rect(7,hip-2,2,1,'#fff0a0');break;}
    case'raincoat':{for(let y=hip;y<=hip+1;y++)for(let x=x0;x<=x1;x++)p.set(x,y,r[x===x0?3:x===x1?1:2]);if(mid)for(let y=ty+1;y<=hip+1;y+=2)p.set(8,y,r2[1]);if(back)p.rect(5,ty,6,2,r[1]);break;}
  }
  if(S.sash&&!back){const c=S.sash;for(let j=0;j<H;j++)p.set(mid?Math.round(5+j*.85):x0+Math.min(3,j>>1),ty+j,c[2]);if(mid){p.set(7,ty+2,'#f8e060');p.set(9,ty+4,'#e85040');}}
}

/** Side-view arm: a two-pixel line swinging from the shoulder */
function owArmSide(p,S,q,near){
  const{ty,B,fr,b}=q,r=S.sleeveR,s=S.skinR,len=Math.min(B.t-2,5),swing=fr?(((fr===1)===near)?1:-1):0;
  if(!fr&&!near)return;const reach=(q.run?4:3)*swing,x0=7+(b>1?0:0)+(near?0:-1),sl=S.sleeve==='short'?2:S.sleeve==='none'?0:99;
  for(let j=0;j<=len;j++){const u=j/len,x=x0+Math.round(reach*u*(.6+.4*u)),y=ty+1+j-(fr&&j===len?1:0),hand=j===len,c=hand?(S.gloveR||s):j<sl?r:s,d=near?0:-1;
    p.set(x,y,c[(hand?3:3)+d]);p.set(x+1,y,c[(hand?2:2)+d]);if(near&&!hand)p.set(x+2,y,c===s?S.topR[1]:c[0]);}
}

/** Things carried, worn on the back or round the neck. phase: 'back' (before body), 'body' (over torso, under head), 'front' (last) */
function owExtras(p,S,q,phase){
  const{ty,hip,view,hy,b,B,bob}=q,G=OW.G,f=view===0,l=view===1,u=view===2;
  for(const e of S.extra){const[k,c1,c2]=Array.isArray(e)?e:[e];const r=c1?ramp(c1):null;
    if(k==='backpack'){const a=r||ramp('#d8a038'),d=ramp(c2||'#7a4a28');
      if(f&&phase==='back'){p.rect(2,ty+1,1,4,a[1]);p.rect(13,ty+1,1,4,a[0]);}
      if(f&&phase==='body'){for(let y=ty+1;y<ty+4;y++){p.set(5,y,d[2]);p.set(10,y,d[1]);}}
      if(l&&phase==='body'){for(let y=ty;y<=ty+6;y++)for(let x=11;x<=14;x++)if(!((y===ty||y===ty+6)&&x===14))p.set(x,y,a[y<ty+2?3:x===14?1:2]);p.rect(11,ty+3,4,1,d[1]);p.rect(12,ty+4,2,2,a[3]);p.rect(8,ty,3,1,d[2]);}
      if(u&&phase==='body'){for(let y=ty;y<=ty+7;y++)for(let x=4;x<=11;x++)if(!((y===ty+7||y===ty)&&(x===4||x===11)))p.set(x,y,a[x===4?3:x===11?1:2]);p.rect(4,ty+3,8,1,d[1]);p.rect(5,ty+1,6,1,a[3]);p.rect(6,ty+5,4,2,a[1]);p.rect(6,ty+4,4,1,a[3]);p.set(7,ty+3,'#f8e080');p.set(8,ty+3,'#f8e080');}}
    if(k==='pack'){ // a hiker's tower of a pack with a bedroll
      const a=r,d=ramp(c2);if(f&&phase==='back'){for(let y=ty-5;y<ty+5;y++){p.set(1,y,a[2]);p.set(2,y,a[1]);p.set(13,y,a[1]);p.set(14,y,a[0]);}p.rect(0,ty-4,2,3,d[2]);p.rect(14,ty-4,2,3,d[1]);}
      if(f&&phase==='body')for(let y=ty+1;y<ty+4;y++){p.set(5,y,a[1]);p.set(10,y,a[0]);}
      if(l&&phase==='body'){for(let y=ty-4;y<=ty+6;y++)for(let x=11;x<=15;x++)p.set(x,y,a[y<ty-1?3:x===15?1:2]);p.ball(13.5,ty-5,2.5,1.5,d);p.rect(11,ty+2,5,1,a[1]);}
      if(u&&phase==='front'){for(let y=ty-4;y<=ty+6;y++)for(let x=3;x<=12;x++)p.set(x,y,a[x===3?3:x>=11?1:2]);p.rect(2,ty-6,12,3,d[2]);p.rect(2,ty-6,12,1,d[3]);p.set(4,ty-5,d[0]);p.set(11,ty-5,d[0]);p.rect(3,ty+1,10,1,a[1]);p.rect(5,ty+3,6,2,a[3]);}}
    if(k==='net'){ // butterfly net carried upright on the back
      const X=f?14:l?13:1,ph=u?'front':'back';if(phase===ph){p.line(X,ty+6,X,hy-1,'#b88850');const cx=f?13:l?13:3,cy=hy-3;p.ell(cx,cy,3,2.5,'#d8ecf4');p.ring(cx,cy,3,2.5,'#4a90c8');p.set(cx-1,cy,'#ffffff');p.set(cx+1,cy+1,'#a8c8d8');}}
    if(k==='rake'){const X=f?14:l?13:1;if(phase===(u?'front':'back')){p.line(X,ty+6,X,hy-1,'#a87848');p.rect(X-2,hy-2,5,1,'#8890a0');for(const i of[-2,0,2])p.rect(X+i,hy-4,1,2,'#b8c0d0');}}
    if(k==='guitar'){const a=ramp(c1||'#c86a30');if(f&&phase==='back'){p.line(12,ty+1,15,hy+2,'#5a3420');p.rect(14,hy,2,2,'#3a2418');p.ell(3,hip-1,1.5,2.5,a[1]);}
      if(f&&phase==='body')for(let j=0;j<5;j++)p.set(5+j,ty+j,'#3a2a3a');
      if(l&&phase==='body'){p.ball(12,ty+5,2.4,3,a);p.line(12,ty+1,13,hy+1,'#5a3420',1);p.rect(12,hy-1,2,2,'#3a2418');}
      if(u&&phase==='front'){p.line(8,ty+2,13,hy+2,'#5a3420',2);p.rect(12,hy,3,2,'#3a2418');p.ball(6,ty+5,3.4,3,a);p.ball(8,ty+2.5,2.2,2,a);p.set(7,ty+4,'#2a1810');p.set(6,ty+4,'#2a1810');}}
    if(k==='jar'){if(phase==='front'&&!u){const X=f?11:2,Y=ty+3;p.rect(X,Y,4,4,'#c8f0f4');p.rect(X,Y-1,4,1,c1||'#d84838');p.set(X,Y+1,'#ffffff');p.rect(X+1,Y+2,2,1,'#48a048');p.set(X+3,Y+3,'#88c0d0');}
      if(phase==='front'&&u){p.rect(12,ty+3,2,3,'#c8f0f4');p.rect(12,ty+2,2,1,'#d84838');}}
    if(k==='magnifier'){if(phase==='front'){const X=f?13:l?3:13,Y=ty+3;p.line(X,Y+1,X-(l?-1:1),Y+3,'#7a4a28');p.ell(X,Y-1,2,2,'#d8f4ff');p.ring(X,Y-1,2,2,'#e8b038');p.set(X-1,Y-2,'#ffffff');}}
    if(k==='scarf'&&phase==='body'){p.rect(f?5:4,ty,f?6:7,2,r[2]);p.rect(f?5:4,ty,3,1,r[3]);if(f)p.rect(9,ty+1,2,4,r[1]);if(l)p.rect(10,ty+1,3,2,r[1]);if(u)p.rect(8,ty+1,2,4,r[1]);}
    if(k==='kerchief'&&phase==='body'&&!u){p.rect(5,ty,6,1,r[2]);p.rect(f?6:5,ty+1,f?4:3,1,r[3]);if(f)p.rect(7,ty+2,2,1,r[1]);}
    if(k==='bowtie'&&phase==='body'&&!u){if(f){p.set(6,ty+1,r[2]);p.set(9,ty+1,r[2]);p.set(7,ty+1,r[1]);p.set(8,ty+1,r[1]);}else p.rect(4,ty+1,2,1,r[2]);}
    if(k==='pearls'&&phase==='body'&&!u)for(const x of f?[5,7,9]:[5,7])p.set(x,ty+1,'#fff8f0');
    if(k==='gasmask'&&phase==='body'&&!u){p.rect(f?6:4,ty+1,f?4:3,2,'#4a5060');p.set(f?6:4,ty+2,'#a8b0c0');if(f)p.set(9,ty+2,'#a8b0c0');}
    if(k==='slash'&&phase==='body'&&!l){p.rect(6,ty+2,4,3,'#2a2430');p.set(6,ty+4,'#f04030');p.set(7,ty+3,'#f04030');p.set(8,ty+3,'#f04030');p.set(9,ty+2,'#f04030');}
    if(k==='stetho'&&phase==='body'&&f){p.set(6,ty+1,'#58606c');p.set(6,ty+2,'#58606c');p.set(9,ty+1,'#58606c');p.set(9,ty+2,'#58606c');p.set(9,ty+3,'#c8d0d8');}
    if(k==='clipboard'&&phase==='front'&&!u){const X=f?3:3;p.rect(X-1,ty+3,4,5,'#a87040');p.rect(X,ty+4,2,3,'#fbf8f0');p.set(X,ty+3,'#c8ccd4');}
    if(k==='cup'&&phase==='front'&&!u){const X=f?11:2;p.rect(X,ty+4,3,3,'#fbf8f0');p.rect(X,ty+4,3,1,'#6a3c20');p.set(X+1,ty+2,'#ffffff');}
    if(k==='wrench'&&phase==='front'&&!u){const X=f?13:3;p.rect(X,ty+2,1,6,'#a8b0c0');p.set(X-1,ty+1,'#c8d0dc');p.set(X+1,ty+1,'#c8d0dc');}
    if(k==='torch'&&phase==='front'&&!u){const X=f?12:3;p.rect(X,ty+5,2,3,'#383848');p.rect(X-(l?1:0),ty+7-(l?2:0),2+(l?0:1),1,'#fff0a0');}
    if(k==='oar'&&phase===(u?'front':'back')){const X=f?14:l?12:1;p.line(X,G-1,X,hy-2,'#b88850');p.rect(X-1,hy-6,3,5,'#d8b070');}
    if(k==='staff'&&phase===(u?'back':'front')){const X=f?14:l?2:1;p.line(X,G,X,hy+1,c1||'#8a5a34');p.set(X,hy,c2||'#58d0d8');p.set(X,hy+1,c2||'#58d0d8');}
    if(k==='cane'&&phase==='front'){const X=f?13:2;p.line(X,G,X,ty+5,'#7a4a28');p.set(X-1,ty+5,'#7a4a28');}
    if(k==='rod'&&phase===(u?'back':'front')){const X=f?14:l?2:1;p.line(X,ty+6,X+(l?-1:1),hy-5,'#8a6038');}
    if(k==='bag'&&phase==='front'){const X=f?2:l?8:13;if(!u)for(let j=0;j<4;j++)p.set(f?9-j:8,ty+j+1,r[0]);p.rect(X-1,hip-2,4,3,r[2]);p.rect(X-1,hip-2,4,1,r[3]);p.rect(X-1,hip,4,1,r[1]);}
    if(k==='cape'){if(f&&phase==='back')for(let y=ty;y<=G-1;y++){const g=Math.min(3,1+((y-ty)>>2));for(let x=4-b-g;x<=11+b+g;x++)p.set(x,y,r[x<8?1:0]);}
      if(f&&phase==='body'){p.rect(4-b,ty,2,2,r[3]);p.rect(10+b,ty,2,2,r[2]);}
      if(l&&phase==='body')for(let y=ty;y<=G-1;y++){const g=1+((y-ty)>>2);for(let x=9;x<=11+b+g;x++)p.set(x,y,r[x===9?3:x>10+b+g?1:2]);}
      if(u&&phase==='body')for(let y=ty;y<=G-1;y++){const g=Math.min(3,1+((y-ty)>>2));for(let x=4-b-g;x<=11+b+g;x++)p.set(x,y,r[x<6-b?3:x>10+b||x===8?1:2]);}}
    if(k==='wings'){/* hook for costumes */}
    if(k==='headset'&&phase==='front'&&!u){p.set(f?2:8,hy+5,INKY);p.set(f?2:8,hy+6,INKY);p.set(f?3:7,hy+7,INKY);p.set(f?4:6,hy+8,INKY);}
    if(k==='earring'&&phase==='front'&&!u){p.set(f?2:8,hy+7,c1||'#f8d048');if(f)p.set(13,hy+7,c1||'#f8d048');}
    if(k==='tray'&&phase==='front'&&!u){p.rect(f?9:0,ty+3,6,1,'#c8ccd4');p.rect(f?11:2,ty+1,2,2,'#e85040');}
    if(k==='ledger'&&phase==='front'&&!u){p.rect(f?3:2,ty+4,4,3,'#7a3038');p.rect(f?4:3,ty+4,3,2,'#fbf0d8');}
  }
}
/** Beekeeper's gauze: a see-through curtain, either over the face or thrown back */
function owVeil(p,q,down){const{hy,view}=q,mesh='#fbfaf0';
  const x0=down?1:view===1?9:2,x1=down?14:view===1?15:13;if(!down&&view===0)return;
  for(let y=hy+3;y<=hy+9;y++)for(let x=x0;x<=x1;x++){if(y===hy+9&&(x<x0+2||x>x1-2))continue;const edge=x===x0||x===x1||y===hy+9;if(edge||((x+y)%2===0&&!(down&&view<2&&y>hy+3&&y<hy+7&&x>(view?1:3)&&x<(view?8:12))))p.set(x,y,edge?mesh:down?'#f4f0e4a0':'#fbfaf0d0');}}
/** Wrestling masks. Horned = El Rey's rhinoceros beetle, with a huge forward horn. */
function owMaskHead(p,S,q){const{hy,view}=q,x=q.lean,r=S.maskR,r2=S.mask2R;
  SKULL.forEach(([a,b],j)=>{for(let i=a;i<=b;i++){if(view===0&&j>=7&&i>5&&i<10)continue;if(view===1&&j>=7&&i<5)continue;p.set(x+i,hy+j,r[i<=a+1&&j<5?3:i>=b-1||j>=7?1:2]);}});
  if(view===0){for(const[i,w]of[[3,4],[9,4]])p.rect(x+i,hy+4,w,3,r2[3]);for(const i of[5,10]){p.rect(x+i,hy+5,1,2,'#1c1420');}p.set(x+4,hy+5,WHITE);p.set(x+11,hy+5,WHITE);p.rect(x+7,hy,2,4,r2[2]);}
  if(view===1){p.rect(x+3,hy+4,4,3,r2[3]);p.rect(x+4,hy+5,1,2,'#1c1420');p.set(x+3,hy+5,WHITE);p.rect(x+5,hy,4,1,r2[2]);if(!HAIR_TAIL[S.hairStyle]){p.rect(x+13,hy+4,2,1,r2[2]);p.rect(x+13,hy+6,2,1,r2[1]);}}
  if(view===2){p.rect(x+7,hy,2,8,r2[2]);for(let j=1;j<8;j+=2){p.set(x+6,hy+j,r2[3]);p.set(x+9,hy+j,r2[3]);}}
  if(S.horn){const h=ramp(S.horn);if(view===0){p.limb([[x+7.5,hy+2],[x+7.5,hy-2]],1.6,1.2,h);p.rect(x+6,hy-3,4,1,h[2]);for(const[i,k]of[[5,3],[10,1]]){p.set(x+i,hy-4,h[k]);p.set(x+i+(i<7?-1:1),hy-5,h[k]);p.set(x+i+(i<7?-1:1),hy-6,h[k]);}}
    if(view===1){p.limb([[x+6,hy+1],[x+2,hy-2],[x-1,hy-5]],1.8,.8,h);p.set(x-2,hy-6,h[3]);p.set(x,hy-7,h[3]);p.set(x+1,hy-6,h[2]);p.limb([[x+1,hy+5],[x-2,hy+3]],1,.5,h);}
    if(view===2)p.limb([[x+7.5,hy+1],[x+7.5,hy-3]],1.6,1,h);}
}
/** Put a person together, facing 0 down | 1 left | 2 up, and outline them. */
/** The top of a pair of waders: up to the chest, with a strap over each shoulder. Long coats and ponchos go over them. */
function owWaders(p,S,q){if(['poncho','robe','raincoat','coat'].includes(S.top))return;const{b,ty,hip,view}=q,r=S.bottomR,s=view===1,x0=s?5-(b>1?1:0):5-b,x1=s?10+(b>0?1:0):10+b;p.at(OW.X+(s?q.lean:0),0);
  for(let y=hip-4;y<hip;y++)for(let x=x0;x<=x1;x++)p.set(x,y,y===hip-4?r[4]:r[x===x0?3:x===x1?1:2]);
  for(const x of s?[7]:[x0+1,x1-1])for(let y=ty;y<hip-4;y++)p.set(x,y,r[1]);if(view===0){p.set(x0+1,hip-4,'#f0d070');p.set(x1-1,hip-4,'#f0d070');}p.at(OW.X,0);}
function owPerson(p,S,view,fr,o={}){
  p.at(OW.X,0);const q=owPose(S,view,fr,o);const hair=HAIR_OW[S.hairStyle]||HAIR_OW.short,hup=HAIR_UP[S.hairStyle]||1;
  owExtras(p,S,q,'back');
  if(view===1){const ox=q.lean;p.at(OW.X+ox,0);if(S.top!=='poncho')owArmSide(p,S,q,false);p.at(OW.X,0);owLegs(p,S,q);p.at(OW.X+ox,0);}else owLegs(p,S,q);
  owTorso(p,S,q);if(S.waders)owWaders(p,S,q);
  owExtras(p,S,q,'body');
  if(S.top!=='poncho'){if(view===1)owArmSide(p,S,q,true);else if(!o.noarms){owArmFB(p,S,q,-1);if(!o.oneArm)owArmFB(p,S,q,1);}}
  else if(view!==1){const c=S.skinR;p.set(4,q.hip-1+(fr===2?0:0),c[3]);p.set(11,q.hip-1,c[2]);}
  p.at(OW.X,0);
  if(S.mask){owHead(p,S,q);owMaskHead(p,S,q);owTail(p,S,q);}
  else{
    owHead(p,S,q);
    const pal={x:S.hairR,d:S.hairR[0],s:mixHex(S.skinR[2],S.hairR[0],.35)},hat=S.hat,clip=hat?HAT_CLIP[hat]:undefined;
    if(clip===undefined||clip<90)owMask(p,hair,view,pal,q.lean,q.hy,hup,{shine:!clip||clip<2,below:clip});
    if(S.streak){const c=ramp(S.streak);if(view===0){p.rect(q.lean+10,q.hy+1,2,1,c[3]);p.rect(q.lean+11,q.hy+2,2,2,c[2]);p.rect(q.lean+12,q.hy+4,2,2,c[2]);}else if(view===1)p.rect(q.lean+3,q.hy+2,3,2,c[2]);else p.rect(q.lean+3,q.hy+2,2,4,c[2]);}
    owTail(p,S,q);
    if(hat&&HATS_OW[hat]){if(hat==='veil')owVeil(p,q,S.veilDown);
      const dk=S.hatR[0];owMask(p,HATS_OW[hat],view,{a:S.hatR,b:S.hat2R,c:S.hat3R,d:dk},q.lean,q.hy,HAT_UP[hat]);}
    if(S.antennae){const h=q.hy-3,x=q.lean;for(const[i,d]of view===1?[[6,-1],[8,1]]:[[5,-1],[10,1]]){p.set(x+i,h,INKY);p.set(x+i+d,h-1,INKY);p.set(x+i+d*2,h-2,'#f8a048');}}
    if(S.hat2&&HATS_OW[S.hat2])owMask(p,HATS_OW[S.hat2],view,{a:ramp(S.hat2C||'#f8d048'),b:ramp('#3a3448'),c:ramp('#a8e8f8'),d:'#2a2430'},q.lean,q.hy,HAT_UP[S.hat2]);
  }
  owExtras(p,S,q,'front');
  p.at(0,0);return q;
}

// ═════════════ LOOKS ═════════════
const HATS_BY_GEAR={
  cap:{hat:'cap',hatC:'#e03c30',hatC2:'#f0a424'},none:{},
  safari:{hat:'pith',hatC:'#e6d6a8',hatC2:'#8a5a34'},straw:{hat:'straw',hatC:'#f2d06a',hatC2:'#d8483c'},
  beanie:{hat:'beanie',hatC:'#3f7fd0',hatC2:'#f0e8d8'},papercrown:{hat:'paper',hatC:'#f8d440',hatC2:'#e04838',hatC3:'#4890e0'},
  capcap:{hat:'mushroom',hatC:'#c0703a',hatC2:'#e8c890',hatC3:'#fbf0d8'},antennae:{hat:'boppers',hatC:'#f05a98',hatC2:'#8a58c8'},
  beeveil:{hat:'veil',hatC:'#f4e6b8',hatC2:'#b08040',veilDown:true},luchador:{mask:true,maskC:'#2f68d8',mask2C:'#f8c838'},
  swathelm:{hat:'swat',hatC:'#f4d020',hatC2:'#343444',hatC3:'#90b8e0'},antcap:{hat:'hardhat',hatC:'#e87828',hatC2:'#fbf0d0',antennae:true},
  alien:{hat:'courier',hatC:'#2c3f80',hatC2:'#f0c040'},bucket:{hat:'bucket',hatC:'#f0e2bc',hatC2:'#3f8fb0'},crown:{hat:'bottlecap',hatC:'#c8d0dc',hatC2:'#d8403c'},
};
const TOPS_BY_GEAR={
  red:{top:'jacket',topC:'#f0a424',topC2:'#33283a',innerC:'#fbf8f0'},vest:{top:'vest',topC:'#b89858',innerC:'#e8f0e8',sleeveC:'#e8f0e8',sleeve:'short'},
  raincoat:{top:'raincoat',topC:'#f8cc30',topC2:'#3a70b0'},field:{top:'coat',topC:'#6c8048',topC2:'#4a5a34',innerC:'#f0e4c8',beltC:'#5a3a24'},
  bee:{top:'stripes',topC:'#f8c428',topC2:'#33283a'},poncho:{top:'poncho',topC:'#d8683c',topC2:'#38a8a0'},
  neon:{top:'bomber',topC:'#e8409c',topC2:'#38e0d8',innerC:'#2a2440'},courier:{top:'uniform',topC:'#2c3f80',topC2:'#f0c040',beltC:'#f0c040'},
  royal:{top:'robe',topC:'#7a3cb0',topC2:'#fbf4e8',beltC:'#f0c040'},
};
const PANTS_BY_GEAR={jeans:{bottom:'pants',bottomC:'#3f6cc0'},khaki:{bottom:'pants',bottomC:'#c4a468',cargo:true},brown:{bottom:'pants',bottomC:'#85502c'},black:{bottom:'pants',bottomC:'#3a3648'},pajama:{bottom:'pjs',bottomC:'#8ecfc8'}};
/** Pulled on over everything when you step into shallow water (gear.wade; World.waders()) */
const WADERS={bottom:'pants',bottomC:'#7f8a4a',cargo:false,boots:true,shoes:'#4a5236',waders:true};
const TOOLS_BY_GEAR={backpack:['backpack','#2f9a90','#7a4a28'],net:['net'],jar:['jar'],magnifier:['magnifier'],rake:['rake'],guitar:['guitar','#d06a2c']};
/** The player's look: a base body plus whatever gear is worn. New clothes: add the item to GEAR and its look to Chars.looks.hat/jacket/pants/tool. */
/** Who the hero is: 'girl', or anybody else is the guy (saves from before there was a choice say nothing) */
const whoIs=w=>(w||(typeof G!=='undefined'&&G.who))==='girl'?'girl':'guy';
/** One of the cast as this hero. player and player_kid carry a second look in `girl` */
const castAs=(id,who)=>{const d=CHARS[id];return d&&d.girl&&whoIs(who)==='girl'?Object.assign({},d,d.girl):d;};
function playerSpec(gear,who){const g=Object.assign({hat:'cap',jacket:'red',pants:'jeans',tool:'backpack'},gear||(typeof G!=='undefined'&&G.gear)||{}),base=castAs('player',who);
  return Object.assign({},base,HATS_BY_GEAR[g.hat]||{},TOPS_BY_GEAR[g.jacket]||TOPS_BY_GEAR.red,PANTS_BY_GEAR[g.pants]||PANTS_BY_GEAR.jeans,g.wade?WADERS:null,{extra:TOOLS_BY_GEAR[g.tool]?[TOOLS_BY_GEAR[g.tool]]:[],gear:g});}
const gearKey=g=>{g=g||(typeof G!=='undefined'&&G.gear)||{};return[g.hat,g.jacket,g.wade?'waders':g.pants,g.tool].join('.');};

/** Fill in defaults and build the colour ramps every painter uses. */
function resolve(d){
  const S=Object.assign({skin:'#f4c49c',hair:'#5a3824',hairStyle:'short',top:'jacket',topC:'#4a78b8',bottom:'pants',bottomC:'#4a5a88',shoes:'#5a3a2c',build:'normal',extra:[]},d);
  S.skinR=skinRamp(S.skin);{const k=S.skinR;S.skinP=[k[0],mixHex(k[2],k[1],.35),k[3],mixHex(k[3],k[4],.7),k[4]];}S.hairR=ramp(S.hair);S.topR=S.top==='bare'?S.skinP:ramp(S.topC);S.top2R=ramp(S.topC2||mixHex(S.topC,'#000000',.3));
  S.innerR=ramp(S.innerC||'#f0ece0');S.sleeveR=S.sleeveC?ramp(S.sleeveC):S.top==='bare'?S.skinP:S.topR;S.bottomR=ramp(S.bottomC);S.shoesR=ramp(S.shoes);
  S.skirtR=S.skirtC?ramp(S.skirtC):null;S.beardR=ramp(S.beardC||S.hair);S.hatR=ramp(S.hatC||'#d84838');S.hat2R=ramp(S.hatC2||'#f4ead8');S.hat3R=ramp(S.hatC3||'#fbf4e8');
  S.maskR=S.maskC?ramp(S.maskC):null;S.mask2R=S.mask2C?ramp(S.mask2C):null;S.gloveR=S.glove?ramp(S.glove):null;
  if(S.sash)S.sash=ramp(S.sash);S.bandR=ramp(S.bandC||'#f8c838');
  return S;}
const _spec=new Map();
function specOf(id,gear,who){
  if(id==='player')return resolve(playerSpec(gear,who));
  const d=castAs(id,who),k=d&&d!==CHARS[id]?id+'.girl':id;let s=_spec.get(k);if(s)return s;s=resolve(d||stranger(id));_spec.set(k,s);return s;}
/** Unknown id → a stable, ordinary passer-by, so a typo never shows a hole. */
function stranger(id){let n=7;for(const c of String(id))n=(n*31+c.charCodeAt(0))&0xffffff;const f=(k,a)=>a[Math.floor(hash2(n,k)*a.length)];
  return{skin:f(1,['#fbdcc4','#f4c49c','#dca070','#a86a42','#6e4228']),hair:f(2,['#2a2030','#5a3824','#a85c28','#d8a850','#8a8a98']),hairStyle:f(3,['short','bob','side','curly','pony','buzz','long']),top:f(4,['jacket','tee','stripes','hoodie','shirt']),topC:f(5,['#d85a48','#4a9a58','#4a78c8','#d89a38','#8a58b0']),bottomC:f(6,['#3a4a78','#6a4a34','#4a4a58','#8a7a58']),backdrop:'plain'};}

// ═════════════ CEL BRUSH ═════════════
// Draws smooth closed shapes in clean cel tones: mid tone, a lit edge top-left, a shaded
// edge bottom-right and a dark line round the outside. Shapes are vectors, so the same
// hat or haircut works on a 76px portrait and (at half scale) on a battler.
class Cel{
  constructor(p,s=1,x=0,y=0,flip=false){this.p=p;this.s=s;this.x=x;this.y=y;this.flip=flip;this.minY=-1e9;}
  X(x){return this.x+(this.flip?-x:x)*this.s;}
  Y(y){return this.y+y*this.s;}
  /** Smooth outline through points; a point written [x,y,1] stays a sharp corner */
  outlinePts(pts){const n=pts.length,o=[],T=(i)=>{const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n];return b[2]?[0,0]:[(c[0]-a[0])/2,(c[1]-a[1])/2];};
    for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],m=T(i),k=T((i+1)%n),st=Math.max(3,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*this.s/2));
      for(let j=0;j<st;j++){const t=j/st,t2=t*t,t3=t2*t,h=2*t3-3*t2+1,g=t3-2*t2+t,q=-2*t3+3*t2,r=t3-t2;o.push([this.X(h*a[0]+g*m[0]+q*b[0]+r*k[0]),this.Y(h*a[1]+g*m[1]+q*b[1]+r*k[1])]);}}
    return o;}
  blank(){return new Uint8Array(this.p.w*this.p.h);}
  /** Filled mask of a smooth shape */
  mask(pts,o={}){const m=o.into||this.blank(),W=this.p.w,H=this.p.h,q=o.poly?pts.map(a=>[this.X(a[0]),this.Y(a[1])]):this.outlinePts(pts);
    let y0=H,y1=0;for(const a of q){y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);}
    for(let y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.ceil(y1));y++){const c=y+.03,xs=[];
      for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>c)!==(b[1]>c))xs.push(a[0]+(c-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
      xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]-.5));x<=Math.min(W-1,Math.floor(xs[i+1]+.5));x++)m[y*W+x]=1;}
    return m;}
  /** Union of ellipses [x,y,rx,ry?]: curls, clouds, afros */
  blobs(list,m=this.blank()){const W=this.p.w,H=this.p.h;for(const[x,y,rx,ry=rx]of list){const cx=this.X(x),cy=this.Y(y),a=Math.max(.6,rx*this.s),b=Math.max(.6,ry*this.s);
      for(let j=Math.max(0,Math.floor(cy-b));j<=Math.min(H-1,cy+b);j++)for(let i=Math.max(0,Math.floor(cx-a));i<=Math.min(W-1,cx+a);i++)if(((i-cx)/a)**2+((j-cy)/b)**2<=1.02)m[j*W+i]=1;}return m;}
  /** Tapered tube along points: arms, legs, braids, poles */
  tube(pts,r0,r1=r0,m=this.blank()){const W=this.p.w,H=this.p.h,q=pts.map(a=>[this.X(a[0]),this.Y(a[1])]);let L=0;const sg=[];for(let i=1;i<q.length;i++){const l=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);sg.push(l);L+=l;}
    r0=Math.max(.45,r0*this.s);r1=Math.max(.45,r1*this.s);let ac=0;for(let i=1;i<q.length;i++){const st=Math.max(1,Math.ceil(sg[i-1]*2));for(let k=0;k<=st;k++){const t=k/st,cx=lerp(q[i-1][0],q[i][0],t),cy=lerp(q[i-1][1],q[i][1],t),r=lerp(r0,r1,(ac+t*sg[i-1])/(L||1));
        for(let y=Math.max(0,Math.round(cy-r));y<=Math.min(H-1,Math.round(cy+r));y++)for(let x=Math.max(0,Math.round(cx-r));x<=Math.min(W-1,Math.round(cx+r));x++)if((x-cx)**2+(y-cy)**2<=r*r+.35)m[y*W+x]=1;}ac+=sg[i-1];}
    return m;}
  /** Paint a mask. o: sh/hi inset sizes, line:false no ink, ink colour, in:mask to stay inside, k tone shift, flat */
  paint(m,r,o={}){if(typeof r==='string')r=ramp(r);const p=this.p,W=p.w,H=p.h,s=this.s,sh=o.sh===undefined?Math.max(1,Math.round(3*s)):o.sh,hi=o.hi===undefined?Math.max(1,Math.round(1.6*s)):o.hi,dy=Math.max(1,Math.round(sh*.7)),I=o.in,mn=this.minY>-1e8?this.Y(this.minY):-1,k0=o.k||0;
    const at=(x,y)=>x>=0&&y>=0&&x<W&&y<H?m[y*W+x]:(y>=H||x<0||x>=W?m[clamp(y,0,H-1)*W+clamp(x,0,W-1)]:0);
    // only the shape's own box (plus its outline) needs visiting
    let bx0=W,bx1=-1,by0=H,by1=-1;for(let y=0;y<H;y++)for(let x=0,i=y*W;x<W;x++,i++)if(m[i]){if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;by1=y;}
    this.last=m;if(by1<0)return m;bx0=Math.max(0,bx0-1);bx1=Math.min(W-1,bx1+1);by0=Math.max(0,Math.ceil(mn),by0-1);by1=Math.min(H-1,by1+1);
    for(let y=by0;y<=by1;y++)for(let x=bx0;x<=bx1;x++){const i=y*W+x;if(!m[i]||(I&&!I[i]))continue;let t=2;if(!o.flat){if(sh&&(!at(x+sh,y+dy)||(o.core&&!at(x+sh*2,y))))t=1;else if(hi&&!at(x-hi,y-hi))t=3;}p.set(x,y,r[clamp(t+k0,0,r.length-1)]);}
    if(o.line!==false){const c=o.ink||inkOf(r);for(let y=by0;y<=by1;y++)for(let x=bx0;x<=bx1;x++){const i=y*W+x;if(m[i]||(I&&!I[i]))continue;if((x>0&&m[i-1])||(x<W-1&&m[i+1])||(y>0&&m[i-W])||(y<H-1&&m[i+W]))p.set(x,y,c);}}
    return m;}
  shape(pts,r,o={}){return this.paint(this.mask(pts,o),r,o);}
  /** One-pixel stroke (never thinner, at any scale) */
  line(pts,c,o={}){const p=this.p,I=o.in,W=p.w,mn=this.minY>-1e8?this.Y(this.minY):-1;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],x0=this.X(a[0]),y0=this.Y(a[1]),x1=this.X(b[0]),y1=this.Y(b[1]),n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
      for(let k=0;k<=n;k++){const x=Math.round(lerp(x0,x1,k/n)),y=Math.round(lerp(y0,y1,k/n));if(y<mn||(I&&!I[y*W+x]))continue;p.set(x,y,c);if(o.w>1&&this.s>.7)p.set(x,y+1,c);}}return this;}
  dot(x,y,rx,ry,c,o={}){const m=this.blobs([[x,y,rx,ry]]);this.paint(m,[c,c,c,c,c],{flat:true,line:!!o.ink,ink:o.ink,in:o.in});return this;}
  /** A band of light across hair, hats and shoulders */
  shine(pts,r,m,t=3){this.paint(this.mask(pts),[r[t],r[t],r[t],r[t],r[t]],{flat:true,line:false,in:m});return this;}
}

// ── haircuts, in portrait space: head about x20–53, y13–55, turned slightly to our right ──
const CAP_TOP=[[19,40],[16,29],[19,17],[27,10],[37,8],[48,10],[55,18],[57,29],[54,39]];
const HAIRLINE={ // from the right temple back to the left ear
  short:[[52,31],[50,25,1],[47,30],[43,24,1],[39,29],[34,23,1],[29,30],[26,26,1],[24,34],[22,41,1]],
  straight:[[53,34,1],[51,29],[46,31],[38,31],[30,31],[25,30],[23,38,1],[21,42,1]],
  side:[[54,38,1],[51,30],[46,27],[38,26],[32,23],[29,19,1],[27,26],[24,31],[22,41,1]],
  swept:[[54,36,1],[50,27],[42,22],[33,21],[27,25],[24,31],[22,41,1]],
  centre:[[54,38,1],[50,27],[42,20,1],[33,25],[25,33],[22,42,1]],
};
/** The part of the hair that frames the face, returned as a mask so it can be tinted and shined */
function hairCap(c,r,line,o={}){const m=c.shape([...(o.top||CAP_TOP),...HAIRLINE[line]],r,o);
  c.shine([[21,23],[25,16],[33,12],[42,12],[43,15],[34,16],[28,19],[24,26]],r,m);c.shine([[26,16],[33,12],[38,12],[37,14],[31,15],[27,18]],r,m,4);return m;}
const strands=(c,r,m,list)=>list.forEach(l=>c.line(l,r[1],{in:m}));
/** Each style: back(c,r,S) is painted behind the head, front(c,r,S) over the face */
const HAIR={
short:{front(c,r){const m=hairCap(c,r,'short');strands(c,r,m,[[[36,11],[33,17],[34,23]],[[44,12],[44,18],[43,24]],[[26,14],[23,22],[26,26]]]);}},
messy:{front(c,r){const m=c.shape([[18,43,1],[18,36],[12,34,1],[16,28],[12,21,1],[19,18],[19,9,1],[27,11],[31,4,1],[37,8],[45,2,1],[46,9],[55,9,1],[54,16],[61,21,1],[56,26],[60,34,1],[55,33],[54,40,1],[51,31],[49,25,1],[47,33,1],[43,26],[39,33,1],[35,24],[31,33,1],[28,27],[25,37,1],[22,34],[20,44,1]],r);
  c.shine([[21,24],[24,16],[32,12],[42,12],[42,15],[33,16],[27,20],[24,27]],r,m);strands(c,r,m,[[[36,12],[33,19],[35,25]],[[45,11],[45,18],[43,26]],[[26,14],[24,22],[28,28]]]);}},
side:{front(c,r){const m=hairCap(c,r,'side');strands(c,r,m,[[[29,20],[30,14],[33,10]],[[36,14],[42,20],[50,25]],[[34,18],[41,23],[48,26]]]);}},
buzz:{front(c,r,S){const q=[r[0],mixHex(S.skinR[1],r[1],.6),mixHex(S.skinR[2],r[2],.72),mixHex(S.skinR[3],r[3],.6),r[4]];c.shape([[20,38],[18,28],[21,18],[28,12],[37,10],[47,12],[54,19],[55,28],[54,35,1],[51,27],[47,22],[37,20],[28,21],[24,26],[23,37,1]],q);}},
curly:{front(c,r){const m=c.blobs([[22,20,6],[29,14,6.5],[37,12,7],[46,14,6.5],[53,20,6],[56,28,4.5],[18,28,5],[18,36,4],[26,24,4.5],[33,23,4],[41,22,4.5],[48,24,4],[54,34,3.5],[36,18,8]]);c.paint(m,r,{sh:2});
  for(const[x,y]of[[25,17],[34,12],[43,13],[51,19],[20,28],[31,21],[40,20],[47,21]]){c.line([[x-2,y+1],[x-1,y-1],[x+1,y-1]],r[3],{in:m});c.line([[x+2,y],[x+1,y+2],[x-1,y+2]],r[1],{in:m});}}},
afro:{back(c,r){const m=c.blobs([[37,20,24,19],[17,34,8,11],[58,34,8,11],[37,30,26,18]]);c.paint(m,r,{sh:4});c._afro=m;},
  front(c,r){const m=c.blobs([[24,20,7],[32,17,7],[41,17,7],[50,20,6],[19,27,5],[55,27,4],[36,12,14,8]]);c.paint(m,r,{sh:2,line:false});for(const[x,y]of[[20,13],[29,8],[39,7],[49,12],[25,20],[35,17],[45,18],[15,24],[14,34],[59,24],[60,35]]){c.line([[x-2,y+1],[x-1,y-1],[x+1,y-1]],r[3]);c.line([[x+2,y+1],[x+1,y+2],[x-1,y+3]],r[1]);}c.line([[24,28],[28,26],[33,25],[40,25],[47,26],[52,29]],inkOf(r));}},
flat:{front(c,r){const m=c.shape([[20,39,1],[18,28],[17,14],[19,5,1],[30,3],[44,3],[56,5,1],[57,15],[55,28],[54,37,1],[52,27],[49,24,1],[38,23],[28,24,1],[24,27],[23,38,1]],r,{sh:3});for(let i=0;i<9;i++)c.line([[21+i*4,8+(i%3)*4],[22+i*4,7+(i%3)*4]],r[3],{in:m});for(let i=0;i<8;i++)c.line([[24+i*4,14+(i%2)*4],[25+i*4,15+(i%2)*4]],r[1],{in:m});}},
bob:{back(c,r){c.shape([[17,24],[12,40],[13,52],[19,58,1],[27,55],[48,55],[56,59,1],[62,51],[62,39],[57,24],[46,11],[28,11]],r);},
  front(c,r){const m=hairCap(c,r,'straight',{top:[[17,52,1],[15,40],[16,28],[19,17],[27,10],[37,8],[48,10],[55,18],[58,29],[59,41],[57,52,1],[55,42]]});strands(c,r,m,[[[34,13],[32,20],[32,30]],[[41,13],[41,21],[41,30]],[[48,14],[49,22],[48,30]],[[24,16],[21,26],[20,46]]]);}},
long:{back(c,r){c.shape([[17,24],[11,42],[8,60],[9,78],[22,78],[26,60],[50,60],[56,78],[66,78],[67,60],[62,40],[57,24],[46,10],[28,10]],r);},
  front(c,r){const m=hairCap(c,r,'centre',{top:[[20,66,1],[14,58],[14,42],[16,28],[19,17],[27,10],[37,8],[48,10],[55,18],[59,30],[61,44],[60,58],[56,64,1],[56,48]]});strands(c,r,m,[[[42,20],[41,14],[40,9]],[[30,14],[24,24],[19,38],[18,58]],[[49,15],[55,28],[58,46]]]);}},
waves:{back(c,r){c.shape([[17,22],[11,31],[14,38],[8,46],[12,54],[6,62],[14,70],[24,66],[50,66],[60,70],[68,62],[62,54],[66,46],[60,38],[63,31],[57,22],[46,9],[28,9]],r);},
  front(c,r){const m=hairCap(c,r,'swept',{top:[[19,58,1],[13,52],[17,44],[13,36],[16,26],[19,16],[27,9],[37,7],[48,9],[56,17],[59,27],[57,35],[61,44],[57,54,1],[56,44]]});strands(c,r,m,[[[29,12],[36,17],[48,22]],[[27,16],[21,26],[19,36],[20,48]],[[33,10],[43,14],[53,24]]]);}},
pony:{back(c,r){const m=c.shape([[20,20],[8,18],[1,28],[3,42],[1,56,1],[9,50],[14,40],[15,30],[22,28]],r);strands(c,r,m,[[[14,22],[8,32],[7,46]]]);},
  front(c,r){const m=hairCap(c,r,'swept');strands(c,r,m,[[[48,24],[36,17],[22,20]],[[52,28],[42,14],[24,15]],[[26,28],[20,26]]]);c.dot(18,22,2.4,4,'#e85870',{ink:'#6a2038'});}},
bun:{back(c,r){const m=c.blobs([[30,5,9,8]]);c.paint(m,r);c.line([[25,5],[30,2],[35,5]],r[3],{in:m});c.line([[25,9],[31,6],[37,9]],r[1],{in:m});},
  front(c,r,S){const m=hairCap(c,r,'swept');strands(c,r,m,[[[49,24],[40,15],[32,11]],[[24,30],[24,20],[28,12]],[[53,30],[47,15],[35,10]]]);if(S.greying){c.line([[30,22],[27,16],[28,11]],'#c8b8c0',{in:m,w:2});c.line([[36,20],[33,14],[31,11]],'#a898a4',{in:m});}}},
braids:{back(c,r){c.shape([[18,26],[14,38],[17,50],[56,50],[59,38],[56,24],[46,11],[28,11]],r);},
  front(c,r){const m=hairCap(c,r,'centre');strands(c,r,m,[[[42,20],[41,8]],[[30,14],[24,26]]]);for(const[x,d]of[[17,-1],[58,1]]){for(let i=0;i<5;i++){const y=44+i*7;c.paint(c.blobs([[x+(i&1?d:-d),y,4.6-i*.2,4.4]]),r,{sh:2});}c.dot(x,78,3,2,'#f0c840');}}},
pigtails:{back(c,r){for(const[x,d]of[[10,-1],[64,1]]){c.shape([[x-d*6,26],[x+d*3,24],[x+d*8,33],[x+d*7,46],[x+d*1,55,1],[x-d*3,45],[x-d*5,35]],r);}},
  front(c,r){const m=hairCap(c,r,'short');strands(c,r,m,[[[38,8],[36,16],[34,23]],[[46,11],[45,18]]]);for(const x of[16,58])c.dot(x,28,2.6,3.4,'#f05868',{ink:'#702038'});}},
mohawk:{back(c,r){c.shape([[24,22],[14,14,1],[22,11],[19,2,1],[29,5],[31,-5,1],[38,1],[45,-4,1],[47,5],[56,2,1],[53,11],[60,14,1],[52,22]],r);},
  front(c,r,S){const q=S.skinR.map((k,i)=>mixHex(k,r[0],.3));c.shape([[20,38],[18,28],[21,18],[30,12],[45,12],[54,19],[55,30],[54,36,1],[50,26],[45,20],[31,20],[24,28],[23,37,1]],q,{sh:2});
    const m=c.shape([[28,22],[24,12,1],[30,9],[31,0,1],[38,4],[45,0,1],[46,9],[52,12,1],[48,21],[43,26,1],[38,21],[33,25,1]],r);strands(c,r,m,[[[36,5],[37,20]],[[31,9],[34,20]],[[45,8],[42,20]]]);}},
quiff:{front(c,r){const m=c.shape([[20,40,1],[17,28],[18,16],[24,10],[27,2],[40,-3],[54,1],[60,10],[57,17,1],[56,28],[54,38,1],[52,28],[49,23],[40,24],[31,20],[26,26],[23,40,1]],r);c.shine([[31,8],[38,2],[50,3],[55,9],[46,7],[37,9],[31,14]],r,m);strands(c,r,m,[[[30,18],[36,10],[50,9],[57,15]],[[27,20],[32,12],[44,14],[54,20]]]);}},
balding:{back(c,r){},front(c,r,S){for(const q of[[[23,42,1],[17,41],[13,34],[15,26],[20,23,1],[22,30],[24,34]],[[53,40,1],[57,38],[60,31],[57,25,1],[54,29]]]){c.shape(q,r,{sh:2});}c.shine([[28,18],[33,15],[39,15],[39,17],[33,18],[29,21]],S.skinR,null,4);if(S.age>1){c.line([[34,13],[38,11],[43,13]],r[2]);c.line([[37,12],[42,10],[47,14]],r[3]);}}},
bald:{front(c,r,S){c.shine([[27,20],[32,16],[39,15],[40,17],[33,19],[29,23]],S.skinR,null,4);}},
locs:{back(c,r){for(const[x,l]of[[13,62],[18,70],[24,66],[50,66],[56,70],[61,62]])c.paint(c.tube([[37+(x-37)*.7,18],[x,40],[x+(x<37?-1:1),l]],3.4,2.4),r,{sh:2});},
  front(c,r){const m=hairCap(c,r,'swept');for(const l of[[[36,9],[26,18],[19,32],[17,50]],[[33,10],[22,22],[23,42]],[[42,9],[52,18],[57,34],[59,50]],[[38,10],[46,18],[53,26],[55,42]]])c.paint(c.tube(l,2.6,2),r,{sh:1});c.dot(17,46,1.6,1.4,'#f0c040');c.dot(59,46,1.6,1.4,'#f0c040');}},
under:{front(c,r,S){const q=S.skinR.map(k=>mixHex(k,r[0],.42));c.shape([[20,40],[18,30],[21,20],[28,16],[31,24],[25,30],[23,40,1]],q,{sh:0,line:false});
    const m=c.shape([[21,22],[23,13],[31,7],[42,6],[53,10],[60,20],[62,32],[60,45],[55,55,1],[56,45],[54,38],[50,42,1],[50,35],[45,38,1],[44,31],[38,29],[29,23]],r);c.shine([[27,15],[33,11],[43,10],[50,13],[44,14],[35,14],[29,19]],r,m);
    if(S.streak){const k=ramp(S.streak);c.shape([[46,12],[53,18],[58,30],[57,42],[54,37],[51,40,1],[51,30],[46,20]],k,{in:m,sh:2});}strands(c,r,m,[[[33,12],[42,20],[49,34]],[[29,17],[38,24],[44,31]],[[50,14],[57,26],[58,42]]]);}},
bowl:{back(c,r){c.shape([[17,28],[14,37],[18,42],[56,42],[60,36],[57,26],[46,12],[28,12]],r);},front(c,r){const m=c.shape([[15,40,1],[14,28],[18,17],[26,10],[37,8],[49,10],[57,17],[60,28],[60,39,1],[54,30],[44,28],[33,28],[23,32]],r);c.shine([[20,24],[24,16],[33,12],[44,12],[45,15],[34,16],[28,19],[23,27]],r,m);strands(c,r,m,[[[36,12],[33,20],[33,27]],[[46,14],[47,22],[46,28]],[[26,16],[23,24],[22,31]]]);}},
sleek:{back(c,r){c.shape([[17,24],[12,40],[14,56,1],[26,52],[48,52],[57,60,1],[62,46],[61,32],[56,20],[46,10],[28,10]],r);},
  front(c,r){const m=c.shape([[19,55,1],[14,44],[15,30],[18,18],[26,9],[38,6],[50,9],[58,18],[61,32],[61,48],[56,59,1],[56,46],[53,34],[46,28],[37,25],[30,19,1],[27,27],[23,34],[22,46]],r);c.shine([[19,30],[22,18],[28,13],[28,17],[24,24],[22,34]],r,m,4);c.shine([[34,13],[43,14],[52,20],[56,30],[51,25],[43,18],[34,16]],r,m,4);strands(c,r,m,[[[30,19],[32,12],[36,8]],[[35,18],[46,24],[55,36]],[[24,16],[18,30],[18,46]]]);}},
sidetail:{
  // under the jaw, between the two locks: her own hair, not the meadow behind her
  back(c,r){c.paint(c.mask([[24,30],[22,44],[25,55,1],[54,55,1],[58,46],[56,30]]),r,{sh:0,hi:0,k:-1,line:false});},
  front(c,r){const u=c.s<.7?3:0/* no fringe in the eyes when the eyes are this small */,m=c.shape([[25,52,1],[21,48],[17,45,1],[16,33],[17,19],[24,10],[31,7],[33,2,1],[38,6],[45,5,1],[46,8],[54,11],[59,20],[62,31,1],[60,38],[62,47],[56,58,1],[56,48],[54,38],[53,29],[50,31-u,1],[46,23-u],[42,28-u,1],[38,22-u],[33,26-u,1],[30,21-u],[28,27],[25,34],[25,42]],r);
  c.shine([[20,27],[23,16],[31,11],[41,11],[43,14],[33,15],[26,20],[22,28]],r,m);strands(c,r,m,[[[34,17],[37,12],[40,8]],[[45,22],[47,16],[51,12]],[[57,26],[58,38],[58,48]],[[26,14],[21,23],[18,32]],[[23,43],[21,38],[18,35]]]);},
  // out from behind the ear through a tie, up a little, and down to a tip that flicks away from her. The hair is thin where it is tied and thick right after
  tail(c,r,S){const kid=S.build==='kid',far=c.s<.7,m=c.shape(kid?[[19,32],[15,31],[11,28],[5,28],[0,33],[-3,42],[-8,53,1],[2,52],[8,48],[12,42],[15,39],[19,39]]
      :far?[[19,31],[15,31],[11,27],[5,26],[-2,31],[-6,42],[-7,54],[-9,66],[-15,76,1],[-3,74],[3,65],[8,55],[12,49],[13.5,44],[13.5,41],[15,39],[19,39]]
      :[[19,31],[15,31],[12,28],[7,27],[2,31],[-1,41],[-2,54],[0,66],[-4,79,1],[6,77],[12,70],[15,60],[14,50],[12,43],[15,39],[19,39]],r,{sh:3});
    strands(c,r,m,kid?[[[14,34],[6,35],[1,44]],[[14,36],[8,41],[4,48]]]:[[[14,33],[6,37],[2,50],[4,64]],[[14,36],[9,44],[8,58],[8,70]]]);c.shine(kid?[[10,30],[5,30],[1,35],[4,34]]:[[10,30],[5,30],[1,37],[0,50],[4,38]],r,m);
    const b=S.bandR,k=mixHex(b[2],b[1],.35);c.shape([[14,29],[17,29],[18,34],[17,40],[14,41],[13,35]],[b[0],b[1],k,b[2],b[3]],{sh:1,hi:1});if(!far)for(const y of[31.5,34.5,37.5])c.line([[14,y+.4],[17,y]],b[1]);}},
topknot:{back(c,r){const m=c.blobs([[34,3,7,6]]);c.paint(m,r);c.line([[30,3],[34,0],[38,3]],r[3],{in:m});},front(c,r){const m=hairCap(c,r,'swept');strands(c,r,m,[[[48,24],[41,15],[36,9]],[[25,28],[27,18],[33,10]]]);c.dot(35,9,5,1.6,'#d84848');}},
};

// ── hats, in portrait space. a = main ramp, b = second, w = third (usually white) ──
/** Hair above this line is hidden by the hat (portrait y). Missing = the hat sits on top of the hair. */
const HAT_CUT={rain:22,cap:23,capback:23,beanie:24,beret:19,straw:21,brim:21,pith:23,scout:21,bucket:21,feather:21,mushroom:22,hardhat:22,swat:21,courier:22,captain:22,toque:19,turban:22,wrap:99,hijab:99,hood:26,veil:21,nurse:-9};
const HATS={
cap(c,a,b){const m=c.shape([[17,28,1],[16,17],[24,7],[37,3],[50,6],[58,15],[60,26,1],[48,24],[34,25]],a,{sh:4});c.shape([[36,25,1],[33,15],[38,5,1],[48,6],[56,13],[59,25,1],[48,23]],b,{in:m,sh:3});c.line([[37,4],[31,14],[33,25]],a[1],{in:m});c.dot(38,3,3,1.6,a[3],{ink:inkOf(a)});c.shine([[22,16],[27,10],[31,8],[28,14],[25,20]],a,m,4);
  c.shape([[32,26,1],[44,21],[58,22],[69,28,1],[68,33],[56,30],[44,29],[34,32,1]],a,{sh:3});c.line([[36,30],[46,28],[57,29],[67,32]],a[0]);},
capback(c,a,b){const m=c.shape([[17,30,1],[16,17],[24,7],[37,3],[50,6],[57,15],[57,27,1],[46,23],[34,23]],a,{sh:4});c.line([[37,4],[41,13],[42,23]],a[1],{in:m});c.shape([[33,24,1],[35,16],[41,14],[47,17],[48,24,1]],b,{in:m,sh:2});c.dot(38,3,3,1.6,a[3],{ink:inkOf(a)});c.shape([[18,24,1],[6,28],[4,34,1],[14,35],[22,30,1]],a);c.shine([[22,16],[27,10],[31,8],[28,14],[25,20]],a,m,4);},
beanie(c,a,b){const m=c.shape([[17,24,1],[17,14],[25,5],[37,2],[49,5],[57,14],[57,24,1]],a,{sh:5});for(let i=0;i<5;i++)c.line([[22+i*8,22],[24+i*6.6,12],[29+i*4,5]],a[1],{in:m});c.paint(c.blobs([[37,0,6,5]]),b,{sh:2});const k=c.shape([[15,30,1],[14,24],[17,20],[37,18],[57,20],[60,24],[59,30,1],[37,28]],b,{sh:2});for(let i=0;i<11;i++)c.line([[17+i*4,21],[17+i*4,28]],b[1],{in:k});},
beret(c,a,b){const m=c.shape([[15,22,1],[14,12],[24,4],[42,1],[60,5],[68,14],[64,21],[52,22],[34,20]],a,{sh:5});c.line([[42,1],[43,-3]],inkOf(a),{w:2});c.shine([[21,13],[28,7],[39,5],[37,9],[28,12],[23,17]],a,m,4);c.shape([[16,26,1],[16,20],[34,18],[54,20],[56,25,1],[36,23]],b,{sh:1});},
straw(c,a,b){const m=c.shape([[19,22,1],[20,10],[28,2],[40,0],[50,4],[56,12],[57,22,1]],a,{sh:4});for(const y of[6,11])c.line([[22,y+3],[36,y],[54,y+3]],a[1],{in:m});for(let i=0;i<5;i++)c.line([[25+i*7,14],[28+i*5,4]],a[1],{in:m});c.shape([[18,22,1],[19,15],[38,13],[56,15],[58,22,1]],b,{sh:2});
  const k=c.shape([[2,27],[10,20],[24,19],[38,18],[54,19],[68,21],[75,27],[66,31],[52,28],[38,27],[22,29],[9,32]],a,{sh:3});for(const[x,y]of[[8,26],[17,23],[27,24],[48,23],[58,24],[67,26]])c.line([[x,y],[x+4,y]],a[1],{in:k});},
brim(c,a,b){c.shape([[20,22,1],[19,10],[25,2],[33,4],[40,1],[50,2],[56,10],[56,22,1]],a,{sh:4});c.line([[33,4],[36,8],[41,2]],a[0]);c.shape([[19,22,1],[19,15],[38,13],[56,15],[57,22,1]],b,{sh:2});
  c.shape([[1,20],[8,22],[22,19],[38,18],[54,19],[67,21],[76,18],[70,29],[56,29],[38,27],[20,29],[7,28]],a,{sh:3});c.line([[9,25],[24,23],[52,23],[66,25]],a[1]);},
pith(c,a,b){const m=c.shape([[17,25,1],[17,13],[26,4],[38,1],[50,4],[58,13],[59,25,1]],a,{sh:5});c.dot(38,1,3,2,a[3],{ink:inkOf(a)});c.line([[38,3],[39,16]],a[1],{in:m});c.line([[28,5],[25,16]],a[1],{in:m});c.line([[48,5],[52,16]],a[1],{in:m});c.shine([[22,15],[26,9],[32,6],[30,11],[26,18]],a,m,4);c.shape([[16,25,1],[16,18],[38,16],[59,18],[60,25,1],[38,22]],b,{sh:2});
  c.shape([[6,30],[12,24],[26,21],[40,21],[56,22],[69,28],[70,33],[58,30],[42,28],[24,28],[11,33]],a,{sh:3});},
scout(c,a,b){const m=c.shape([[22,21,1],[21,10],[28,0],[37,3],[44,-1],[53,8],[55,21,1]],a,{sh:4});c.line([[37,3],[36,10]],a[0],{in:m});c.line([[29,2],[31,8]],a[1],{in:m});c.line([[45,1],[44,8]],a[1],{in:m});c.shape([[21,22,1],[21,16],[38,14],[55,16],[56,22,1]],b,{sh:2});
  c.shape([[1,25],[10,20],[26,19],[40,18],[56,19],[69,21],[76,26],[66,29],[50,28],[38,27],[20,28],[8,29]],a,{sh:3});c.dot(46,17,3,3,'#f0c840',{ink:'#6a4818'});},
bucket(c,a,b){const m=c.shape([[20,20,1],[22,7],[29,2],[45,2],[53,7],[56,20,1]],a,{sh:4});c.line([[24,8],[38,6],[52,8]],a[1],{in:m});c.shine([[25,14],[28,7],[33,6],[31,12],[28,17]],a,m,4);c.shape([[19,21,1],[20,15],[38,13],[55,15],[57,21,1]],b,{sh:2});
  c.shape([[9,31],[13,23],[22,19],[38,18],[55,19],[64,23],[69,32],[56,29],[38,26],[21,29]],a,{sh:3});c.line([[15,26],[24,23],[38,22],[54,23],[64,27]],a[1]);},
rain(c,a,b){const m=c.shape([[18,20,1],[18,8],[26,0],[38,-3],[50,0],[57,8],[58,20,1]],a,{sh:5});for(const l of[[[38,-2],[37,15]],[[37,-2],[27,5],[24,15]],[[39,-2],[49,5],[52,15]]])c.line(l,a[1],{in:m});c.shine([[21,12],[25,5],[31,1],[29,7],[25,15]],a,m,4);c.shape([[17,20,1],[18,14],[38,11],[57,14],[59,20,1]],b,{sh:2});
  const k=c.shape([[3,40],[5,29],[14,19],[26,16],[38,15],[52,16],[63,20],[72,30],[74,41],[66,34],[56,25],[38,22],[21,25],[11,34]],a,{sh:3});c.line([[9,31],[18,23],[38,19],[56,22],[67,31]],a[1],{in:k});c.line([[16,20],[26,17],[36,16]],a[4],{in:k});},
feather(c,a,b,w){c.shape([[50,17,1],[52,6],[58,-3],[66,-6,1],[66,4],[60,13]],w,{sh:2});c.line([[53,16],[58,6],[64,-3]],w[0]);c.shape([[19,22,1],[18,12],[26,3],[37,6],[46,2],[55,10],[57,22,1]],a,{sh:4});c.line([[27,5],[35,10],[45,4]],a[1]);c.shape([[18,22,1],[18,15],[38,13],[56,15],[58,22,1]],b,{sh:2});
  c.shape([[3,29],[9,21],[24,19],[40,18],[56,19],[69,21],[73,29],[60,28],[40,26],[20,28]],a,{sh:3});},
paper(c,a,b,w){const m=c.shape([[17,24,1],[13,4,1],[23,12,1],[27,-1,1],[35,10,1],[42,-3,1],[47,10,1],[57,-1,1],[57,12,1],[64,4,1],[59,24,1],[38,20]],a,{sh:4});c.line([[17,21],[38,17],[59,21]],a[1],{in:m});c.line([[27,0],[28,19]],a[1],{in:m});c.line([[42,-2],[43,18]],a[1],{in:m});c.dot(23,16,2.2,2.2,b[2],{ink:b[0]});c.dot(37,14,2.6,2.6,w[2],{ink:w[0]});c.dot(51,15,2.2,2.2,b[2],{ink:b[0]});},
bottlecap(c,a,b){const m=c.shape([[24,16,1],[19,4,1],[25,7,1],[28,0,1],[33,6,1],[37,-3,1],[41,6,1],[47,-1,1],[49,7,1],[57,5,1],[52,16,1],[38,13]],a,{sh:3});c.shape([[25,14,1],[27,8],[38,6],[49,8],[51,14,1],[38,11]],b,{in:m,sh:2});c.dot(38,9,2,1.5,'#fbf4e8',{in:m});c.line([[24,4],[26,9]],a[4],{in:m});},
mushroom(c,a,b,w){const m=c.shape([[3,24],[8,10],[21,0],[38,-4],[55,0],[68,10],[73,24],[60,28],[38,26],[16,28]],a,{sh:6,hi:2});c.shape([[8,25],[22,22],[38,21],[54,22],[68,25],[56,30],[38,28],[20,30]],w,{sh:2});for(let i=0;i<9;i++)c.line([[14+i*6,28],[16+i*5.6,24]],w[1]);
  for(const[x,y,rx,ry]of[[20,10,5,4],[37,4,6,4],[54,10,5,4],[30,17,4,3],[46,17,4.5,3],[11,20,3,2.6],[64,19,3,3]])c.dot(x,y,rx,ry,w[3],{in:m});for(const[x,y]of[[22,12],[39,6],[56,12],[48,19]])c.line([[x-1,y],[x+1,y]],w[2],{in:m});},
hardhat(c,a,b){const m=c.shape([[16,25,1],[16,13],[25,4],[38,1],[51,4],[59,13],[60,25,1]],a,{sh:5});c.shape([[32,24,1],[33,8],[36,-1],[42,-1],[45,8],[45,24,1]],b,{sh:2});c.shine([[21,16],[25,9],[30,6],[28,12],[25,19]],a,m,4);c.shape([[10,29],[15,23],[30,20],[46,20],[62,23],[70,30],[56,28],[38,26],[22,28]],a,{sh:2});c.dot(39,16,4,4,'#fff4b0',{ink:'#5a4a30'});c.dot(38,15,1.5,1.5,'#ffffff');},
swat(c,a,b,w){const m=c.shape([[13,50,1],[12,30],[15,12],[26,3],[38,1],[50,3],[61,12],[63,30],[62,48,1],[56,44],[55,26,1],[22,26,1],[20,46]],a,{sh:4});c.line([[38,2],[38,14]],a[1],{in:m});c.shine([[19,17],[23,9],[30,6],[28,11],[23,20]],a,m,4);
  const v=c.shape([[14,27,1],[14,16],[24,13],[40,12],[56,14],[65,18],[65,28,1],[40,25]],b,{sh:3});c.shape([[20,18],[30,15],[36,15],[28,22],[20,24]],w,{in:v,line:false});c.line([[44,15],[40,23]],w[3],{in:v});},
courier(c,a,b){const m=c.shape([[9,14],[16,4],[36,-1],[56,2],[66,12],[62,19,1],[38,16],[14,20,1]],a,{sh:4});c.shine([[17,10],[28,4],[40,3],[38,7],[27,9],[19,14]],a,m,4);c.shape([[15,26,1],[14,18],[38,14],[61,17],[60,25,1],[38,21]],b,{sh:2});c.shape([[24,24,1],[40,20],[60,23],[66,30],[56,31],[42,27],[27,29,1]],ramp('#2a2836'),{sh:2});c.line([[33,25],[44,23],[56,25]],'#7a7e98');
  c.shape([[38,16],[34,10],[40,4,1],[46,10],[43,16]],b,{sh:2});c.dot(40,10,1.4,1.6,a[0]);},
captain(c,a,b,w){const m=c.shape([[8,13],[17,3],[37,0],[56,2],[67,12],[62,19,1],[38,15],[13,19,1]],w,{sh:4});c.line([[14,14],[37,9],[62,14]],w[1],{in:m});c.shape([[15,26,1],[14,18],[38,14],[61,17],[60,25,1],[38,21]],a,{sh:2});c.shape([[24,24,1],[40,20],[60,23],[66,30],[56,31],[42,27],[27,29,1]],ramp('#24283a'),{sh:2});c.line([[33,25],[44,23],[56,25]],'#7a7e98');
  c.dot(41,14,5,4.4,b[2],{ink:b[0]});c.line([[41,11],[41,17]],a[0]);c.line([[38,15],[41,17],[44,15]],a[0]);},
nurse(c,a,b){const m=c.shape([[20,20,1],[17,8,1],[28,3],[46,3],[57,8,1],[55,19,1],[38,14]],a,{sh:3});c.line([[19,16],[38,10],[56,15]],a[1],{in:m});c.shape([[36,2,1],[40,2,1],[40,4,1],[42,4,1],[42,8,1],[40,8,1],[40,10,1],[36,10,1],[36,8,1],[34,8,1],[34,4,1],[36,4,1]],b,{flat:true,line:false});},
toque(c,a,b){const m=c.blobs([[24,4,10],[36,-1,12],[50,4,10],[30,10,10],[46,10,10]]);c.paint(m,a,{sh:4});c.line([[30,0],[29,10]],a[1],{in:m});c.line([[38,-2],[38,10]],a[1],{in:m});c.line([[46,1],[46,10]],a[1],{in:m});c.shape([[18,26,1],[18,13],[37,11],[56,13],[57,25,1],[38,21]],b,{sh:3});},
turban(c,a,b){const m=c.shape([[14,24],[14,12],[24,3],[38,0],[52,3],[61,12],[61,23],[50,26],[38,22],[26,27]],a,{sh:4});for(const l of[[[16,22],[34,16],[58,6]],[[14,15],[30,12],[50,3]],[[26,26],[44,18],[61,14]],[[60,22],[46,12],[26,5]],[[60,16],[40,8],[34,1]]])c.line(l,a[1],{in:m});c.dot(39,15,3.4,3.6,'#38a8c0',{ink:'#6a5030'});c.dot(38,14,1,1,'#d8f8ff');},
wrap(c,a,b){const m=c.shape([[15,30],[15,16],[25,6],[38,3],[51,6],[61,17],[62,34],[60,50],[52,61],[38,65],[24,62],[15,52],[13,40],[23,34,1],[23,46],[30,53],[40,55],[49,51],[54,42],[54,28,1],[38,24],[23,27,1],[23,34,1]],a,{sh:4});for(const l of[[[17,48],[30,58],[46,59],[58,50]],[[16,42],[24,52],[36,57]],[[20,14],[32,8],[46,7]],[[57,18],[59,34],[56,46]]])c.line(l,a[1],{in:m});
  c.shape([[15,28,1],[15,20],[38,15],[60,20],[60,27,1],[38,22]],b,{sh:2});c.shape([[14,52],[6,60],[3,78],[14,78],[20,62]],a);},
hijab(c,a){const m=c.shape([[14,34],[15,16],[25,6],[38,3],[51,6],[61,17],[62,34],[62,52],[68,66],[62,78,1],[14,78,1],[8,66],[14,50],[13,40],[22,34,1],[23,46],[30,54],[40,56],[49,51],[54,42],[54,30],[48,22],[36,19],[26,23],[22,34,1]],a,{sh:4});for(const l of[[[16,52],[32,64],[56,58]],[[14,60],[34,72],[60,66]],[[20,14],[30,8],[44,7]],[[52,56],[40,62],[24,60]]])c.line(l,a[1],{in:m});c.line([[24,26],[36,21],[48,23],[54,31]],a[4],{in:m});},
hood(c,a){const m=c.shape([[12,40],[13,18],[24,5],[38,1],[53,5],[64,18],[65,40],[60,58],[48,64],[26,64],[15,58],[22,46,1],[21,32],[26,22],[38,18],[50,22],[55,32],[54,48,1],[62,54]],a,{sh:4});c.line([[18,20],[28,9],[42,6]],a[4],{in:m});},
headband(c,a){c.shape([[16,27,1],[16,20],[37,15],[57,20],[58,27,1],[37,22]],a,{sh:2});c.shape([[16,24],[9,18],[4,22],[10,27]],a,{sh:1});c.shape([[16,24],[7,30],[8,36,1],[15,29]],a,{sh:1});},
bow(c,a,b){c.shape([[48,8],[58,0],[64,6],[60,15]],a);c.shape([[48,8],[38,2],[35,9],[40,16]],a);c.dot(48,9,3,3.4,b[2],{ink:b[0]});},
boppers(c,a,b){for(const[x0,x1,y]of c.s>.7?[[27,9,8],[48,66,7]]:[[29,17,-6],[46,60,-7]]){c.line([[x0,11],[lerp(x0,x1,.35),2],[lerp(x0,x1,.7),1],[x1,y]],inkOf(b),{w:2});c.paint(c.blobs([[x1,y,5.4]]),a,{sh:2});c.dot(x1-2,y-2,1.2,1.2,'#ffffff');}c.shape([[18,20,1],[21,11],[37,6],[53,11],[56,20,1],[49,14],[37,11],[25,14]],b,{sh:1});},
visor(c,a,b){c.shape([[15,27,1],[16,21],[37,17],[58,21],[59,27,1],[37,23]],b,{sh:2});const m=c.shape([[24,26,1],[42,21],[60,24],[70,31],[58,35],[42,31],[28,33,1]],a,{sh:3});c.line([[34,28],[46,26],[60,29]],a[4],{in:m});},
goggles(c,a,b,w){c.shape([[15,26,1],[16,20],[37,15],[58,20],[58,26,1],[37,21]],a,{sh:2});for(const x of[31,47]){c.paint(c.blobs([[x,18,7.5,6]]),b,{sh:2});c.dot(x,18,5,3.8,w[2]);c.dot(x-1.5,16.5,1.8,1.2,'#ffffff');}c.line([[38,18],[40,18]],inkOf(b),{w:2});},
veil(c,a,b){c.shape([[21,21,1],[22,10],[30,3],[40,1],[50,4],[55,11],[56,21,1]],a,{sh:4});c.shape([[20,22,1],[21,15],[38,13],[56,15],[57,22,1]],b,{sh:2});c.shape([[1,26],[10,20],[26,19],[40,18],[56,19],[69,21],[76,26],[66,30],[50,28],[38,27],[20,29],[8,30]],a,{sh:3});},
};
/** Beekeeper's gauze over (down) or behind the head */
function veilCloth(c,down){const p=c.p,m=c.mask(down?[[9,27],[7,44],[12,58],[26,65],[48,65],[62,58],[69,44],[67,27]]:[[11,26],[3,40],[4,56],[14,66],[28,60],[48,60],[62,66],[72,54],[71,38],[64,26]]);
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=y*p.w+x;if(!m[i])continue;const e=!m[i+1]||!m[i-1]||(y<p.h-1&&!m[i+p.w])||y===0;if(e)p.set(x,y,down?'#8a8478':'#b8b0a0');else if((x+y)%3===0&&(x-y+300)%3===0)p.set(x,y,'#fbf8ec');else if((x+y)%3===0||(x-y+300)%3===0)p.set(x,y,down?'#fbf8ec70':'#fbf8ecd0');else if(!down)p.set(x,y,'#e4dccca0');}}
/** Wrestler's mask over a painted face; eye and mouth holes are left to the face painter */
function wrestlerMask(c,S){const a=S.maskR,b=S.mask2R,m=c.shape([[21,31],[19,42],[23,51],[31,57],[39,59],[48,55],[53,47],[56,37],[56,25],[49,13],[37,8],[24,13],[19,22]],a,{sh:5});
  c.shape([[34,8,1],[37,18],[36,30],[40,33,1],[43,30],[44,18],[45,9,1]],b,{in:m,sh:2});c.shape([[21,40,1],[26,29],[36,31],[40,38,1],[34,44],[26,45]],b,{in:m,sh:2});c.shape([[56,39,1],[53,29],[45,31],[41,38,1],[46,43],[52,44]],b,{in:m,sh:2});c.shape([[31,50],[36,46],[45,46],[49,49],[45,54],[36,55]],b,{in:m,sh:2});c.shine([[24,24],[28,16],[33,12],[31,18],[28,26]],a,m,4);
  if(!HAIR_TAIL[S.hairStyle])for(const[x,y]of[[18,30],[18,36],[17,42]])c.line([[x,y],[x-6,y+(y-34)*.4]],b[2],{w:2});} // the ends of the lacing; with a ponytail there the tie is enough
/** El Rey's rhinoceros-beetle horns */
function beetleHorn(c,S){const h=ramp(S.horn,{contrast:1.15});c.shape([[31,15,1],[33,5],[40,-3],[50,-10],[58,-14,1],[61,-20,1],[64,-13],[71,-13,1],[64,-7],[56,-2],[49,6],[47,16,1],[39,12]],h,{sh:3});c.line([[37,8],[43,0],[52,-7]],h[4]);c.line([[44,10],[41,8]],h[0]);c.line([[48,4],[45,2]],h[0]);c.shape([[39,33,1],[44,27],[52,22],[60,21,1],[54,27],[46,34,1]],h,{sh:1});}

// ── the big face ──
const FACES={
  oval:[[21,30],[22,39],[25,46],[32,53],[39,56],[45,53],[50,46],[53,37],[53,27],[47,16],[36,12],[25,17]],
  round:[[20,31],[20,41],[24,49],[32,54],[40,55],[48,52],[53,45],[55,37],[54,27],[47,16],[36,12],[25,17]],
  square:[[20,30],[21,42],[24,50],[32,56],[43,56],[50,51],[53,43],[55,35],[54,27],[47,16],[36,12],[25,17]],
  long:[[22,30],[23,41],[26,50],[33,59],[39,61],[45,58],[50,49],[52,38],[52,27],[47,16],[36,12],[26,17]],
  heart:[[21,30],[22,39],[26,46],[34,53],[40,55],[45,52],[50,45],[53,37],[53,27],[47,16],[36,12],[25,17]],
  alien:[[17,28],[18,38],[24,48],[33,56],[40,58],[46,55],[53,46],[58,36],[58,25],[51,12],[37,6],[23,12]],
};
const faceShape=S=>S.face||(S.alien||S.eyes==='alien'?'alien':S.longFace?'long':S.build==='kid'?'round':{wide:'square',huge:'square',round:'round',slim:'heart'}[S.build]||(S.lash?'heart':'oval'));
const HAIR_INK=S=>{const r=S.hairR,l=rgb2hsl(...hexRGB(r[2]))[2];return l>.68?mixHex(r[1],'#5a4a50',.55):r[l>.4?0:1];};

/** One eye. near = the one closest to us (screen left). Hand-set pixels, so only used at portrait size. */
function bigEye(p,cx,cy,near,S,mood,o){
  const t=S.eyes||'normal',s=S.skinR,ink=mixHex('#1c1220',s[0],.18),out=near?-1:1; // out = direction of the outer corner
  const iris=ramp(S.eyeC||'#5a3a28',{contrast:1.1}),kid=S.build==='kid'||t==='round';
  let w=near?6:5,h=kid?8:t==='old'?5:t==='sharp'?6:7;const x0=Math.round(cx-w/2),lash=S.lash;
  const lidded=t==='sleepy'||t==='tired'||mood==='sleepy'||t==='dry';
  const closed=o.blink||mood==='happy';
  if(closed){ // ^ for joy, – for a blink
    const up=mood==='happy'&&!o.blink;for(let i=-1;i<=w;i++){const k=Math.abs(i-(w-1)/2)/((w+1)/2),y=up?cy-2+Math.round(k*k*4):cy+2-Math.round(k*k*2);p.set(x0+i,y,ink);p.set(x0+i,y+1,ink);}
    if(lash){p.set(out<0?x0-2:x0+w+1,cy+(up?2:0),ink);}return;}
  if(mood==='shock')h+=1;
  const y0=Math.round(cy-h/2),cut=lidded?Math.ceil(h*.42):0,tilt=t==='sharp'||mood==='angry'?1:0;
  for(let j=cut;j<h;j++)for(let i=0;i<w;i++){if(j===h-1&&(i===0||i===w-1))continue;if(tilt&&j===cut&&(near?i>=w-2:i<=1)&&!lidded)continue;p.set(x0+i,y0+j,j===cut?'#c8c0d0':i===0&&near?'#ece4ec':'#ffffff');}
  // iris: four wide, dark on top, light pooled at the bottom, one glint
  const iw=mood==='shock'?2:4,ix=x0+(w-iw+1>>1),jh=h;
  for(let j=Math.max(cut,mood==='shock'?2:0);j<jh-(mood==='shock'?2:0);j++)for(let i=0;i<iw;i++){if((j===jh-1)&&(i===0||i===iw-1)&&iw>2)continue;const mid=i>0&&i<iw-1,c=iw===2?iris[0]:j<=cut+(h>6?1:0)?mixHex(iris[0],'#100818',.4):mid&&j<jh-2?'#140c18':j>=jh-2?iris[3]:iris[2];p.set(ix+i,y0+j,c);}
  if(mood!=='shock'){const gy=y0+Math.max(cut+1,1);p.set(ix,gy,'#ffffff');if(!lidded){p.set(ix+1,gy,'#ffffff');p.set(ix,gy+1,'#ffffff');}}
  // upper lid and lashes
  const ly=y0+cut-1;for(let i=-1;i<=w;i++){const drop=(i===-1&&near)||(i===w&&!near)?1:0,inner=(near?i>=w-1:i<=0)&&tilt?1:0;p.set(x0+i,ly+drop+inner,ink);if(i>=0&&i<w&&(lash||kid||!lidded))p.set(x0+i,ly-1+(tilt&&(near?i>=w-2:i<=1)?1:0),ink);}
  if(lidded){for(let j=0;j<cut-1;j++)for(let i=0;i<w;i++)p.set(x0+i,y0+j,j===0?s[1]:mixHex(s[2],s[3],.5));}
  if(lash){const ox=out<0?x0-2:x0+w+1;p.set(ox,ly,ink);p.set(ox,ly+1,ink);p.set(ox+out,ly-1,ink);}
  for(let i=1;i<w-1;i++)p.set(x0+i,y0+h,s[1]);
  if(S.bags||mood==='sleepy'){const b=mixHex(s[1],'#5a4080',S.bags?.6:.25);for(let i=0;i<w;i++)p.set(x0+i,y0+h+(i===0||i===w-1?0:1),b);if(S.bags){for(let i=1;i<w-1;i++)p.set(x0+i,y0+h+2,mixHex(s[2],b,.45));for(let i=1;i<w-1;i++)p.set(x0+i,y0+h+3,b);}}
}
/** The couriers' eyes: enormous, dark, wet and kind */
function alienEye(p,c,cx,cy,near,S,mood,o){
  const ink=S.eyeDark||'#1a1830',s=S.skinR,rx=near?8:7,ry=mood==='shock'?11:9.5,tilt=near?1:-1,t=S.eyes;
  if(o.blink||mood==='happy'||t==='alienhappy'){const up=!o.blink;for(let i=-rx;i<=rx;i++){const k=Math.abs(i)/rx,y=up?cy-3+Math.round(k*k*6):cy+3-Math.round(k*k*3);p.set(cx+i,y,ink);p.set(cx+i,y+1,ink);}return;}
  const m=c.mask([[cx-rx,cy-2*tilt],[cx-2,cy-ry],[cx+rx-2,cy-ry+3],[cx+rx,cy+2*tilt],[cx+2,cy+ry],[cx-rx+2,cy+ry-3]].map(a=>a));
  c.paint(m,[ink,ink,ink,mixHex(ink,'#5a68a8',.35),ink],{sh:0,hi:1,ink:s[0]});
  c.shape([[cx-4,cy+3],[cx+1,cy+6],[cx+5,cy+2],[cx+4,cy+6],[cx,cy+8],[cx-3,cy+6]],['#4a5a98','#4a5a98','#4a5a98','#4a5a98','#4a5a98'],{in:m,line:false});
  p.ell(cx-3,cy-4,1.6,2,'#ffffff');p.set(cx+3,cy+3,'#a8c0e8');p.set(cx+4,cy+3,'#a8c0e8');p.set(cx+3,cy+4,'#a8c0e8');
  const lid=(mood==='sleepy'||t==='aliensleepy')?ry+3:mood==='sad'||mood==='worried'?6:mood==='angry'||S.brow==='angry'?8:0;
  if(lid)for(let y=-ry-1;y<=ry;y++)for(let x=-rx-1;x<=rx+1;x++){const X0=cx+x,Y0=cy+y;if(!m[Y0*p.w+X0])continue;const inner=(near?x:-x)/rx,edge=-ry+lid+(mood==='angry'||(S.brow==='angry'&&!mood)?inner*4:lid===6?-inner*4:0);if(y<edge-.5)p.set(X0,Y0,s[2]);else if(y<edge+.5)p.set(X0,Y0,s[0]);}
}
function bigBrow(p,cx,y,near,S,mood){
  const c=S.alien?S.skinR[0]:HAIR_INK(S),w=near?8:7,th=S.brow==='thick'||S.build==='huge'||S.beard?2:S.lash||S.brow==='thin'?1:2,x0=Math.round(cx-w/2);
  const base=mood||(S.brow==='angry'?'angry':S.eyes==='sharp'?'firm':S.eyes==='sleepy'||S.eyes==='tired'?'flat':'');
  const lift={happy:-1,shock:-3,sad:0,worried:-1,angry:2,sleepy:0,firm:1,flat:1}[base]||0;
  for(let i=0;i<w;i++){const u=near?i/(w-1):1-i/(w-1); // 0 outer … 1 inner
    let dy=Math.round((1-Math.sin(u*Math.PI*.8+.35))*2);if(base==='angry')dy=Math.round(u*3)-1;if(base==='firm')dy=Math.round(u*1.6);if(base==='sad'||base==='worried')dy=Math.round((1-u)*3.2)-1;if(base==='sleepy'||base==='flat')dy=Math.round((1-u)*1.4);
    for(let k=0;k<th;k++)if(!(k===1&&(u<.12)))p.set(x0+i,y+lift+dy+k,c);}
}
/** Mouths, centred at mx,my */
function bigMouth(p,mx,my,S,mood,o){
  const s=S.skinR,ln=S.lips?mixHex(S.lips,'#301020',.35):mixHex(s[0],'#5a1c28',.35),in0='#6a1c2c',tong='#e07078',tee='#fffaf4';
  const row=(y,x0,x1,c)=>{for(let x=x0;x<=x1;x++)p.set(mx+x,my+y,c);};
  const open=(w,h,teeth)=>{for(let j=0;j<h;j++){const k=j===0?0:j===h-1?2:j>=h-2?1:0;row(j,-w+k,w-k,teeth&&j===0?tee:j>=h-2&&h>3?tong:in0);}row(-1,-w,w,ln);row(h,-w+3,w-3,ln);for(let j=0;j<h;j++){const k=j===h-1?2:j>=h-2?1:0;p.set(mx-w-1+k,my+j,ln);p.set(mx+w+1-k,my+j,ln);}};
  const lips=()=>{if(S.lips){row(-1,-2,-1,S.lips);row(-1,1,2,S.lips);row(1,-2,2,mixHex(S.lips,'#ffffff',.15));}};
  if(mood==='shock'){open(2,o.talk?6:4);return;}
  if(mood==='happy'||(S.grin&&!mood)){if(S.grin==='big'&&!mood){open(6,o.talk?6:5,true);}else if(o.talk)open(5,5,true);else if(S.gap||S.build==='kid')open(5,4,true);else{open(5,3,true);}if(S.id==='pip')p.set(mx+1,my,in0);p.set(mx-7,my-2,ln);p.set(mx+7,my-2,ln);return;}
  if(mood==='angry'){if(o.talk)open(4,4,true);else{row(0,-4,4,ln);p.set(mx-5,my+1,ln);p.set(mx+5,my+1,ln);row(2,-2,2,s[1]);}return;}
  if(mood==='sad'){if(o.talk)open(3,3);else{row(0,-2,2,ln);p.set(mx-3,my+1,ln);p.set(mx+3,my+1,ln);p.set(mx-4,my+2,ln);p.set(mx+4,my+2,ln);row(3,-1,1,s[1]);}return;}
  if(mood==='worried'){if(o.talk)open(3,3);else for(let x=-4;x<=4;x++)p.set(mx+x,my+[0,1,0,1][(x+8)&3],ln);return;}
  if(mood==='sleepy'){if(o.talk)open(2,4);else{row(1,-2,2,ln);p.set(mx+4,my+2,'#a8d8f0');p.set(mx+4,my+3,'#a8d8f0');}return;}
  if(o.talk){open(S.lips?3:4,4,true);return;}
  row(0,-3,3,ln);p.set(mx-4,my-1,ln);p.set(mx+4,my-1,ln);if(S.smirk==='sly'){row(0,-3,3,s[3]);p.set(mx-4,my-1,s[3]);row(0,-3,1,ln);p.set(mx-4,my-1,ln);p.set(mx+2,my-1,ln);p.set(mx+3,my-1,ln);p.set(mx+4,my-2,ln);p.set(mx+5,my-3,ln);p.set(mx+6,my-3,s[1]);row(2,-2,0,s[1]);return;}if(S.smirk||S.eyes==='sharp'){p.set(mx+5,my-2,ln);}lips();if(!S.lips)row(2,-1,1,s[1]);
}
/** Neck, head, ear, features. Everything between the back hair and the fringe. */
function bigHead(c,S,mood,o){
  const p=c.p,s=S.skinR,F=FACES[faceShape(S)],alien=faceShape(S)==='alien',kid=S.build==='kid',big=S.build==='huge'||S.build==='wide';
  if(!(HAIR[S.hairStyle]||{}).tail){if(!alien||S.hairStyle!=='bald')c.shape([[22,33],[16,31],[15,38],[18,45],[24,44]],S.skinP,{sh:2});c.line([[18,36],[20,39],[19,42]],s[1]);}
  const m=c.shape(F,S.skinP,{sh:4,hi:2,ink:mixHex(s[0],'#30141c',.25)});c._face=m;
  if(alien){c.dot(30,14,5,3,s[4],{in:m});c.line([[44,10],[50,14]],s[2]);c.shape([[46,46],[52,40],[56,34],[56,44],[48,54]],[s[1],s[1],s[1],s[1],s[1]],{in:m,line:false});}
  const L=[32,36],R=[46,36];const ey=kid?38:36;
  // colour in the cheeks
  const bl=S.blush||(kid||S.lash?mixHex(s[3],'#f05860',.3):null);if(bl||mood==='happy'){const b=bl||mixHex(s[3],'#f05860',.25);c.dot(28,ey+8,3.4,1.8,b,{in:m});c.dot(50,ey+8,2.4,1.8,b,{in:m});}
  if(S.freckles)for(const[x,y]of[[27,43],[30,44],[28,46],[33,45],[47,45],[50,44],[49,46]])p.set(x,y+ey-36,s[1]);
  if(S.age>0){c.line([[33,45],[31,48]],s[1]);c.line([[48,45],[49,48]],s[1]);}
  if(S.age>1){c.line([[25,40],[27,41]],s[1]);c.line([[25,42],[27,42]],s[1]);if(!S.hat){c.line([[32,24],[43,24]],s[1]);c.line([[34,27],[45,27]],s[1]);}c.line([[29,43],[34,43]],s[1]);c.line([[45,43],[49,43]],s[1]);}
  if(alien){const y=S.hairStyle==='bald'?33:36;alienEye(p,c,29,y,true,S,mood,o);alienEye(p,c,48,y,false,S,mood,o);p.set(39,44,s[1]);p.set(41,44,s[1]);bigMouth(p,40,50,S,mood,o);bigBeard(c,S,m,o,mood);return m;}
  // nose
  if(big||S.nose==='big'||S.age>1){c.line([[42,36],[44,42],[42,45],[38,45]],s[1]);p.set(42,43,s[4]);p.set(41,42,s[4]);p.set(43,44,s[1]);p.set(39,44,s[1]);}else if(kid){p.set(41,44,s[1]);p.set(42,44,s[1]);p.set(41,43,s[4]);}else{p.set(42,41,s[1]);p.set(43,42,s[1]);p.set(43,43,s[1]);p.set(42,44,s[1]);p.set(41,44,s[1]);p.set(41,42,s[4]);}
  bigEye(p,L[0],ey+1,true,S,mood,o);bigEye(p,R[0],ey+1,false,S,mood,o);
  bigMouth(p,40,kid?49:big?50:49,S,mood,o);
  bigBeard(c,S,m,o,mood);
  const by=kid?28:29;bigBrow(p,31,by,true,S,mood);bigBrow(p,47,by,false,S,mood);
  if(S.paint)for(const x of[26,49])c.line([[x,43],[x+4,43]],S.paint,{w:2});
  if(S.plaster){c.shape([[25,45,1],[32,42,1],[33,45,1],[26,48,1]],ramp('#f0c890'),{flat:true});p.set(29,45,'#c89868');}
  return m;
}
/** Tears and sweat, painted last so hair never hides them */
function moodMarks(c,S,mood){const p=c.p,y=S.build==='kid'?1:0;
  if(mood==='sad'&&S.glasses!=='square'){for(const x of[28,49]){c.line([[x,43+y],[x,47+y]],'#8cc8f4',{w:2});c.line([[x,44+y],[x,45+y]],'#e8f8ff');}}
  if(mood==='worried'||mood==='shock'){c.shape([[60,18,1],[64,25],[60,29],[56,25]],['#4a90c8','#6ab8ec','#9cd8f8','#d8f4ff','#ffffff'],{sh:1});}
  if(mood==='angry'){for(const[a,b]of[[[60,12],[62,17]],[[60,12],[66,11]],[[68,14],[66,19]],[[68,14],[73,15]]])c.line([a,b],'#d83840',{w:2});}}
function bigBeard(c,S,m,o,mood){const r=S.beardR,p=c.p,b=S.beard;if(!b)return;const gapY=o.talk||mood==='happy'||S.grin?5:3;
  const small=c.s<.8,mouthHole=()=>small||bigMouth(p,40,S.build==='wide'||S.build==='huge'?50:49,S,mood,o);
  if(b==='full'||b==='long'||b==='curly'){const end=b==='long'?74:b==='curly'?64:61;
    const q=b==='curly'?c.blobs([[24,46,5],[28,53,6],[35,58,7],[43,58,7],[50,52,6],[53,45,4],[40,62,5],[33,49,4],[47,49,4],[40,54,8]]):c.mask([[20,37,1],[20,46],[24,55],[32,end-2],[39,end,b==='long'?1:0],[47,end-3],[53,52],[56,43],[55,35,1],[52,43],[47,45],[40,44],[32,45],[26,44]]);
    c.paint(q,r,{sh:3});for(const l of[[[28,48],[31,56]],[[36,54],[38,end-3]],[[46,53],[44,end-5]],[[51,46],[49,52]]])c.line(l,r[1],{in:q});c.shape([[33,47],[37,45],[44,45],[48,47],[46,50+gapY-2],[40,51+gapY-2],[35,50+gapY-2]],S.skinP,{sh:0,hi:0,line:false});mouthHole();c.shape([[32,48,1],[36,44],[40,45],[45,44],[50,48,1],[45,47],[40,47],[36,47]],r,{sh:1});}
  if(b==='stache')c.shape([[32,48,1],[35,44],[40,45],[45,44],[49,48,1],[45,47],[40,46.5],[36,47]],r,{sh:1});
  if(b==='bigstache'){const q=c.shape([[25,50,1],[29,46],[35,43],[40,45],[46,43],[51,46],[56,49,1],[51,52],[45,51],[40,49],[35,52],[29,53]],r,{sh:2});c.line([[34,46],[30,50]],r[1],{in:q});c.line([[46,46],[50,50]],r[1],{in:q});if(S.fakeStache){c.line([[25,50],[23,47]],r[2]);c.line([[53,52],[57,55]],r[2]);}}
  if(b==='goatee'){const q=c.shape([[36,53],[40,52],[44,53],[43,58],[40,61,1],[37,58]],r,{sh:1});c.line([[40,54],[40,58]],r[1],{in:q});c.shape([[34,47,1],[40,45],[47,47,1],[40,46.6]],r,{flat:true,line:false});}
  if(b==='stubble'&&small){c.line([[28,50],[34,54],[44,54],[50,49]],mixHex(S.skinR[2],r[1],.4));}else if(b==='stubble')for(let y=42;y<58;y++)for(let x=22;x<54;x++)if(m[y*p.w+x]&&(x+y*2)%4===0&&(y>50||x<29||x>50||(y<47&&y>44&&x>34&&x<47)))p.set(x,y,mixHex(S.skinR[2],r[1],.5));
}
/** Spectacles */
function bigGlasses(c,S,mood){const g=S.glasses,k=S.glassesC||'#1c1824',p=c.p;if(!g||g==='none')return;const ey=S.build==='kid'?1:0;
  if(g==='square'){ // Dr. Marshall's: absurdly large, perfectly black. They are most of his acting.
    const c0=c,j=mood==='shock'?-3:mood==='sad'?2:mood==='happy'?-1:0;if(j){c=new Cel(c.p,c.s,c.x,c.y+j*c.s,c.flip);}
    for(const[x,w]of[[21,19],[43,16]]){c.shape([[x,29,1],[x+w,29,1],[x+w-1,43,1],[x+1,43,1]],[k,k,k,k,k],{flat:true,ink:k});c.line([[x+3,32],[x+7,32]],'#a8b4dc');c.line([[x+3,33],[x+4,33]],'#a8b4dc');c.line([[x+3,41],[x+w-6,31]],'#2c2a40');c.line([[x+6,41],[x+w-3,32]],'#2c2a40');c.line([[x+1,30],[x+w-1,30]],'#4a4a66');}
    c.line([[40,32],[43,32]],k,{w:2});c.line([[21,33],[16,34]],k,{w:2});return;}
  const lens=(x,y,rx,ry)=>{const m=c.blobs([[x,y,rx,ry]]);for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++)if(m[j*p.w+i]){const e=!m[j*p.w+i-1]||!m[j*p.w+i+1]||!m[(j-1)*p.w+i]||!m[(j+1)*p.w+i];if(e)p.set(i,j,k);else if(g==='shades')p.set(i,j,'#262234');else if((i+j)%(rx*2|0)<2&&i<x+1)p.set(i,j,'#ffffff90');}};
  if(g==='shades'){for(const[x,w]of[[24,15],[42,13]]){c.shape([[x,32,1],[x+w,32,1],[x+w-1,39],[x+w/2,42],[x+1,39]],ramp('#2a2638'),{sh:0,hi:1,ink:k});c.line([[x+3,34],[x+6,34]],'#98a0d0');}c.line([[39,33],[42,33]],k,{w:2});c.line([[24,33],[18,35]],k);return;}
  if(g==='big'){lens(31.5,33.5,8.5,7);lens(48,33.5,7.5,7);c.line([[39,32],[41,32]],k,{w:2});c.line([[23,32],[17,31]],k);return;}
  const small=g==='small',ry=small?5:6.5;lens(32,37+ey+(small?1:0),small?6:7.5,ry);lens(47,37+ey+(small?1:0),small?5:6.5,ry);c.line([[39,36+ey],[41,36+ey]],k);c.line([[25,36+ey],[18,35+ey]],k);
}

// ═════════════ 2. PORTRAITS ═════════════
/** Shoulder line per build: [half width at the bottom, shoulder y, neck half width, head shift y] */
const BUST={kid:[25,66,6,6],slim:[30,63,7,0],normal:[33,62,8,0],tall:[31,63,8,-1],wide:[39,61,10,1],round:[39,61,9,2],huge:[46,68,13,12],old:[30,64,7,3],tiny:[28,67,6,6]};
/** Backdrops: a flat colour, a paler disc behind the head, and a small motif that says who this is */
function backdrop(p,S){
  const[col,mot]=Array.isArray(S.backdrop)?S.backdrop:['#90b8d8','plain'],r=ramp(col,{contrast:.55}),lo=r[1],mid=r[2],hi=r[3],c=new Cel(p);
  p.rect(0,0,76,76,mid);for(let y=52;y<76;y++)for(let x=0;x<76;x++)if(y>62||((x+y)&1)===0&&y>58||((x&1)===0&&(y&1)===0))p.set(x,y,lo);
  const disc=()=>{p.ell(38,34,31,31,mixHex(mid,hi,.55));p.ell(38,34,26,26,hi);};
  const each=(n,f)=>{for(let i=0;i<n;i++)f(i,hash2(i,3,col.length+mot.length),hash2(i,9,mot.charCodeAt(0)));};
  switch(mot){
    case'burst':for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.13;p.poly([[38,36],[38+Math.cos(a)*70,36+Math.sin(a)*70],[38+Math.cos(a+.27)*70,36+Math.sin(a+.27)*70]],hi);}p.ell(38,36,24,24,mixHex(hi,'#ffffff',.3));break;
    case'hazard':for(let y=0;y<76;y++)for(let x=0;x<76;x++)if((y<9||y>66)&&((x+y+200)%12<6))p.set(x,y,'#3a3648');disc();break;
    case'checker':for(let y=0;y<76;y++)for(let x=0;x<76;x++)if((y<12||y>64)&&(((x>>2)+(y>>2))&1))p.set(x,y,'#3a3648');disc();break;
    case'stripes':for(let x=0;x<76;x++)if(x%12<6)p.rect(x,0,1,76,hi);break;
    case'waves':disc();for(const y of[8,18,28])for(let x=0;x<76;x++){p.set(x,y+Math.round(Math.sin(x*.42+y)*1.6),hi);p.set(x,y+1+Math.round(Math.sin(x*.42+y)*1.6),hi);}for(let y=50;y<76;y++)for(let x=0;x<76;x++)if(y>54+Math.sin(x*.3)*2)p.set(x,y,lo);break;
    case'dunes':p.rect(0,0,76,76,hi);p.ell(60,16,9,9,mixHex(hi,'#ffffff',.6));for(let x=0;x<76;x++){const y=Math.round(38+Math.sin(x*.07+1)*7);p.rect(x,y,1,76-y,mid);const y2=Math.round(52+Math.sin(x*.09+3)*5);p.rect(x,y2,1,76-y2,lo);}break;
    case'city':disc();{let x=0,i=0;while(x<76){const w=7+Math.floor(hash2(i,2)*6),h=18+Math.floor(hash2(i,5)*30);p.rect(x,76-h-10,w,h+10,lo);for(let y=76-h-7;y<72;y+=4)for(let k=x+2;k<x+w-1;k+=3)if(hash2(k,y)>.45)p.set(k,y,mixHex(hi,'#fff0a0',.6));x+=w+1;i++;}}break;
    case'stars':for(let y=0;y<76;y++)for(let x=0;x<76;x++)p.set(x,y,y<30?lo:(y<44&&((x+y)&1))?lo:mid);p.ell(38,34,27,27,mixHex(mid,hi,.4));each(18,(i,a,b)=>{const x=3+a*70,y=2+b*60;p.set(x,y,'#fff8d8');if(i%4===0){p.set(x-1,y,'#fff8d8');p.set(x+1,y,'#fff8d8');p.set(x,y-1,'#fff8d8');p.set(x,y+1,'#fff8d8');}});break;
    default:disc();
  }
  const cH=mixHex(hi,'#ffffff',.45);
  if(mot==='leaves')for(const[x,y,a]of[[7,12,.6],[68,14,2.4],[5,36,-.4],[71,38,3.5],[14,3,1.2],[60,3,2]]){const dx=Math.cos(a)*7,dy=Math.sin(a)*7;c.shape([[x-dx,y-dy,1],[x+dy*.6,y-dx*.6],[x+dx,y+dy,1],[x-dy*.6,y+dx*.6]],[lo,mixHex(lo,'#000000',.12),lo,lo,lo],{line:false,sh:1});p.line(x-dx*.8,y-dy*.8,x+dx*.8,y+dy*.8,mid);}
  if(mot==='hex'||mot==='comb')for(const[x,y]of[[8,8],[20,1],[8,22],[68,10],[56,2],[69,24],[4,36],[73,38]]){const f=mot==='comb';c.shape([0,1,2,3,4,5].map(i=>[x+Math.cos(i*Math.PI/3)*6.4,y+Math.sin(i*Math.PI/3)*6.4,1]),f?[lo,mid,mixHex(hi,'#ffe070',.4),cH,cH]:[mid,mid,hi,cH,cH],{sh:f?2:0,ink:f?lo:mid});}
  if(mot==='dots')for(let y=4;y<76;y+=12)for(let x=(y/12&1)?4:10;x<76;x+=12)p.ell(x,y,1.6,1.6,cH);
  if(mot==='spores'){each(22,(i,a,b)=>{const x=2+a*72,y=2+b*66;p.ell(x,y,i%5===0?2:i%3===0?1:0,i%5===0?2:i%3===0?1:0,i&1?cH:'#fff6d8');});}
  if(mot==='bolts')for(const[x,y]of[[9,8],[64,12],[6,40],[68,44]])p.sprite(x-3,y-5,['...kk','..kk.','.kkkk','...kk','..kk.','.kk..','.k...'],{k:'#fff8a0'});
  if(mot==='atoms')for(const[x,y,q]of[[12,12,0],[64,14,1]]){p.ring(x,y,9,3.4,cH);c.line([[x-6,y-7],[x+1,y+1],[x+6,y+7]],cH);c.line([[x+6,y-7],[x,y+1],[x-6,y+7]],cH);p.ell(x,y,1.4,1.4,'#fff8a0');}
  if(mot==='notes')for(const[x,y]of[[8,10],[64,8],[5,34],[69,34]])p.sprite(x-3,y-5,['..kkkk','..k..k','..k..k','..k..k','kkk.kk','kk..kk'],{k:cH});
  if(mot==='letters')for(const[x,y]of[[10,9],[64,11],[6,34],[70,36]]){p.rect(x-6,y-4,12,8,'#fff8ec');p.line(x-6,y-4,x,y+1,lo);p.line(x+5,y-4,x,y+1,lo);p.rect(x-6,y+4,12,1,lo);}
  if(mot==='gear')for(const[x,y,k]of[[8,12,8],[69,20,9]]){for(let i=0;i<8;i++){const a=i*Math.PI/4;p.ell(x+Math.cos(a)*k,y+Math.sin(a)*k,1.8,1.8,lo);}p.ell(x,y,k-1,k-1,lo);p.ell(x,y,k*.35,k*.35,hi);}
  if(mot==='frame'){for(const q of[1,4]){p.rect(q,q,76-q*2,1,q===1?'#f0d078':'#a87838');p.rect(q,75-q,76-q*2,1,'#a87838');p.rect(q,q,1,76-q*2,q===1?'#f0d078':'#a87838');p.rect(75-q,q,1,76-q*2,'#a87838');}}
}

/** Chest, shoulders and collar */
function bustClothes(c,S){
  const p=c.p,[hw,sy,nw,hy]=BUST[S.build]||BUST.normal,r=S.topR,r2=S.top2R,s=S.skinP,ir=S.innerR,X0=38,top=S.top,cy=54+hy,ex=S.extra.map(e=>Array.isArray(e)?e:[e]),has=k=>ex.find(e=>e[0]===k);
  const L=X0-hw,R=X0+hw,sl=S.sleeve==='none'?s:S.sleeveR;
  const body=()=>[[L-2,79],[L,sy+9],[L+7,sy+2],[X0-nw-5,cy+3],[X0-nw,cy],[X0+nw+2,cy],[X0+nw+7,cy+3],[R-7,sy+2],[R,sy+9],[R+2,79]];
  // neck first; the collar goes over it
  const neck=()=>{const m=c.shape([[X0-nw,44+hy],[X0-nw-1,cy+4],[X0-nw-5,cy+9],[X0+nw+6,cy+9],[X0+nw+2,cy+4],[X0+nw+1,44+hy]],s,{sh:3});c.shape([[X0-nw,44+hy],[X0-nw,cy+1],[X0+3,cy+5],[X0+nw+2,cy],[X0+nw+2,44+hy]],Array(5).fill(s[1]),{in:m,line:false});return m;};
  const arms=()=>{c.line([[L+9,sy+8],[L+11,79]],inkOf(sl));c.line([[R-9,sy+8],[R-11,79]],inkOf(sl));};
  const sleeves=(q=sl)=>{for(const[a,b,d]of[[L,L+11,1],[R,R-11,-1]])c.shape([[a-3*d,80],[a,sy+9],[a+6*d,sy+2],[b+1*d,sy+4],[b,80]],q,{sh:3});};
  const V=(w,d,q,o={})=>c.shape([[X0-w,cy-1,1],[X0+1,cy+d,1],[X0+w+2,cy-1,1],[X0+1,cy-6]],q,Object.assign({sh:1},o));
  const lapel=(q,w=9,d=20)=>{c.shape([[X0-w,cy-2,1],[X0-w-5,cy+4],[X0-w+1,cy+9,1],[X0-w-1,cy+11,1],[X0,cy+d,1],[X0-3,cy+8]],q,{sh:1});c.shape([[X0+w+2,cy-2,1],[X0+w+7,cy+4],[X0+w+1,cy+9,1],[X0+w+3,cy+11,1],[X0+2,cy+d,1],[X0+5,cy+8]],q,{sh:1});};
  const tie=(col,x=X0+1,dx=0)=>{const t=ramp(col);c.shape([[x-3,cy+4,1],[x+3,cy+4,1],[x+2,cy+8,1],[x-2,cy+8,1]],t,{sh:1});c.shape([[x-2,cy+8,1],[x+2,cy+8,1],[x+4+dx,cy+18,1],[x+dx,cy+23,1],[x-4+dx,cy+18,1]],t,{sh:1});};
  const collar=(q,w=9)=>{c.shape([[X0-w,cy-3,1],[X0-w-3,cy+4],[X0-5,cy+9,1],[X0+1,cy+3,1],[X0-4,cy]],q,{sh:1});c.shape([[X0+w+2,cy-3,1],[X0+w+5,cy+4],[X0+7,cy+9,1],[X0+1,cy+3,1],[X0+6,cy]],q,{sh:1});};
  const buttons=(col,y0=cy+10,st=6)=>{for(let y=y0;y<76;y+=st){p.set(X0+1,y,col);p.set(X0+2,y,col);p.set(X0+1,y+1,mixHex(col,'#000000',.3));}};
  const main=(q=r,o)=>c.shape(body(),q,Object.assign({sh:5},o));
  const crew=(q=r2)=>c.shape([[X0-nw-4,cy,1],[X0-nw-1,cy+6],[X0+1,cy+9],[X0+nw+3,cy+6],[X0+nw+6,cy,1],[X0+nw+3,cy+3],[X0+1,cy+5],[X0-nw-1,cy+3]],q,{sh:1});
  const zones={x:X0,cy,sy,L,R,nw,hy};
  switch(top){
    case'tee':{neck();const m=main();sleeves();crew(r);if(S.print)c.shape([0,1,2,3,4,5,6,7,8,9].map(i=>[X0+1+Math.sin(i*Math.PI/5)*(i&1?3.4:8),70+hy*.4-Math.cos(i*Math.PI/5)*(i&1?3.4:8),1]),ramp(S.print),{in:m,sh:1});break;}
    case'stripes':{neck();const m=main();for(let y=cy+4;y<80;y+=10)c.shape([[L-4,y+3],[X0,y+6],[R+4,y+3],[R+4,y+8],[X0,y+11],[L-4,y+8]],r2,{in:m,line:false,sh:4});arms();crew(r2);break;}
    case'plaid':{neck();const m=main();for(let x=L;x<R;x+=8)c.line([[x,cy],[x-(38-x)*.08,79]],r2[2],{in:m});for(let y=cy+6;y<78;y+=7){c.line([[L,y+2],[X0,y+3],[R,y+2]],r2[2],{in:m,w:2});}arms();collar(r);buttons(r2[4]);break;}
    case'hawaiian':{neck();const m=main();for(const[x,y]of[[L+5,70],[L+16,64],[X0-9,73],[X0+13,66],[R-12,74],[R-4,68],[X0+21,75]]){for(let a=0;a<5;a++)c.dot(x+Math.cos(a*1.257)*2.4,y+Math.sin(a*1.257)*2.4,1.3,1.3,r2[3],{in:m});p.set(x,y,'#f06050');}V(7,14,s);collar(r);arms();break;}
    case'shirt':{neck();main();sleeves();if(S.tieC)tie(S.tieC);collar(mixRamp(r));if(!S.tieC)c.line([[X0+1,cy+4],[X0+1,79]],r[1]);if(!S.tieC)buttons(r[4]);break;}
    case'uniform':{neck();const m=main();arms();collar(r2,8);c.line([[X0+1,cy+6],[X0+1,79]],r[0]);buttons(r2[4],cy+9,5);for(const[x,d]of[[L+4,1],[R-4,-1]]){c.shape([[x,sy+6,1],[x+9*d,sy,1],[x+12*d,sy+4,1],[x+2*d,sy+10,1]],r2,{sh:1});}c.shape([[R-20,sy+9,1],[R-12,sy+9,1],[R-12,sy+13,1],[R-16,sy+16,1],[R-20,sy+13,1]],r2,{sh:1});break;}
    case'vest':{neck();main(ir);sleeves(S.sleeveR);for(const d of[-1,1])c.shape([[X0+1+d*(nw+5),cy+1,1],[X0+1+d*(hw-10),sy+2],[X0+1+d*(hw-11),80,1],[X0+1+d*6,80,1],[X0+1+d*5,cy+14]],r,{sh:3});collar(ir);for(const d of[-1,1]){c.line([[X0+1+d*9,cy+17],[X0+1+d*18,cy+17]],r[0]);c.line([[X0+1+d*9,cy+18],[X0+1+d*18,cy+18]],r[3]);}buttons(ir[0],cy+11,7);break;}
    case'suit':{neck();main();arms();V(8,20,ramp('#f6f2f0'),{sh:2});if(S.tieC)tie(S.tieC);else if(!has('bowtie')){c.line([[X0+1,cy+5],[X0+1,cy+18]],'#c8c0d0');}collar(ramp('#f6f2f0'),8);lapel(r,10,22);c.shape([[R-21,sy+11,1],[R-14,sy+10,1],[R-14,sy+13,1],[R-20,sy+14,1]],ramp(S.lips||'#f4ecec'),{sh:0});break;}
    case'coat':{neck();main(ir);if(S.innerPattern)for(const[x,y]of[[X0-4,cy+9],[X0+4,cy+13],[X0-2,cy+18],[X0+7,cy+7],[X0+2,cy+22]])c.dot(x,y,1.2,1.2,S.innerPattern);
      if(S.courier){c.line([[X0+1,cy+5],[X0+1,79]],ir[0]);buttons('#f0c040',cy+8,5);}else if(S.tieC)S.tieWrong?tie(S.tieC,X0+3,-7):tie(S.tieC);collar(S.courier?ramp('#f0c040'):ir,8);
      const w=S.coatOpen===false?1:8;for(const d of[-1,1])c.shape([[X0+1+d*(nw+3),cy-2,1],[X0+1+d*(hw-8),sy+1],[X0+1+d*hw,sy+9],[X0+1+d*(hw+3),80],[X0+1+d*w,80,1],[X0+1+d*(w-1),cy+18],[X0+1+d*(nw-1),cy+6]],r,{sh:4});
      c.line([[L+9,sy+9],[L+11,79]],inkOf(r));c.line([[R-9,sy+9],[R-11,79]],inkOf(r));lapel(r,10,S.coatOpen===false?16:21);if(S.collarUp){c.shape([[X0-nw-4,cy+7],[X0-nw-7,cy-7,1],[X0-nw+1,cy-3],[X0-3,cy+10,1]],r,{sh:1});c.shape([[X0+nw+6,cy+7],[X0+nw+9,cy-7,1],[X0+nw+1,cy-3],[X0+5,cy+10,1]],r,{sh:1});}
      if(S.id==='doctor'||S.id==='felix'||S.id==='doc'){c.line([[R-21,sy+13],[R-12,sy+12]],r[0]);c.line([[R-18,sy+12],[R-18,sy+7]],'#e04848',{w:2});c.line([[R-15,sy+12],[R-15,sy+8]],'#3a70c8',{w:2});}break;}
    case'jacket':case'bomber':{neck();main(ir);for(const d of[-1,1])c.shape([[X0+1+d*(nw+3),cy-1,1],[X0+1+d*(hw-7),sy+1],[X0+1+d*hw,sy+9],[X0+1+d*(hw+3),80],[X0+1+d*6,80,1],[X0+1+d*7,cy+14]],r,{sh:4});
      c.line([[L+9,sy+9],[L+11,79]],inkOf(r));c.line([[R-9,sy+9],[R-11,79]],inkOf(r));collar(top==='bomber'?r2:r,10);c.line([[X0-5,cy+12],[X0-5,79]],r2[3]);c.line([[X0+7,cy+12],[X0+7,79]],r2[2]);
      if(top==='bomber'){for(const d of[-1,1])c.shape([[X0+1+d*8,cy+13,1],[X0+1+d*(hw+1),sy+12,1],[X0+1+d*(hw+2),sy+15,1],[X0+1+d*8,cy+16,1]],r2,{sh:0,line:false});}
      else{c.shape([[L+2,sy+13],[L+9,sy+12],[L+10,sy+15],[L+1,sy+16]],r2,{sh:0,line:false});c.shape([[R-2,sy+13],[R-9,sy+12],[R-10,sy+15],[R-1,sy+16]],r2,{sh:0,line:false});}break;}
    case'hoodie':{neck();c.shape([[X0-nw-9,cy+8],[X0-nw-9,cy-6],[X0,cy-10],[X0+nw+11,cy-6],[X0+nw+11,cy+8]],r,{sh:2,k:-1});neck();main();arms();c.shape([[X0-nw-6,cy-3,1],[X0-nw-9,cy+5],[X0-4,cy+14],[X0+1,cy+10,1],[X0-5,cy+6]],r,{sh:2});c.shape([[X0+nw+8,cy-3,1],[X0+nw+11,cy+5],[X0+6,cy+14],[X0+1,cy+10,1],[X0+7,cy+6]],r,{sh:2});
      for(const x of[X0-5,X0+7]){c.line([[x,cy+12],[x,cy+21]],r2[3],{w:1});c.dot(x,cy+22,1,1.4,r2[4]);}break;}
    case'sweater':{neck();const m=main();for(let y=cy+15;y<cy+18;y++)for(let x=L-2;x<R+3;x++)if(((x+y*3)>>1)%3===0&&m[Math.min(75,y)*76+x])p.set(x,y,r2[3]);c.line([[L,cy+13],[X0,cy+14],[R,cy+13]],r2[2],{in:m});c.line([[L,cy+19],[X0,cy+20],[R,cy+19]],r2[2],{in:m});arms();c.shape([[X0-nw-2,cy-6],[X0-nw-4,cy+3],[X0+1,cy+7],[X0+nw+6,cy+3],[X0+nw+4,cy-6],[X0+1,cy-1]],r,{sh:2});break;}
    case'dress':{neck();const m=main();sleeves();if(S.dots)for(const[x,y]of[[L+14,73],[X0-12,66],[X0-4,73],[X0+7,69],[X0+15,74],[R-14,67]])c.dot(x,y,1.6,1.6,r2[4],{in:m});V(nw+2,12,s,{sh:2});collar(r2,nw+3);break;}
    case'apron':{neck();main();arms();collar(r);c.shape([[X0-9,cy+9,1],[X0+11,cy+9,1],[X0+15,80,1],[X0-13,80,1]],r2,{sh:3});c.line([[X0-9,cy+9],[X0-nw-2,cy]],r2[2],{w:2});c.line([[X0+11,cy+9],[X0+nw+4,cy]],r2[1],{w:2});break;}
    case'overalls':{const b=S.bottomR;neck();main();arms();collar(r);for(const d of[-1,1])c.paint(c.tube([[X0+1+d*(nw+4),cy+1],[X0+1+d*11,cy+15]],2.2,2.2),b,{sh:1});c.shape([[X0-13,cy+14,1],[X0+15,cy+14,1],[X0+18,81,1],[X0-16,81,1]],b,{sh:3});for(const d of[-1,1])c.dot(X0+1+d*11,cy+16,1.8,1.8,S.buttonC||'#f0c840',{ink:b[0]});c.line([[X0-5,cy+19],[X0+7,cy+19]],b[0]);break;}
    case'poncho':{neck();const m=c.shape([[L-5,80],[L-2,sy+8],[X0-nw-6,cy+3],[X0-nw,cy],[X0+nw+2,cy],[X0+nw+8,cy+3],[R+2,sy+8],[R+5,80]],r,{sh:5});const band=(o,q)=>c.shape([[L-6,sy+o+7],[X0-12,cy+o+2],[X0+1,cy+o+7],[X0+14,cy+o+2],[R+6,sy+o+7],[R+6,sy+o+10],[X0+14,cy+o+5],[X0+1,cy+o+10],[X0-12,cy+o+5],[L-6,sy+o+10]],q,{in:m,line:false,sh:3});band(5,r2);band(11,r2);crew(r);break;}
    case'robe':{neck();main();arms();const g=S.gear&&S.gear.jacket==='royal';for(const d of[-1,1])c.shape([[X0+1+d*(nw+2),cy-3,1],[X0+1+d*(nw+(g?11:8)),cy+4],[X0+1+d*3,cy+22,1],[X0+1-d*2,cy+22,1],[X0+1+d*3,cy+10]],r2,{sh:2});if(g)for(const[x,y]of[[X0-14,cy+3],[X0-9,cy+8],[X0-5,cy+14],[X0+16,cy+3],[X0+11,cy+8],[X0+7,cy+14]])c.line([[x,y],[x,y+2]],'#2a2430');break;}
    case'tank':{neck();main(s);const m=c.shape([[X0-hw+13,sy+1,1],[X0-hw+17,cy+4,1],[X0-8,cy+12],[X0+1,cy+14],[X0+10,cy+12],[X0+hw-15,cy+4,1],[X0+hw-11,sy+1,1],[X0+hw-13,80,1],[X0-hw+15,80,1]],r,{sh:4});c.line([[L+11,sy+12],[L+13,79]],s[1]);c.line([[R-11,sy+12],[R-13,79]],s[1]);if(S.bellyC)c.dot(X0,74,3,3,S.bellyC,{in:m});break;}
    case'bare':{neck();main(s,{sh:6});c.line([[X0-20,cy+20],[X0-8,cy+23],[X0,cy+19]],s[1],{w:2});c.line([[X0+2,cy+19],[X0+10,cy+23],[X0+23,cy+20]],s[1],{w:2});c.line([[X0+1,cy+8],[X0+1,79]],s[1]);c.line([[X0-13,cy+5],[X0-3,cy+8]],s[1]);c.line([[X0+15,cy+5],[X0+5,cy+8]],s[1]);c.line([[L+13,sy+10],[L+15,79]],s[1]);c.line([[R-13,sy+10],[R-15,79]],s[1]);break;}
    case'raincoat':{neck();c.shape([[X0-nw-10,cy+8],[X0-nw-10,cy-7],[X0,cy-12],[X0+nw+12,cy-7],[X0+nw+12,cy+8]],r,{sh:2,k:-1});neck();main();arms();c.line([[X0+1,cy+8],[X0+1,79]],r[0]);collar(r,11);for(const y of[cy+12,cy+20]){c.line([[X0-3,y],[X0+5,y]],r2[1],{w:2});c.dot(X0-4,y+.5,1,1,r2[3]);c.dot(X0+6,y+.5,1,1,r2[3]);}break;}
    default:neck();main();arms();crew(r);
  }
  return zones;
}
const mixRamp=r=>r.map((k,i)=>r[Math.min(4,i+1)]);

/** Bags, scarves, medals… phase 'back' is behind the person, 'front' over the chest */
function bustExtras(c,S,z,phase){
  const p=c.p,{x:X0,cy,sy,L,R,nw}=z;
  for(const e of S.extra){const[k,c1,c2]=Array.isArray(e)?e:[e],r=c1&&c1[0]==='#'?ramp(c1):null;
    if(phase==='back'){
      if(k==='net'||(k==='rod')){c.line([[66,78],[64,30]],'#a87848',{});c.line([[67,78],[65,30]],'#7a5030');if(k==='net'){const m=c.blobs([[63,17,11,13]]);for(let y=0;y<76;y++)for(let x=0;x<76;x++)if(m[y*76+x])p.set(x,y,(x+y)%4===0||(x-y+80)%4===0?'#ffffff':'#cfe6f0');p.ring(63,17,11,13,'#3a80b8',2);}else c.line([[64,30],[68,2]],'#7a5030');}
      if(k==='rake'){c.line([[66,78],[64,18]],'#a87848');c.line([[67,78],[65,18]],'#7a5030');c.shape([[52,17,1],[75,15,1],[75,19,1],[52,21,1]],ramp('#98a0b0'),{sh:1});for(const x of[53,58,63,68,73])c.line([[x,17],[x,8]],'#b8c0d0',{});}
      if(k==='oar'){c.paint(c.tube([[68,80],[66,26]],1.6),ramp('#b88850'),{sh:1});c.shape([[60,28],[59,10],[65,3],[71,10],[71,28]],ramp('#d8b070'),{sh:2});}
      if(k==='staff'){c.paint(c.tube([[68,80],[67,20]],1.6),ramp(c1),{sh:1});c.shape([[67,4,1],[73,12],[67,21,1],[61,12]],ramp(c2),{sh:2});}
      if(k==='guitar'){c.paint(c.tube([[54,60],[70,18]],2.4,2),ramp('#6a4028'),{sh:1});c.shape([[66,20,1],[69,6],[76,8],[75,21,1]],ramp('#4a2c20'),{sh:1});for(const y of[9,13,17]){p.set(66,y+2,'#f0e0b0');}}
      if(k==='pack'){c.shape([[8,80],[7,40],[14,30],[62,30],[69,40],[69,80]],r,{sh:4});c.shape([[2,36],[4,27],[72,27],[75,36],[72,41],[4,41]],ramp(c2),{sh:3});c.dot(6,34,4,6,ramp(c2)[3],{ink:ramp(c2)[0]});c.dot(6,34,1.6,2.6,ramp(c2)[1]);}
      if(k==='backpack'){c.shape([[14,80],[11,58],[17,50],[60,50],[65,58],[63,80]],r||ramp('#e0a83c'),{sh:3});}
      if(k==='cape'){c.shape([[L-6,80],[L-3,sy+6],[X0-nw-6,cy-6],[X0,cy-10],[X0+nw+8,cy-6],[R+5,sy+6],[R+8,80]],r,{sh:4,k:-1});}
      continue;}
    if(k==='backpack'){const d=ramp(c2||'#7a4a28');for(const q of[-1,1])c.paint(c.tube([[X0+1+q*(nw+10),cy+4],[X0+1+q*(nw+12),80]],2.6),d,{sh:2});}
    if(k==='pack'){for(const q of[-1,1])c.paint(c.tube([[X0+1+q*(nw+11),cy+4],[X0+1+q*(nw+13),80]],3),r,{sh:2});}
    if(k==='cape'){for(const q of[-1,1])c.shape([[X0+1+q*(nw+3),cy-5,1],[X0+1+q*(R-X0-6),sy-1],[X0+1+q*(R-X0+4),sy+10],[X0+1+q*(R-X0+4),80],[X0+1+q*(R-X0-5),80,1],[X0+1+q*(R-X0-12),sy+9],[X0+1+q*(nw+4),cy+6]],r,{sh:3});const t=ramp(c2);c.paint(c.tube([[X0-nw-5,cy+3],[X0+1,cy+10],[X0+nw+7,cy+3]],2),t,{sh:1});c.dot(X0+1,cy+10,3.4,3.4,t[3],{ink:t[0]});}
    if(k==='scarf'){c.shape([[X0-nw-6,cy-5],[X0-nw-8,cy+4],[X0,cy+9],[X0+nw+10,cy+4],[X0+nw+8,cy-5],[X0+1,cy]],r,{sh:2});c.shape([[X0+5,cy+5,1],[X0+13,cy+4],[X0+16,cy+22,1],[X0+8,cy+24,1]],r,{sh:2});c.line([[X0-nw-4,cy+1],[X0,cy+5],[X0+nw+6,cy]],r[1]);for(const x of[9,12,15])p.set(X0+x,cy+21,r[4]);}
    if(k==='kerchief'){c.shape([[X0-nw-4,cy-3,1],[X0-nw-6,cy+4],[X0+1,cy+17,1],[X0+nw+8,cy+4],[X0+nw+6,cy-3,1],[X0+1,cy+3]],r,{sh:2});c.dot(X0+1,cy+7,2.4,2,'#f8d048',{ink:r[0]});}
    if(k==='bowtie'){c.shape([[X0+1,cy+6],[X0-7,cy+1,1],[X0-7,cy+11,1]],r,{sh:1});c.shape([[X0+1,cy+6],[X0+9,cy+1,1],[X0+9,cy+11,1]],r,{sh:1});c.dot(X0+1,cy+6,1.8,2.2,r[3],{ink:r[0]});}
    if(k==='pearls')for(let i=0;i<=8;i++){const a=i/8*Math.PI;c.dot(X0+1-Math.cos(a)*(nw+3),cy+1+Math.sin(a)*8,1.4,1.4,'#fffaf0',{ink:'#a89888'});}
    if(k==='gasmask'){c.shape([[X0-9,cy+9],[X0-6,cy+2],[X0+8,cy+2],[X0+11,cy+9],[X0+7,cy+16],[X0-5,cy+16]],ramp('#5a6070'),{sh:2});for(const x of[X0-8,X0+10])c.paint(c.blobs([[x,cy+13,4.4]]),ramp('#a0a8b8'),{sh:2});c.line([[X0-9,cy+6],[X0-nw-6,cy-2]],'#2a2834',{w:2});c.line([[X0+11,cy+6],[X0+nw+8,cy-2]],'#2a2834',{w:2});}
    if(k==='slash'){c.shape([[L+13,sy+9,1],[L+25,sy+9,1],[L+25,sy+19,1],[L+13,sy+19,1]],ramp('#2f2a38'),{sh:0});p.ell(L+19,sy+14,2.6,3.4,'#8a92a8');p.ring(L+19,sy+14,4.6,4.6,'#f04030');c.line([[L+16,sy+17],[L+22,sy+11]],'#f04030');}
    if(k==='stetho'){c.line([[X0-nw-3,cy],[X0-nw-2,cy+10],[X0-4,cy+16],[X0-2,cy+20]],'#3a4454',{w:2});c.line([[X0+nw+5,cy],[X0+nw+6,cy+12]],'#3a4454',{w:2});c.dot(X0+nw+6,cy+15,3,3,'#d8e0e8',{ink:'#3a4454'});}
    if(k==='cup'){c.shape([[54,62,1],[68,62,1],[66,78,1],[56,78,1]],ramp('#f8f4ec'),{sh:3});c.dot(61,62,6,1.8,'#6a3c20',{ink:'#a89888'});c.paint(c.tube([[68,66],[72,68],[71,73],[67,74]],1.2),ramp('#f8f4ec'),{sh:0});for(const x of[58,63])c.line([[x,58],[x+2,55],[x,52],[x+1,49]],'#ffffffb0');}
    if(k==='clipboard'){c.shape([[2,58,1],[20,55,1],[23,80,1],[5,80,1]],ramp('#a87040'),{sh:2});c.shape([[5,62,1],[18,60,1],[20,80,1],[7,80,1]],ramp('#fbf8f0'),{sh:0});for(const y of[65,69,73])c.line([[8,y],[17,y-1]],'#98a8c0');c.shape([[8,56,1],[15,55,1],[15,60,1],[8,61,1]],ramp('#a8b0c0'),{sh:1});}
    if(k==='ledger'){c.shape([[3,62,1],[24,58,1],[27,80,1],[5,80,1]],ramp('#8a3a40'),{sh:2});c.shape([[7,64,1],[22,61,1],[24,80,1],[9,80,1]],ramp('#fbf0d8'),{sh:0});c.line([[10,68],[21,66]],'#5080b8');c.line([[10,72],[15,69],[18,74],[22,70]],'#e05048');}
    if(k==='jar'){ // with somebody small and grey inside
      c.shape([[52,56,1],[69,56,1],[71,61],[71,80,1],[50,80,1],[50,61]],['#6a98a8','#98ccd4','#d0f0f4','#ffffff','#ffffff'],{sh:2});c.shape([[51,50,1],[70,50,1],[70,56,1],[51,56,1]],ramp('#d84838'),{sh:1});p.ball(61,69,6,4,ramp('#8088a0'));for(const q of[57,60,63])p.line(q,66,q-1,72,'#4a5470');p.set(66,69,'#1c1424');p.rect(53,74,16,2,'#7ab060');c.line([[53,60],[53,71]],'#ffffff',{w:2});}
    if(k==='magnifier'){c.paint(c.tube([[58,68],[50,80]],2.4),ramp('#7a4a28'),{sh:1});c.dot(63,60,9,9,'#c8ecf8',{ink:'#6a4818'});p.ring(63,60,9.6,9.6,'#e8b038',2);c.line([[58,57],[61,54],[64,53]],'#ffffff',{w:2});}
    if(k==='wrench'){c.paint(c.tube([[66,80],[64,62]],2.2),ramp('#a8b0c0'),{sh:1});c.shape([[58,50,1],[61,55],[66,55],[69,49,1],[71,57],[67,64],[61,64],[57,58]],ramp('#b8c0d0'),{sh:2});}
    if(k==='torch'){c.paint(c.tube([[62,80],[60,66]],3),ramp('#3a3c4c'),{sh:1});c.shape([[53,58,1],[66,56,1],[65,65,1],[56,67,1]],ramp('#4a4c60'),{sh:1});c.shape([[53,57,1],[66,55,1],[72,40,1],[44,43,1]],['#fff8c0','#fff8c0','#fff8c0a0','#fff8c0','#fff'],{flat:true,line:false});}
    if(k==='bag'){c.paint(c.tube([[X0+14,cy+2],[X0-6,cy+14],[X0-20,80]],2.2),r,{sh:1});}
    if(k==='headset'){c.paint(c.blobs([[17,38,4,6]]),ramp('#4a4e64'),{sh:2});c.line([[18,43],[24,51],[32,51]],'#4a4e64',{w:2});c.dot(33,51,2,1.4,'#2a2a3a');c.line([[17,32],[20,18],[30,7]],'#4a4e64',{w:2});}
    if(k==='earring'){const y=47+(BUST[S.build]||BUST.normal)[3];p.ring(18,y,2,2,c1||'#f8d048');p.set(17,y-1,'#fffbe0');}
    if(k==='guitar'){c.paint(c.tube([[X0-nw-9,cy+4],[X0+4,cy+15],[X0+20,80]],2.2),ramp('#3a2a3a'),{sh:1});}
    if(k==='cane'){c.paint(c.tube([[62,80],[62,64],[59,60],[54,61],[53,65]],1.8),ramp('#8a5530'),{sh:1});c.paint(c.blobs([[60,68,5,3.6]]),S.skinP,{sh:1});}
  }
  if(S.sash&&phase==='front'){c.shape([[L+8,sy+2,1],[L+16,sy-1,1],[X0+16,80,1],[X0+5,80,1]],S.sash,{sh:2});for(const[t,q]of[[.35,'#f8d048'],[.6,'#e85048'],[.85,'#5890e0']])c.dot(lerp(L+12,X0+12,t),lerp(sy+2,80,t),2.4,2.4,q,{ink:S.sash[0]});}
}

function portraitCanvas(id,o){
  const p=new Px(76,76),cu=CUSTOM[id];
  if(cu&&cu.portrait){backdrop(p,cu);p.at(0,0);cu.portrait(p,o.mood,o);p.at(0,0).unclip();}
  else{
    const S=Object.assign({id},specOf(id,o.gear,o.who)),[,,,hy]=BUST[S.build]||BUST.normal,c0=new Cel(p),c=new Cel(p,1,0,hy),H=HAIR[S.hairStyle]||HAIR.short,hat=S.hat,cut=hat?HAT_CUT[hat]:undefined,[hw,sy,nw]=BUST[S.build]||BUST.normal;
    backdrop(p,S);const z0={x:38,cy:54+hy,sy,L:38-hw,R:38+hw,nw};
    bustExtras(c0,S,z0,'back');
    if(hat==='veil'&&!S.veilDown)veilCloth(c,false);
    if(H.back&&!S.mask&&cut!==99)H.back(c,S.hairR,S);
    if(S.mask&&!H.tail){for(const x of[12,15])c.shape([[20,38],[x-2,44],[x-8,56,1],[x+1,54],[x+6,62,1],[24,46]],S.mask2R,{sh:1});}
    const z=bustClothes(c0,S);bustExtras(c0,S,z,'front');
    const m=bigHead(c,S,o.mood,o);
    if(H.tail&&(S.mask||cut===99))H.tail(c,S.hairR,S);
    if(S.mask){wrestlerMask(c,S);maskFace(c,S,o.mood,o);if(S.horn)beetleHorn(c,S);}
    else{
      if(cut!==99){if(cut>0)c.minY=cut;(H.front||HAIR.short.front)(c,S.hairR,S);c.minY=-1e9;if(H.tail)H.tail(c,S.hairR,S);}
      bigGlasses(c,S,o.mood);
      if(hat&&HATS[hat]){if(hat==='veil'&&S.veilDown)veilCloth(c,true);HATS[hat](c,S.hatR,S.hat2R,S.hat3R);if(S.antennae)antennaePair(c);}
      if(S.hat2)HATS[S.hat2](c,ramp(S.hat2C||'#f8d048'),ramp('#3a3448'),ramp('#a8e8f8'));
    }
    moodMarks(c,S,o.mood);
  }
  // the dialogue frame has nipped corners; so do we
  for(const[x,y]of[[0,0],[1,0],[2,0],[0,1],[1,1],[0,2]])for(const X of[x,75-x])for(const Y of[y,75-y])p.set(X,Y,null);
  return p.canvas();
}
/** Eyes and mouth again, on top of a wrestling mask */
function maskFace(c,S,mood,o){const p=c.p,h=S.skinP;for(const[x,rx]of[[31,6],[47,5]]){c.shape([[x-rx,36],[x,32],[x+rx,35],[x+rx-1,39],[x,41],[x-rx+1,40]],ramp('#fbf8f4'),{sh:0,hi:0,ink:'#1c1220'});}
  const e=Object.assign({},S,{eyes:mood?'normal':'sharp',bags:false,lash:false});bigEye(p,31,37,true,e,mood,o);bigEye(p,47,37,false,e,mood,o);c.shape([[33,50],[37,47],[44,47],[48,50],[44,53],[37,53]],h,{sh:0,hi:0});bigMouth(p,40,50,Object.assign({},S,{grin:true}),mood,o);}
/** Little springy ant feelers for the Formica hard hat */
/** Little ant feelers; bent outwards on portraits so the frame does not crop them */
function antennaePair(c){const big=c.s>.7,y=big?7:-6;for(const[a,b]of big?[[25,9],[52,68]]:[[28,16],[48,62]]){c.line([[a,8],[lerp(a,b,.5),y-(big?5:-2)],[b,y]],'#7a3018',{w:2});c.dot(b,y,2.4,2.4,'#f8a048',{ink:'#4a1c10'});}}

// ═════════════ 3. BATTLERS ═════════════
// Full figures facing left in three-quarter view, feet near the bottom edge.
// The head is the portrait's own shapes, mirrored and shrunk; the body is built from a pose.
/** chin y, shoulder y, hip y; half widths of shoulders, waist, hips; leg and arm radius; head scale; arm length factor */
const BODY={
  slim:{chin:31,sh:34,hip:53,sw:9,ww:7,hw:8,leg:3.4,arm:2.5,hs:.47,al:1},
  normal:{chin:30,sh:33,hip:53,sw:11,ww:9,hw:9,leg:3.8,arm:2.9,hs:.47,al:1},
  tall:{chin:26,sh:29,hip:50,sw:11,ww:8.5,hw:9,leg:3.8,arm:2.8,hs:.45,al:1.08},
  wide:{chin:31,sh:34,hip:54,sw:14,ww:13,hw:13,leg:4.8,arm:3.6,hs:.48,al:1.02},
  round:{chin:33,sh:36,hip:58,sw:13,ww:17,hw:15,leg:4.8,arm:3.6,hs:.48,al:.92},
  huge:{chin:34,sh:37,hip:58,sw:17,ww:12.5,hw:12,leg:5.8,arm:4.7,hs:.46,al:1},
  kid:{chin:45,sh:47,hip:61,sw:8,ww:7.5,hw:7.5,leg:3,arm:2.3,hs:.5,al:.72},
  old:{chin:34,sh:36,hip:55,sw:10,ww:9.5,hw:9.5,leg:3.6,arm:2.7,hs:.47,al:.94},
  tiny:{chin:44,sh:46,hip:60,sw:9,ww:9,hw:9,leg:3.2,arm:2.4,hs:.5,al:.75},
};
/** Arms as elbow and hand offsets from the shoulder. n = near arm (screen right), f = far arm (screen left). cross: far arm also in front. */
const POSES={
  stand:{n:[[4,10],[2,20]],f:[[-4,10],[-5,19]]},
  hip:{n:[[9,9],[1,17]],f:[[-6,9],[-6,19]]},
  player:{n:[[8,9],[2,17]],f:[[-10,5],[-15,-4]]},
  preview:{n:[[4,10],[2,20]],f:[[-4,10],[-5,19]]},
  kid:{n:[[6,9],[4,18]],f:[[-9,3],[-12,-8]]},
  point:{n:[[9,9],[1,16]],f:[[-10,3],[-20,1]],finger:true},
  arms:{n:[[4,10],[-15,10]],f:[[-3,10],[13,7]],cross:true},
  clasp:{n:[[3,10],[-11,16]],f:[[-3,10],[6,17]],cross:true},
  soft:{n:[[3,10],[-11,8]],f:[[-3,10],[5,9]],cross:true},
  joy:{n:[[9,-3],[12,-15]],f:[[-10,-2],[-14,-14]]},
  flex:{n:[[9,3],[7,-9]],f:[[-10,3],[-8,-9]]},
  shrug:{n:[[6,9],[14,3]],f:[[-6,9],[-14,3]]},
  salute:{n:[[12,1],[3,-9]],f:[[-4,10],[-5,19]]},
  pockets:{n:[[6,10],[1,17]],f:[[-6,10],[-2,17]],nohand:true},
  slouch:{n:[[3,11],[1,22]],f:[[-6,10],[-12,18]]},
  staff:{n:[[8,9],[2,17]],f:[[-8,7],[-13,2]]},
  guitar:{n:[[5,10],[-8,14]],f:[[-7,8],[-13,6]],cross:true},
  clip:{n:[[5,10],[-6,13]],f:[[-4,10],[-3,13]],cross:true},
  ledger:{n:[[5,10],[-7,11]],f:[[-4,10],[-2,12]],cross:true},
  cane:{n:[[4,10],[2,18]],f:[[-6,8],[-11,14]]},
  royal:{n:[[9,9],[1,16]],f:[[-10,3],[-15,-8]]},
  winks:{n:[[4,9],[-9,11]],f:[[-3,10],[-3,20]]},
};
/** The head at battler size */
function smallHead(c,S){
  const p=c.p,s=S.skinR,shape=faceShape(S),alien=shape==='alien',X=x=>Math.round(c.X(x)),Y=y=>Math.round(c.Y(y));
  if(!(alien&&S.hairStyle==='bald')&&!(HAIR[S.hairStyle]||{}).tail)c.shape([[23,33],[15,31],[14,38],[18,46],[25,44]],S.skinP,{sh:1});
  const m=c.shape(FACES[shape],S.skinP,{sh:2,hi:1});
  const e=S.mask?'mask':S.eyes||'',ink=mixHex('#1c1220',s[0],.15),iris=ramp(S.eyeC||'#5a3a28')[2];
  if(S.mask){wrestlerMask(c,S);}
  bigBeard(c,S,m,{},'');
  for(const[ex,near]of[[31,1],[47,0]]){const x=X(ex),y=Y(S.build==='kid'?39:alien?34:37);
    if(alien){const w=near?4:3;if(e==='alienhappy'){p.line(x-2,y+1,x,y-1,ink);p.line(x,y-1,x+2,y+1,ink);continue;}p.ell(x,y,w/2+.6,3.4,ink);if(S.eyes==='aliensleepy')p.rect(x-3,y-4,6,3,s[2]);if(S.brow==='angry'){p.line(x-3,y-(near?3:1),x+3,y-(near?1:3)-(near?0:0),s[0]);}p.set(x-1,y-2,'#ffffff');p.set(x-1,y-1,'#c8d8f0');p.set(x+1,y+2,'#5a6ab0');continue;}
    if(S.now){const q=near?1:0;if(S.now==='glad'){p.rect(x-1,y,2+q,1,ink);p.set(x-2,y+1,ink);p.set(x+1+q,y+1,ink);}else p.rect(x-2+(near?0:1),y+1,3+q,1,ink);const k=HAIR_INK(S);if(S.brow!=='thin')for(let i=0;i<3+q;i++)p.set(x-2+i,y-(S.now==='glad'?5:4)+(i===0||i===3?1:0),k);if(S.now==='glad')p.rect(x-1,y+4,2+q,1,mixHex(s[3],'#f05860',.4));continue;}
    const w=near?3:2;if(e==='mask'){p.rect(x-2,y-1,near?5:4,3,'#fbf8f4');}
    const lid=e==='sleepy'||e==='tired'||e==='dry'?1:0;
    for(let i=0;i<w;i++)p.set(x-1+i,y-1+lid,ink);p.set(x-1,y+lid,'#ffffff');p.set(x,y+lid,ink);if(near)p.set(x+1,y+lid,ink);p.set(x-1,y+1+lid*0,lid?s[1]:'#f0e8f0');p.set(x,y+1,lid?s[1]:iris);if(near&&!lid)p.set(x+1,y+1,iris);
    if(S.lash)p.set(near?x+2:x-2,y-1+lid,ink);if(S.bags){p.set(x,y+2,mixHex(s[1],'#6a4a88',.5));p.set(x-1,y+2,mixHex(s[1],'#6a4a88',.5));}
    if(!S.mask&&S.brow!=='thin'/* at this size a thin one is a crumb on the forehead */){const by=y-4,b=S.brow==='angry'||e==='sharp'?1:0,k=HAIR_INK(S);for(let i=0;i<(near?4:3);i++)p.set(x-2+i,by+(b?(near?(i<2?1:0):(i<1?0:1)):(i===0||i===3?1:0)),k);}
    if(S.blush||S.build==='kid')p.set(x+(near?1:-1),y+3,mixHex(s[3],'#f05860',.35));if(S.freckles){p.set(x,y+3,s[1]);p.set(x+1,y+3,s[1]);}}
  if(!alien&&!S.mask)p.set(X(43),Y(43),s[1]);
  const mx=X(41),my=Y(alien?50:49),ln=S.lips||mixHex(s[0],'#5a1c28',.3);
  if(S.now==='glad'){p.rect(mx-3,my-1,7,1,ln);p.rect(mx-2,my,5,1,'#fffaf4');p.rect(mx-2,my+1,5,1,'#8a2c38');p.rect(mx-1,my+2,3,1,'#d86a60');}
  else if(S.beard!=='bigstache'&&S.beard!=='stache'||S.grin){if(S.grin||S.mask){p.rect(mx-2,my,5,1,'#fffaf4');p.rect(mx-1,my+1,3,1,'#8a2c38');p.set(mx-3,my,ln);p.set(mx+3,my,ln);}else{p.rect(mx-1,my,3,1,ln);if(S.eyes==='sharp')p.set(mx+2,my-1,ln);}}
  return m;
}
/** Hair, hat and glasses around smallHead. back=true paints only what is behind the body. */
function headGear(c,S,back){const H=HAIR[S.hairStyle]||HAIR.short,hat=S.hat,cut=hat?HAT_CUT[hat]:undefined;
  if(back){if(hat==='veil'&&!S.veilDown)veilCloth(c,false);if(H.back&&!S.mask&&cut!==99)H.back(c,S.hairR,S);if(S.mask&&!H.tail)c.shape([[20,38],[8,46],[2,60,1],[14,54],[24,46]],S.mask2R,{sh:1});return;}
  if(S.mask){if(H.tail)H.tail(c,S.hairR,S);if(S.horn)beetleHorn(c,S);return;}
  if(cut!==99){if(cut>0)c.minY=cut;(H.front||HAIR.short.front)(c,S.hairR,S);c.minY=-1e9;}if(H.tail)H.tail(c,S.hairR,S);
  bigGlasses(c,S);
  if(hat&&HATS[hat]){if(hat==='veil'&&S.veilDown)veilCloth(c,true);HATS[hat](c,S.hatR,S.hat2R,S.hat3R);if(S.antennae)antennaePair(c);}
  if(S.hat2)HATS[S.hat2](c,ramp(S.hat2C||'#f8d048'),ramp('#3a3448'),ramp('#a8e8f8'));}

/** Whole person. o:{cx,foot,pose} */
function figure(p,S,o={}){
  const c=new Cel(p),B=o.body||BODY[S.build]||BODY.normal,cx=o.cx||32,foot=o.foot||77,dy=foot-77,ps=POSES[o.pose||S.pose]||POSES.stand;
  const sh=B.sh+dy,hip=B.hip+dy,fx=cx-3,ext=S.extra.map(e=>Array.isArray(e)?e:[e]),has=k=>ext.find(e=>e[0]===k);
  const nS=[cx+B.sw-1,sh+2],fS=[cx-B.sw+2,sh+2],at=(o,q)=>[o[0]+q[0]*B.al,o[1]+q[1]*B.al];
  const nA=[nS,at(nS,ps.n[0]),at(nS,ps.n[1])],fA=[fS,at(fS,ps.f[0]),at(fS,ps.f[1])],N=nA[2],F=fA[2];
  const hc=new Cel(p,B.hs,cx-1+37*B.hs+(S.build==='old'?-2:0),B.chin+dy-55*B.hs,true);
  figureProps(c,S,{cx,sh,hip,foot,N,F,B,has},'back');
  headGear(hc,S,true);
  // legs
  const bot=S.bottom,br=S.bottomR,sk=S.skinP,ank=foot-4,lx=[cx+B.hw*.45,cx-B.hw*.45],ax=[cx+B.hw*.45+2,cx-B.hw*.45-3];
  const leg=i=>{const k=i?-1:0,mid=(hip+ank)/2,L=[[lx[i],hip-1],[(lx[i]+ax[i])/2-1+(i?0:1),mid],[ax[i],foot-B.leg-1.4]];
    if(bot==='shorts'||bot==='skirt'||bot==='trunks'){c.paint(c.tube(L,B.leg-.4,B.leg-1),sk,{sh:2,k});if(bot==='shorts')c.shape([[lx[i]-B.leg-1,hip-2],[lx[i]+B.leg+1,hip-2],[lx[i]+B.leg+2,mid+2,1],[lx[i]-B.leg-1,mid+3,1]],br,{sh:2,k});}
    else{const m=c.paint(c.tube(L,B.leg,B.leg-.7),br,{sh:2,k});if(bot==='pjs')for(let x=-3;x<=3;x+=3)c.line([[lx[i]+x,hip],[ax[i]+x,ank]],br[4],{in:m});if(S.cargo)c.shape([[lx[i]-1,mid-3,1],[lx[i]+5,mid-3,1],[lx[i]+5,mid+3,1],[lx[i]-1,mid+3,1]],br,{sh:1});}
    // shoe or boot, toe to the left
    const sr=S.shoesR,x=ax[i],w=B.leg;if(S.boots)c.paint(c.tube([[x,ank-7],[x,ank-3]],w+.2,w+.2),sr,{sh:2,k});
    c.shape([[x+w+.5,foot-6],[x+w+1,foot,1],[x-w-4,foot,1],[x-w-4,foot-3],[x-w+1,foot-5]],sr,{sh:1,k});if(!S.boots&&!S.plainShoes)c.line([[x-w-3,foot],[x+w,foot]],sr[4]);};
  leg(1);leg(0);
  if(!ps.cross)figureArm(c,S,B,fA,ps,-1);
  figureTorso(c,S,{cx,fx,sh,hip,foot,B,ank});
  // neck, head
  c.paint(c.tube([[cx-1,sh+1],[cx-1.5,B.chin+dy-3]],S.build==='huge'?6:S.build==='kid'?2.2:3.2),S.skinR,{sh:1});
  figureProps(c,S,{cx,fx,sh,hip,foot,N,F,B,has},'chest');
  if(ps.cross)figureArm(c,S,B,fA,ps,-1);
  smallHead(hc,S);headGear(hc,S,false);
  figureProps(c,S,{cx,fx,sh,hip,foot,N,F,B,has},'front0');
  if(S.top!=='poncho')figureArm(c,S,B,nA,ps,1);
  figureProps(c,S,{cx,fx,sh,hip,foot,N,F,B,has},'front');
}
function figureArm(c,S,B,A,ps,side){const r=S.sleeveR,s=S.skinP,k=side<0&&!ps.cross?0:0,[a,e,h]=A,cut=S.sleeve==='short'?.45:S.sleeve==='none'?0:1;
  if(S.top==='poncho'&&side<0){c.paint(c.tube([e,h],B.arm-.4,B.arm-.8),s,{sh:1});return;}
  const mid=[lerp(a[0],e[0],.6),lerp(a[1],e[1],.6)];
  if(cut<1)c.paint(c.tube([a,e,h],B.arm-.2,B.arm-.9),s,{sh:2,k});
  if(cut>0)c.paint(c.tube(cut<1?[a,mid]:[a,e,[lerp(e[0],h[0],.82),lerp(e[1],h[1],.82)]],B.arm+(cut<1?.6:0),B.arm-(cut<1?0:.5)),r,{sh:2,k});
  if(!ps.nohand){const g=S.gloveR||s;c.paint(c.blobs([[h[0],h[1],B.arm-.2,B.arm-.1]]),g,{sh:1});if(ps.finger&&side<0)c.paint(c.tube([h,[h[0]-5,h[1]-1]],.9),g,{sh:0});}}
/** Clothes at battler size: the same vocabulary as the overworld and the portraits */
function figureTorso(c,S,q){
  const{cx,fx,sh,hip,foot,B,ank}=q,r=S.topR,r2=S.top2R,ir=S.innerR,br=S.bottomR,s=S.skinP,top=S.top,mid=(sh+hip)/2,sw=B.sw,ww=B.ww,hw=B.hw;
  const T=(g=0,y=hip)=>[[cx-sw+1-g,sh+4],[cx-sw+3,sh],[cx,sh-2],[cx+sw-3,sh],[cx+sw-1+g,sh+4],[cx+ww+g,mid+1],[cx+hw+g,y],[cx,y+1],[cx-hw-g,y],[cx-ww-g,mid+1]];
  const collar=(k,w=5)=>{c.shape([[fx-w+1,sh-3,1],[fx-w,sh+2],[fx-1,sh+4,1],[fx+1,sh,1]],k,{sh:1});c.shape([[fx+w+2,sh-3,1],[fx+w+3,sh+2],[fx+3,sh+4,1],[fx+1,sh,1]],k,{sh:1});};
  const tie=(k,dx=0)=>c.shape([[fx,sh+2,1],[fx+2,sh+2,1],[fx+4+dx,sh+12],[fx+1+dx,sh+15,1],[fx-2+dx,sh+12]],ramp(k),{sh:1});
  const belt=(k,b)=>{c.shape([[cx-hw,hip-4,1],[cx+hw,hip-4,1],[cx+hw,hip-1,1],[cx-hw,hip-1,1]],ramp(k),{sh:0,in:m});c.dot(fx,hip-2.5,1.6,1.4,b||'#f8d860',{ink:'#5a4020'});};
  let m;
  const skirt=(k,y,g)=>{const n=c.shape([[cx-hw+1,hip-3],[cx+hw-1,hip-3],[cx+hw+g,y,1],[cx,y+1],[cx-hw-g,y,1]],k,{sh:3});for(const x of[-.45,0,.45])c.line([[cx+x*hw,hip],[cx+x*(hw+g)*1.1,y]],k[1],{in:n});return n;};
  const tails=(k,y,open)=>{ // coat skirts, hanging open in front
    c.shape([[cx-hw+0,hip-4],[fx-open,hip-4,1],[fx-open-2,y,1],[cx-hw-4,y,1]],k,{sh:2});c.shape([[fx+open+1,hip-4,1],[cx+hw,hip-4],[cx+hw+4,y,1],[fx+open+3,y,1]],k,{sh:3});};
  switch(top){
    case'coat':{m=c.shape(T(),ir,{sh:2});if(S.innerPattern)for(const[x,y]of[[-1,8],[3,12],[1,17]])c.dot(fx+x,sh+y,.6,.6,S.innerPattern);if(S.courier)for(let y=sh+4;y<hip;y+=4)c.dot(fx+1,y,.6,.6,'#f0c040');else if(S.tieC)tie(S.tieC,S.tieWrong?-4:0);collar(S.courier?ramp('#f0c040'):ir,4);
      const op=S.coatOpen===false?0:3,y=ank-4;tails(r,y,op);c.shape([[cx-sw+1,sh+4],[cx-sw+3,sh],[fx-3,sh-2,1],[fx-op-1,mid,1],[fx-op,hip,1],[cx-hw,hip],[cx-ww,mid]],r,{sh:1});c.shape([[fx+5,sh-2,1],[cx+sw-3,sh],[cx+sw-1,sh+4],[cx+ww,mid],[cx+hw,hip],[fx+op+1,hip,1],[fx+op+2,mid,1]],r,{sh:3});
      c.line([[fx-4,sh-1],[fx-5,sh+6],[fx-op-1,mid]],r[1]);c.line([[fx+6,sh-1],[fx+7,sh+6],[fx+op+2,mid]],r[1]);c.line([[cx+4,hip-1],[cx+8,hip-1]],r[0]);if(S.beltC)c.shape([[cx-hw-1,hip-6,1],[cx+hw+1,hip-6,1],[cx+hw+1,hip-3,1],[cx-hw-1,hip-3,1]],ramp(S.beltC),{sh:0});if(S.collarUp)c.shape([[fx-6,sh+3],[fx-8,sh-7,1],[fx-2,sh-3],[fx,sh+4,1]],r,{sh:1});break;}
    case'jacket':case'bomber':{m=c.shape(T(),ir,{sh:2});for(const l of[[[cx-sw+1,sh+4],[cx-sw+3,sh],[fx-3,sh-2,1],[fx-2,hip+1,1],[cx-hw-1,hip+1],[cx-ww,mid]],[[fx+5,sh-2,1],[cx+sw-3,sh],[cx+sw-1,sh+4],[cx+ww+1,mid],[cx+hw+1,hip+1],[fx+4,hip+1,1]]])c.shape(l,r,{sh:3});c.shape([[cx-hw-1,hip-1,1],[fx-2,hip-1,1],[fx-2,hip+2,1],[cx-hw-1,hip+2,1]],r2,{sh:0});c.shape([[fx+4,hip-1,1],[cx+hw+1,hip-1,1],[cx+hw+1,hip+2,1],[fx+4,hip+2,1]],r2,{sh:1});
      if(top==='bomber')for(const l of[[[cx-ww,mid-2,1],[fx-2,mid-2,1],[fx-2,mid+1,1],[cx-ww,mid+1,1]],[[fx+4,mid-2,1],[cx+ww+1,mid-2,1],[cx+ww+1,mid+1,1],[fx+4,mid+1,1]]])c.shape(l,r2,{sh:0,line:false});collar(top==='bomber'?r2:r);break;}
    case'hoodie':{m=c.shape(T(1,hip+1),r,{sh:3});c.shape([[fx-5,hip-7,1],[fx+7,hip-7,1],[fx+10,hip-1,1],[fx-8,hip-1,1]],r,{sh:2});c.line([[cx-hw,hip],[cx+hw,hip]],r2[2],{in:m,w:2});c.shape([[fx-6,sh-4],[fx-7,sh+2],[fx+1,sh+6],[fx+10,sh+2],[fx+9,sh-4],[fx+1,sh+1]],r,{sh:2});c.line([[fx-1,sh+5],[fx-1,sh+10]],r2[3]);c.line([[fx+3,sh+5],[fx+3,sh+10]],r2[3]);break;}
    case'stripes':{m=c.shape(T(),r,{sh:3});for(let y=sh+3;y<hip+3;y+=6)c.shape([[cx-sw-2,y],[cx,y+1],[cx+sw+2,y],[cx+sw+2,y+3],[cx,y+4],[cx-sw-2,y+3]],r2,{in:m,line:false,sh:3});break;}
    case'plaid':{m=c.shape(T(),r,{sh:3});for(let x=cx-sw;x<cx+sw;x+=5)c.line([[x,sh],[x,hip]],r2[2],{in:m});for(let y=sh+4;y<hip;y+=5)c.line([[cx-sw,y],[cx+sw,y]],r2[2],{in:m});collar(r);belt('#5a3a24');break;}
    case'hawaiian':{m=c.shape(T(1,hip+2),r,{sh:3});for(const[x,y]of[[-7,5],[-3,12],[4,7],[7,14],[-6,18],[2,19]]){c.dot(cx+x,sh+y,1.6,1.6,r2[3],{in:m});c.p.set(cx+x,sh+y,'#f06050');}collar(r);break;}
    case'tee':case'sweater':m=c.shape(T(0,hip+1),r,{sh:3});if(S.print)c.dot(fx,sh+9,3.4,3.4,S.print,{ink:ramp(S.print)[0]});if(top==='sweater'){for(let x=cx-sw;x<cx+sw;x+=3)c.line([[x,mid],[x+1,mid]],r2[3],{in:m});c.line([[cx-sw,mid+2],[cx+sw,mid+2]],r2[2],{in:m});c.line([[cx-hw,hip],[cx+hw,hip]],r[1],{in:m,w:2});c.shape([[fx-5,sh-4],[fx-5,sh+1],[fx+1,sh+3],[fx+7,sh+1],[fx+7,sh-4]],r,{sh:1});}break;
    case'shirt':m=c.shape(T(),r,{sh:3});if(S.tieC)tie(S.tieC);else c.line([[fx+1,sh+2],[fx+1,hip]],r[1]);collar(mixRamp(r));belt('#4a3424');break;
    case'uniform':m=c.shape(T(),r,{sh:3});c.line([[fx+1,sh+3],[fx+1,hip-4]],r[0]);for(let y=sh+5;y<hip-4;y+=4)c.dot(fx+3,y,.6,.6,r2[4]);collar(r2,4);belt(S.beltC||'#2a2430',r2[4]);for(const x of[cx-sw+3,cx+sw-3])c.shape([[x-3,sh+1,1],[x+3,sh+1,1],[x+3,sh+3,1],[x-3,sh+3,1]],r2,{sh:0});c.dot(cx+4,sh+7,1.6,1.8,r2[3],{ink:r2[0]});break;
    case'vest':m=c.shape(T(),ir,{sh:2});c.shape([[cx-sw+2,sh+1],[fx-2,sh-1,1],[fx-3,hip+1,1],[cx-hw-1,hip+1],[cx-ww,mid]],r,{sh:2});c.shape([[fx+4,sh-1,1],[cx+sw-3,sh+1],[cx+ww+1,mid],[cx+hw+1,hip+1],[fx+5,hip+1,1]],r,{sh:3});collar(ir);for(const x of[cx-hw+3,cx+hw-6])c.shape([[x-2,hip-7,1],[x+3,hip-7,1],[x+3,hip-3,1],[x-2,hip-3,1]],r,{sh:1});break;
    case'suit':m=c.shape(T(0,hip+3),r,{sh:3});c.shape([[fx-4,sh-3,1],[fx+6,sh-3,1],[fx+1,sh+13,1]],ramp('#f6f2f0'),{sh:1});if(S.tieC)tie(S.tieC);collar(ramp('#f6f2f0'),3);c.shape([[fx-4,sh-2,1],[fx-8,sh+4,1],[fx+1,sh+15,1],[fx-3,sh+5]],r,{sh:1});c.shape([[fx+6,sh-2,1],[fx+10,sh+4,1],[fx+1,sh+15,1],[fx+5,sh+5]],r,{sh:1});c.line([[fx+1,sh+15],[fx,hip+3]],r[0]);c.dot(fx+3,sh+17,.7,.7,r[4]);c.line([[cx+4,sh+8],[cx+7,sh+7]],S.lips||'#fbf4f4',{w:2});break;
    case'dress':m=c.shape(T(),r,{sh:3});skirt(S.skirtR||r,Math.min(ank-8,hip+13),4);if(S.dots)for(const[x,y]of[[-6,5],[4,8],[-3,14],[-8,24],[2,27],[8,23],[-1,31]])c.dot(cx+x,sh+y,1,1,r2[4]);c.shape([[cx-ww,hip-5,1],[cx+ww,hip-5,1],[cx+ww,hip-2,1],[cx-ww,hip-2,1]],r2,{sh:1});collar(r2,4);break;
    case'apron':m=c.shape(T(),r,{sh:3});c.shape([[fx-5,sh+5,1],[fx+7,sh+5,1],[fx+9,hip-4],[fx+11,ank-10,1],[fx-9,ank-10,1],[fx-7,hip-4]],r2,{sh:3});c.line([[fx-7,hip-5],[fx+9,hip-5]],r2[1]);c.line([[fx-5,sh+5],[fx-3,sh-1]],r2[2]);c.line([[fx+7,sh+5],[fx+6,sh-1]],r2[2]);c.shape([[fx-3,hip,1],[fx+6,hip,1],[fx+6,hip+5,1],[fx-3,hip+5,1]],r2,{sh:1});collar(r,4);break;
    case'overalls':m=c.shape(T(),r,{sh:3});c.shape([[cx-ww-1,mid+4],[fx-6,mid+2,1],[fx-5,sh+7,1],[fx+7,sh+7,1],[fx+8,mid+2,1],[cx+ww+1,mid+4],[cx+hw,hip+2],[cx-hw,hip+2]],br,{sh:3});for(const[x,d]of[[fx-4,-1],[fx+6,1]]){c.paint(c.tube([[x+d,sh-1],[x,sh+8]],1.4),br,{sh:0});c.dot(x,sh+8,1.1,1.1,S.buttonC||'#f0c840',{ink:br[0]});}c.shape([[fx-3,sh+11,1],[fx+5,sh+11,1],[fx+5,sh+16,1],[fx-3,sh+16,1]],br,{sh:1});collar(r,4);break;
    case'poncho':{m=c.shape([[cx,sh-2],[cx+sw-2,sh+1],[cx+sw+5,mid+4],[cx+sw+7,hip+4,1],[cx+3,hip+9],[fx-2,hip+10],[cx-sw-7,hip+4,1],[cx-sw-4,mid+4],[cx-sw+2,sh+1]],r,{sh:4});for(const y of[mid-1,hip])c.shape([[cx-sw-9,y],[fx,y+6],[cx+sw+9,y],[cx+sw+9,y+3],[fx,y+9],[cx-sw-9,y+3]],r2,{in:m,line:false,sh:3});for(let x=-9;x<11;x+=3)c.line([[fx+x,hip+9-Math.abs(x)*.35],[fx+x,hip+12-Math.abs(x)*.35]],r[1]);c.shape([[fx-5,sh-3],[fx-5,sh+1],[fx+1,sh+4],[fx+7,sh+1],[fx+7,sh-3]],r2,{sh:1});break;}
    case'robe':{m=c.shape(T(),r,{sh:3});const y=foot-3,n=c.shape([[cx-hw,hip-4],[cx+hw,hip-4],[cx+hw+5,y,1],[cx,y+2],[cx-hw-5,y,1]],r,{sh:4});c.shape([[fx-4,sh-3,1],[fx+6,sh-3,1],[fx+4,sh+10],[fx+3,y+1,1],[fx-3,y+1,1],[fx-1,sh+10]],r2,{sh:2});c.shape([[cx-hw-5,y-3,1],[cx,y-1],[cx+hw+5,y-3,1],[cx+hw+5,y,1],[cx,y+2],[cx-hw-5,y,1]],r2,{in:n,line:false,sh:1});if(S.gear&&S.gear.jacket==='royal'){for(const[x,k]of[[0,8],[1,16],[0,24],[1,32],[-9,36],[8,36]])c.line([[fx+x,sh+k],[fx+x,sh+k+1]],'#2a2430');c.shape([[fx-5,sh-3],[cx-sw,sh+2],[cx-sw+1,sh+6],[fx,sh+5],[cx+sw-1,sh+6],[cx+sw,sh+2],[fx+7,sh-3]],r2,{sh:1});}c.shape([[cx-ww-1,hip-6,1],[cx+ww+1,hip-6,1],[cx+ww+1,hip-2,1],[cx-ww-1,hip-2,1]],ramp(S.beltC||r2[1]),{sh:1});break;}
    case'raincoat':{m=c.shape(T(),r,{sh:3});c.shape([[cx-hw,hip-2],[cx+hw,hip-2],[cx+hw+3,hip+9,1],[cx-hw-3,hip+9,1]],r,{sh:3});c.line([[fx+1,sh],[fx+1,hip+9]],r[0]);for(let y=sh+6;y<hip+6;y+=6){c.line([[fx-2,y],[fx+4,y]],r2[1],{w:2});}c.shape([[fx-6,sh-5],[fx-7,sh+2],[fx+1,sh+5],[fx+9,sh+2],[fx+8,sh-5],[fx+1,sh]],r,{sh:1});break;}
    case'tank':m=c.shape(T(),s,{sh:3});c.shape([[cx-sw+5,sh-1,1],[cx-sw+7,sh+4],[fx,sh+7],[cx+sw-8,sh+4],[cx+sw-6,sh-1,1],[cx+ww,mid],[cx+hw,hip+1],[cx-hw,hip+1],[cx-ww,mid]],r,{sh:3});break;
    case'bare':m=c.shape(T(),s,{sh:4});c.line([[cx-sw+3,sh+9],[fx-2,sh+11],[fx+1,sh+9]],s[1]);c.line([[fx+1,sh+9],[fx+6,sh+11],[cx+sw-4,sh+9]],s[1]);c.line([[fx+1,sh+3],[fx+1,hip-3]],s[1]);for(const y of[sh+15,sh+19])for(const d of[-4,4])c.line([[fx+1+d-1,y],[fx+1+d+1,y]],s[1]);c.shape([[cx-hw-1,hip-3],[cx+hw+1,hip-3],[cx+hw,hip+4],[cx,hip+7],[cx-hw,hip+4]],br,{sh:2});c.shape([[cx-hw-1,hip-5,1],[cx+hw+1,hip-5,1],[cx+hw+1,hip-1,1],[cx-hw-1,hip-1,1]],ramp(S.beltC||'#f0c030'),{sh:1});c.dot(fx,hip-3,3.4,2.8,'#fff0a0',{ink:'#6a4818'});break;
    default:m=c.shape(T(),r,{sh:3});
  }
  if(S.sash)c.shape([[cx-sw+4,sh-1,1],[cx-sw+8,sh-2,1],[cx+hw,hip-3,1],[cx+hw-3,hip,1]],S.sash,{sh:1,in:m});
}
/** Props and accessories at battler size. Phases: back, chest (under the head), front0 (before the near arm), front */
function figureProps(c,S,q,phase){
  const{cx,fx,sh,hip,foot,N,F,B}=q;
  for(const e of S.extra){const[k,c1,c2]=Array.isArray(e)?e:[e],r=c1&&c1[0]==='#'?ramp(c1):null;
    if(phase==='back'){
      if(k==='cape')c.shape([[cx-B.sw+2,sh],[cx+B.sw-1,sh-1],[cx+B.sw+7,hip],[cx+B.sw+9,foot-3,1],[cx+4,foot-6],[cx-B.sw-6,foot-4,1],[cx-B.sw-3,hip]],r,{sh:4,k:-1});
      if(k==='backpack')c.shape([[cx+2,sh-1+(HAIR_TAIL[S.hairStyle]?4:0)/* no rim of it between neck and ponytail */],[cx+B.sw+6,sh+(HAIR_TAIL[S.hairStyle]?3:0)],[cx+B.sw+9,sh+8],[cx+B.sw+8,sh+18],[cx+2,sh+20]],r||ramp('#e0a83c'),{sh:3});
      if(k==='pack'){c.shape([[cx-2,sh-8],[cx+B.sw+6,sh-8],[cx+B.sw+9,sh+4],[cx+B.sw+8,sh+20],[cx,sh+20]],r,{sh:3});c.paint(c.tube([[cx-4,sh-11],[cx+B.sw+9,sh-10]],3.4),ramp(c2),{sh:2});}
      if(k==='net'&&!q.has('jar')){const x=S.pose==='kid'?F[0]:cx+B.sw+2,y=S.pose==='kid'?F[1]:sh-6;if(S.pose==='kid'){c.line([[x+3,y+14],[x-2,y-12]],'#a87848',{w:2});c.dot(x-3,y-18,7,7,'#d0e8f4d0',{ink:'#3a80b8'});c.line([[x-7,y-20],[x+1,y-14]],'#ffffff');c.line([[x-3,y-23],[x+2,y-19]],'#ffffff');}else{c.line([[cx-4,hip+4],[x+4,sh-10]],'#a87848',{w:2});c.dot(x+7,sh-18,7.5,8.5,'#d0e8f4d0',{ink:'#3a80b8'});c.line([[x+3,sh-20],[x+10,sh-13]],'#ffffff');c.line([[x+6,sh-24],[x+12,sh-18]],'#ffffff');c.line([[x+4,sh-14],[x+10,sh-22]],'#ffffff');}}
      if(k==='rake'){c.line([[cx-4,hip+6],[cx+B.sw+5,sh-16]],'#a87848',{w:2});c.line([[cx+B.sw-3,sh-18],[cx+B.sw+12,sh-14]],'#8890a0',{w:2});for(let i=0;i<5;i++)c.line([[cx+B.sw-3+i*3.5,sh-18+i],[cx+B.sw-2+i*3.5,sh-24+i]],'#a8b0c0');}
      if(k==='guitar'&&S.pose!=='guitar'){c.paint(c.tube([[cx+6,sh+8],[cx+B.sw+4,sh-12]],1.6),ramp('#6a4028'),{sh:1});c.shape([[cx+B.sw+2,sh-12,1],[cx+B.sw+4,sh-19],[cx+B.sw+9,sh-18],[cx+B.sw+7,sh-10,1]],ramp('#4a2c20'),{sh:1});c.paint(c.blobs([[cx+B.sw+1,sh+16,8,8],[cx+B.sw+3,sh+7,5.5,5.5]]),r,{sh:3});}
      continue;}
    if(phase==='chest'){
      if(k==='cape'){for(const d of[-1,1])c.shape([[cx+d*3,sh-4,1],[cx+d*(B.sw+1),sh-1],[cx+d*(B.sw+3),sh+9,1],[cx+d*(B.sw-5),sh+6]],r,{sh:2});c.dot(fx,sh+3,2,2,c2,{ink:'#6a4818'});c.line([[cx-B.sw+4,sh+2],[fx,sh+4],[cx+B.sw-5,sh+2]],c2,{w:2});}
      if(k==='scarf'){c.shape([[fx-6,sh-4],[fx-7,sh+2],[fx+1,sh+5],[fx+9,sh+2],[fx+8,sh-4],[fx+1,sh-1]],r,{sh:1});c.shape([[fx+3,sh+3,1],[fx+8,sh+2,1],[fx+10,sh+15,1],[fx+5,sh+16,1]],r,{sh:1});}
      if(k==='kerchief'){c.shape([[fx-5,sh-3,1],[fx-5,sh+2],[fx+1,sh+8,1],[fx+7,sh+2],[fx+7,sh-3,1],[fx+1,sh]],r,{sh:1});}
      if(k==='bowtie'){c.shape([[fx+1,sh+1],[fx-4,sh-2,1],[fx-4,sh+4,1]],r,{sh:1});c.shape([[fx+1,sh+1],[fx+6,sh-2,1],[fx+6,sh+4,1]],r,{sh:1});}
      if(k==='pearls')for(let i=0;i<6;i++)c.dot(fx-4+i*2,sh+1+Math.sin((i+.5)/6*Math.PI)*3,.8,.8,'#fffaf0');
      if(k==='gasmask'){c.shape([[fx-5,sh+3],[fx-3,sh-2],[fx+5,sh-2],[fx+7,sh+3],[fx+4,sh+7],[fx-2,sh+7]],ramp('#5a6070'),{sh:1});c.dot(fx-4,sh+5,2,2,'#a8b0c0',{ink:'#3a4050'});c.dot(fx+6,sh+5,2,2,'#a8b0c0',{ink:'#3a4050'});}
      if(k==='slash'){c.dot(cx+5,sh+10,3.6,3.6,'#2f2a38');c.p.ring(cx+5,sh+10,3.4,3.4,'#f04030');c.line([[cx+3,sh+12],[cx+7,sh+8]],'#f04030');}
      if(k==='stetho'){c.line([[fx-3,sh-1],[fx-3,sh+6],[fx+1,sh+10]],'#3a4454');c.line([[fx+5,sh-1],[fx+6,sh+7],[fx+4,sh+11]],'#3a4454');c.dot(fx+4,sh+12,1.5,1.5,'#d8e0e8',{ink:'#3a4454'});}
      if(k==='backpack'||k==='pack'){const d=ramp(k==='pack'?c1:c2||'#7a4a28');for(const x of[cx-B.sw+4,cx+B.sw-5])c.paint(c.tube([[x,sh],[x+(x<cx?1:0),sh+14]],1.4),d,{sh:1});}
      if(k==='bag'){c.paint(c.tube([[cx+B.sw-4,sh],[cx-B.ww+1,hip+1]],1.2),ramp(c1),{sh:0});c.shape([[cx-B.ww-6,hip-1,1],[cx-B.ww+7,hip-1,1],[cx-B.ww+8,hip+9,1],[cx-B.ww-6,hip+9,1]],r,{sh:2});c.shape([[cx-B.ww-6,hip-1,1],[cx-B.ww+7,hip-1,1],[cx-B.ww+7,hip+3],[cx-B.ww,hip+5],[cx-B.ww-6,hip+3]],r,{sh:1});}
      continue;}
    if(phase==='front0'){
      if(k==='guitar'&&S.pose==='guitar'){c.paint(c.tube([[cx+2,hip-6],[F[0]-4,F[1]-4]],1.8),ramp('#6a4028'),{sh:1});c.shape([[F[0]-4,F[1]-1,1],[F[0]-10,F[1]-3],[F[0]-10,F[1]-9],[F[0]-3,F[1]-6,1]],ramp('#4a2c20'),{sh:1});c.paint(c.blobs([[cx+7,hip-3,8.5,8],[cx,hip-6,6,6]]),r,{sh:3});c.dot(cx+3,hip-5,2.2,2.2,'#2a1810');c.line([[cx+10,hip-2],[F[0]-4,F[1]-5]],'#f8e8c0');c.dot(F[0],F[1],2.4,2.4,S.skinP[2],{ink:S.skinP[0]});}
      continue;}
    // things in hand
    const prop={
      staff(){c.paint(c.tube([[F[0],foot],[F[0]-1,sh-14]],1.1),ramp(c1),{sh:0});c.shape([[F[0]-1,sh-24,1],[F[0]+4,sh-18],[F[0]-1,sh-12,1],[F[0]-6,sh-18]],ramp(c2),{sh:1});c.paint(c.blobs([[F[0],F[1],2.6]]),S.gloveR||S.skinP,{sh:1});},
      oar(){c.paint(c.tube([[F[0],foot],[F[0]-1,sh-10]],1.2),ramp('#b88850'),{sh:0});c.shape([[F[0]-5,sh-9],[F[0]-5,sh-22],[F[0]-1,sh-26],[F[0]+4,sh-22],[F[0]+4,sh-9]],ramp('#d8b070'),{sh:2});c.paint(c.blobs([[F[0],F[1],2.8]]),S.skinP,{sh:1});},
      rod(){c.line([[F[0]+3,F[1]+8],[F[0]-8,F[1]-26]],'#8a6038',{w:2});c.line([[F[0]-8,F[1]-26],[F[0]-10,F[1]+4]],'#f8f8f8');c.dot(F[0]-10,F[1]+6,1.4,1.8,'#e84838');c.paint(c.blobs([[F[0],F[1],2.8]]),S.skinP,{sh:1});},
      cane(){c.paint(c.tube([[F[0]-1,foot],[F[0]-1,F[1]-1],[F[0]+2,F[1]-3]],1),ramp('#8a5530'),{sh:0});c.paint(c.blobs([[F[0],F[1],2.5]]),S.skinP,{sh:1});},
      cup(){c.shape([[F[0]-5,F[1]-6,1],[F[0]+2,F[1]-6,1],[F[0]+1,F[1]+1,1],[F[0]-4,F[1]+1,1]],ramp('#f8f4ec'),{sh:1});c.line([[F[0]-4,F[1]-6],[F[0]+1,F[1]-6]],'#6a3c20');c.line([[F[0]-3,F[1]-9],[F[0]-2,F[1]-12],[F[0]-3,F[1]-14]],'#ffffffc0');},
      wrench(){const[x,y]=S.pose==='arms'?[N[0]-1,N[1]]:F;c.paint(c.tube([[x+2,y+2],[x-9,y-9]],1.5),ramp('#a8b0c0'),{sh:1});c.shape([[x-18,y-12,1],[x-14,y-12],[x-12,y-14],[x-12,y-18,1],[x-7,y-14],[x-6,y-10],[x-10,y-6],[x-14,y-7]],ramp('#b8c0d0'),{sh:1});c.paint(c.blobs([[x,y,B.arm]]),S.gloveR||S.skinP,{sh:1});},
      torch(){c.paint(c.tube([[N[0]+2,N[1]],[N[0]-6,N[1]-2]],1.8),ramp('#3a3c4c'),{sh:1});c.shape([[N[0]-6,N[1]-5,1],[N[0]-6,N[1]+1,1],[2,N[1]+8,1],[2,N[1]-14,1]],Array(5).fill('#fff4a080'),{flat:true,line:false});},
      clipboard(){c.shape([[N[0]-9,N[1]-9,1],[N[0]+1,N[1]-10,1],[N[0]+3,N[1]+4,1],[N[0]-7,N[1]+5,1]],ramp('#a87040'),{sh:1});c.shape([[N[0]-7,N[1]-7,1],[N[0],N[1]-8,1],[N[0]+1,N[1]+2,1],[N[0]-6,N[1]+3,1]],ramp('#fbf8f0'),{sh:0});for(const j of[-5,-2,1])c.line([[N[0]-5,N[1]+j],[N[0]-1,N[1]+j-1]],'#98a8c0');c.paint(c.blobs([[N[0]+1,N[1],2.2]]),S.skinP,{sh:1});},
      ledger(){const x=S.pose==='shrug'?F[0]:N[0]-3,y=S.pose==='shrug'?F[1]-5:N[1]-2;c.shape([[x-7,y-4,1],[x,y-2,1],[x+7,y-4,1],[x+7,y+5,1],[x,y+7,1],[x-7,y+5,1]],ramp('#8a3a40'),{sh:1});c.shape([[x-6,y-5,1],[x,y-3,1],[x+6,y-5,1],[x+6,y+3,1],[x,y+5,1],[x-6,y+3,1]],ramp('#fbf0d8'),{sh:0});c.line([[x,y-3],[x,y+5]],'#b89868');c.line([[x-4,y-1],[x-2,y]],'#5080b8');c.line([[x+2,y],[x+4,y-1]],'#e05048');},
      jar(){const x=F[0]-(S.pose==='kid'?3:0),y=F[1];c.shape([[x-6,y-13,1],[x+5,y-13,1],[x+6,y-10],[x+6,y+1,1],[x-7,y+1,1],[x-7,y-10]],['#6a98a8','#98ccd4','#d0f0f4','#ffffff','#ffffff'],{sh:1});c.shape([[x-6,y-17,1],[x+5,y-17,1],[x+5,y-13,1],[x-6,y-13,1]],ramp('#d84838'),{sh:1});c.p.ball(x,y-4,3,2.2,ramp('#8088a0'));c.p.set(x-1,y-5,'#4a5470');c.p.set(x+1,y-5,'#4a5470');c.line([[x-4,y-10],[x-4,y-4]],'#ffffff');c.paint(c.blobs([[x+1,y+2,2.6,2]]),S.skinP,{sh:1});},
      magnifier(){const[x,y]=F;c.paint(c.tube([[x,y],[x-2,y-6]],1.3),ramp('#7a4a28'),{sh:0});c.dot(x-3,y-12,6,6,'#c8ecf8',{ink:'#6a4818'});c.p.ring(x-3,y-12,6,6,'#e8b038',1);c.line([[x-6,y-13],[x-4,y-15]],'#ffffff',{w:2});c.paint(c.blobs([[x,y,2.4]]),S.skinP,{sh:1});},
      headset(){}, earring(){},
    }[k];if(prop&&phase==='front')prop();
  }
  if(phase==='front'&&S.pose==='royal'){ // Sal's sceptre is a plunger
    c.paint(c.tube([[F[0]+1,F[1]+8],[F[0]-2,F[1]-10]],1.1),ramp('#c89858'),{sh:0});c.shape([[F[0]-8,F[1]-10,1],[F[0]-7,F[1]-15],[F[0]-2,F[1]-18],[F[0]+3,F[1]-15],[F[0]+4,F[1]-10,1]],ramp('#d84838'),{sh:1});c.paint(c.blobs([[F[0],F[1],2.8]]),S.skinP,{sh:1});}
}
/** 64×80 battle-intro figure */
function battlerCanvas(id,o={}){const p=new Px(64,80),cu=CUSTOM[id];
  if(cu){if(cu.battler)cu.battler(p);else{const im=owSprite(id,'left',0,{}),q=makeCanvas(64,80),g=q.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,8,OW.G+2-38,32,38,0,4,64,76);return q;}return p.canvas();}
  const S=specOf(id,o.gear,o.who),B=BODY[S.build]||BODY.normal;
  figure(p,S,S.hairStyle==='mohawk'&&!S.hat?{body:Object.assign({},B,{chin:B.chin+5,sh:B.sh+5,hip:B.hip+2,al:.92})}:{});return p.canvas();}
/** A little shorter than in battle, so the tallest hat still fits */
const WARDROBE_BODY={chin:37,sh:40,hip:58,sw:11,ww:9,hw:9,leg:3.6,arm:2.8,hs:.45,al:.95};
/** 60×74 wardrobe figure in any outfit, with room for nets and antennae */
function previewCanvas(gear){const p=new Px(60,74),S=Object.assign({id:'player'},specOf('player',gear,gear&&gear.who),{pose:'preview'});figure(p,S,{cx:29,foot:72,body:WARDROBE_BODY});return p.canvas();}
/** 96×96, feet at 48,94, as they stand there to be chosen. o:{who,gear,pose: any of POSES,face:'glad'|'blink'} */
function standingCanvas(o){const p=new Px(96,96),S=Object.assign({id:'player'},specOf('player',o.gear,o.who),{pose:o.pose||'preview',now:o.face});figure(p,S,{cx:48,foot:94,body:WARDROBE_BODY});return p.canvas();}

// ═════════════ NOT EXACTLY PEOPLE ═════════════
// CUSTOM[id] = {ow(p,view,frame), portrait(p,mood,o), battler(p), backdrop, glow(g,x,y,t), float, noOutline}
// Overworld painters use the same grid as people: columns 0–15, lowest row OW.G.
const CUSTOM={};
/** Four legs seen from the side; xs = near-front, near-back, far-front, far-back. Trot pairs swing together. */
function sideLegs(p,xs,top,r,fr,w=2,hoof){const G=OW.G,sw=fr===1?1:fr===2?-1:0;xs.forEach((x,i)=>{const far=i>1,d=(i===0||i===3)?-sw:sw,up=fr&&d>0?1:0;for(let y=top;y<=G-up;y++){const o=Math.round(d*1.6*(y-top)/(G-top));for(let k=0;k<w;k++)p.set(x+k+o,y,y>=G-up-(hoof?1:0)&&hoof?hoof:r[far?1:k?2:3]);}});}
/** Legs of an animal seen from the front or back */
function frontLegs(p,xs,top,r,fr,w=2,hoof){const G=OW.G;xs.forEach((x,i)=>{const up=fr&&(fr===1)===(i===0)?1:0;for(let y=top;y<=G-up;y++)for(let k=0;k<w;k++)p.set(x+k,y,y===G-up&&hoof?hoof:r[k?1:2]);});}

// ── TRUFFLE PIG: a gourmand, with monocle and bow tie ──
const PIG=['#a05868','#d88490','#f4acb0','#fcc8c8','#ffe2de'],PIGD='#8a4a58';
CUSTOM.pig={backdrop:['#b890a8','frame'],
  ow(p,v,fr){const G=OW.G,b=fr?1:0;
    if(v===1){sideLegs(p,[3,11,5,13],G-4,PIG,fr,2,PIGD);p.curve(16,G-9,18,G-11,17,G-12,PIG[1]);p.set(18,G-10,PIG[2]);p.ball(9.5,G-7+b,7,4.6,PIG);p.ball(2,G-9+b,4.4,4,PIG);p.rect(-4,G-9+b,3,3,PIG[3]);p.rect(-4,G-7+b,3,1,PIG[1]);p.set(-4,G-8+b,PIGD);
      p.poly([[3,G-12+b],[5,G-16+b],[7,G-11+b]],PIG[1]);p.rect(1,G-11+b,2,2,'#fff8f0');p.set(1,G-10+b,'#241420');p.ring(1.4,G-10.4+b,2,2,'#f0c848');p.line(3,G-8+b,5,G-6+b,'#d8a838');p.rect(3,G-5+b,2,2,'#5a3a90');p.rect(6,G-5+b,2,2,'#7a58b8');p.set(5,G-4+b,'#3a2468');}
    else if(v===0){frontLegs(p,[3,10],G-3,PIG,fr,3,PIGD);p.ball(7.5,G-5+b,6,4,PIG);const h=G-10+b;p.ball(7.5,h,7,5.6,PIG);for(const[e,x,k]of[[1,1,3],[-1,14,2]])for(let j=0;j<4;j++)for(let i=0;i<=Math.min(3,j+1);i++)p.set(x+e*i,h-7+j,j>1&&i===1?PIG[1]:PIG[k]);
      p.rect(5,h+1,5,3,PIG[1]);p.rect(4,h+2,7,1,PIG[1]);p.rect(4,h+1,7,2,'#ee98a4');p.rect(5,h,5,1,'#ee98a4');p.rect(5,h,4,1,PIG[3]);p.rect(5,h+1,1,2,PIGD);p.rect(9,h+1,1,2,PIGD);p.rect(3,h-1,1,2,'#241420');p.set(2,h-1,'#ffffff');p.rect(10,h-2,3,3,'#fff8f0');p.rect(11,h-1,1,2,'#241420');p.ring(11,h-.5,2.4,2.4,'#e8b838');p.line(13,h+2,12,h+6,'#d8a838');p.rect(4,h+6,3,2,'#5a3a90');p.rect(9,h+6,3,2,'#5a3a90');p.rect(7,h+6,2,2,'#9a78d8');}
    else{frontLegs(p,[4,10],G-4,PIG,fr,3,PIGD);p.ball(7.5,G-11+b,5,4,PIG);p.poly([[3,G-13+b],[2,G-16+b],[6,G-14+b]],PIG[1]);p.poly([[12,G-13+b],[13,G-16+b],[9,G-14+b]],PIG[1]);p.ball(7.5,G-7+b,6.4,5.4,PIG);p.curve(7,G-8+b,10,G-11+b,8,G-6+b,PIG[0]);}},
  portrait(p,mood,o){const c=new Cel(p),r=PIG,ink=inkOf(r);
    c.shape([[2,80],[6,62],[20,52],[56,52],[70,62],[74,80]],r,{sh:5});
    c.shape([[14,24],[4,8,1],[24,10],[32,18]],r,{sh:2});c.shape([[10,12,1],[20,13],[27,19],[17,21]],[r[1],r[1],r[1],r[1],r[1]],{line:false});c.shape([[48,18],[56,8],[72,9,1],[64,26]],r,{sh:2,k:-1});
    const m=c.shape([[12,36],[15,22],[27,14],[44,13],[58,20],[64,34],[62,50],[50,60],[30,60],[16,52]],r,{sh:5});c.dot(20,46,5,3,mixHex(r[2],'#f05870',.35),{in:m});c.dot(60,45,3,3,mixHex(r[2],'#f05870',.35),{in:m});
    // brows, eyes
    const cl=o.blink||mood==='happy';for(const[x,w]of[[28,4],[52,3]]){if(cl){for(let i=-w;i<=w;i++)p.set(x+i,34+(mood==='happy'?Math.round(i*i/w/1.6)-2:-Math.round(i*i/w/2)+2),ink);}else{p.ell(x,34,w,mood==='shock'?5:4,'#ffffff');p.ell(x+1,34,w-2,mood==='shock'?1:3,'#3a2438');p.set(x,32,'#ffffff');p.set(x,33,'#ffffff');for(let i=-w;i<=w;i++){p.set(x+i,30+Math.round(Math.abs(i)/w),ink);if(mood!=='shock')p.set(x+i,31,mood==='sad'||mood==='worried'?r[1]:ink);}if(mood===undefined||mood==='sleepy')for(let i=-w;i<=w;i++){p.set(x+i,32,r[1]);if(mood)p.set(x+i,33,r[1]);}}}
    const t=mood==='angry'?3:mood==='sad'||mood==='worried'?-3:0;c.line([[23,26-t*.4],[33,25+t]],'#a85a68',{w:2});c.line([[48,24+t],[57,25-t*.4]],'#a85a68',{w:2});
    // monocle and chain
    p.ring(52,34,7,7.5,'#f0c848',2);p.ring(52,34,7,7.5,'#b88828');c.line([[48,30],[50,28]],'#ffffff',{w:2});c.line([[58,38],[63,48],[61,60],[52,68]],'#e8b838');for(const[x,y]of[[60,42],[63,50],[61,58]])p.set(x,y,'#fff0a0');
    // snout and smile
    if(o.talk||mood==='happy'){c.shape([[30,53,1],[50,53,1],[46,60],[40,62],[34,60]],['#7a2438','#7a2438','#8a2c40','#8a2c40','#8a2c40'],{sh:0,ink});c.dot(40,60,4,2,'#e87888');}else if(mood==='sad'||mood==='angry')c.line([[33,58],[40,55],[47,58]],ink);else c.line([[30,54],[36,57],[45,57],[51,53]],ink);
    c.shape([[28,46],[33,39],[47,39],[52,46],[47,53],[33,53]],mixRamp(r),{sh:2});c.dot(36,46,2,3,PIGD);c.dot(44,46,2,3,PIGD);c.line([[31,43],[34,41]],'#ffffff');
    const v=ramp('#6a48a8');c.shape([[40,68],[22,60,1],[24,78,1]],v,{sh:2});c.shape([[40,68],[58,60,1],[56,78,1]],v,{sh:2});c.dot(40,68,4,4.6,v[3],{ink:v[0]});c.dot(31,67,1,1,'#f0d860');c.dot(49,68,1,1,'#f0d860');c.dot(28,72,1,1,'#f0d860');c.dot(53,72,1,1,'#f0d860');}, 
  battler(p){const c=new Cel(p),r=PIG;for(const x of[20,46])c.paint(c.tube([[x+4,58],[x+4,73]],3.4,2.8),r,{k:-1});c.line([[57,48],[62,44],[60,40],[57,43],[62,47]],r[1],{w:2});c.shape([[14,52],[20,40],[38,36],[54,41],[59,52],[54,64],[36,68],[20,64]],r,{sh:4});for(const x of[17,48]){c.paint(c.tube([[x,60],[x-1,74]],3.8,3),r,{sh:2});c.shape([[x-4,73,1],[x+2,73,1],[x+3,77,1],[x-5,77,1]],ramp(PIGD),{sh:1});}
    c.shape([[28,24],[32,12,1],[38,22],[36,32]],r,{sh:2,k:-1});c.shape([[7,38],[9,26],[20,20],[32,24],[36,36],[30,48],[16,50]],r,{sh:4});c.shape([[14,22],[14,9,1],[24,15],[26,24]],r,{sh:2});c.shape([[1,38],[3,33],[10,33],[13,38],[11,45],[3,45]],mixRamp(r),{sh:1});c.dot(4,39,1,1.6,PIGD);c.dot(8,39,1,1.6,PIGD);c.line([[8,48],[14,47],[18,44]],r[0]);
    c.dot(11,29,1.4,2,'#241420');c.dot(20,30,2.4,3,'#ffffff');c.dot(19.6,30.4,1.4,2,'#241420');p.ring(20,30,5,5,'#f0c848',1);p.ring(20,30,5.8,5.8,'#a87820',1);c.line([[25,33],[29,42],[26,52]],'#e8b838');const v=ramp('#6a48a8');c.shape([[20,52],[12,47,1],[12,58,1]],v,{sh:1});c.shape([[20,52],[29,48,1],[29,59,1]],v,{sh:1});c.dot(20,52,2,2.4,v[3],{ink:v[0]});},
};

// ── STEINBECK, the most competent character in the game ──
const CAM=ramp('#d8a468',{contrast:.9}),RUG=ramp('#c83c48'),TASS='#f0c040';
CUSTOM.camel={backdrop:['#e8b878','dunes'],
  ow(p,v,fr){const G=OW.G,b=fr?1:0;
    if(v===1){sideLegs(p,[1,15,4,18],G-11,CAM,fr,3,CAM[0]);p.line(21,G-16,22,G-9,CAM[1]);p.set(22,G-8,CAM[0]);p.set(22,G-7,CAM[0]);
      p.ball(10.5,G-14+b,10.5,5.2,CAM);p.ball(11,G-20+b,5.5,4.4,CAM);
      p.limb([[2,G-14+b],[-3,G-16+b],[-4,G-23+b]],3,2,CAM);p.ball(-5,G-25+b,4,2.8,CAM);p.ball(-8,G-24+b,2.8,2,CAM);p.set(-10,G-24+b,CAM[0]);p.rect(-9,G-22+b,4,1,CAM[1]);p.rect(-5,G-27+b,2,1,CAM[0]);p.set(-5,G-26+b,'#241828');p.set(-4,G-26+b,'#241828');p.set(-6,G-26+b,'#ffffff');p.rect(-2,G-29+b,2,3,CAM[2]);p.line(-8,G-26+b,-7,G-22+b,RUG[2]);p.line(-7,G-22+b,0,G-19+b,RUG[2]);
      for(let y=0;y<9;y++)for(let x=5;x<17;x++)if(p.get(x,G-21+b+y)>>>24)p.set(x,G-21+b+y,y===6||y===1?TASS:RUG[x<7?3:x>14?1:2]);for(let x=5;x<17;x+=2)p.set(x,G-12+b,TASS);p.rect(8,G-26+b,6,3,'#7a4a30');p.rect(8,G-26+b,6,1,'#a86a40');}
    else{const back=v===2;frontLegs(p,[2,11],G-10,CAM,fr,3,CAM[0]);p.ball(7.5,G-13+b,7,6,CAM);p.ball(7.5,G-19+b,4.5,4,CAM);for(let y=0;y<8;y++)for(let x=1;x<15;x++)if((p.get(x,G-20+b+y)>>>24)&&(x<4||x>11||y<5))p.set(x,G-20+b+y,y===6?TASS:RUG[x<5?3:x>10?1:2]);
      if(back){p.line(7,G-13+b,8,G-6+b,CAM[1]);p.rect(7,G-6+b,2,2,CAM[0]);p.limb([[7.5,G-22+b],[7.5,G-25+b]],2,2,CAM);p.ball(7.5,G-27+b,3.4,3,CAM);p.rect(3,G-29+b,2,2,CAM[1]);p.rect(11,G-29+b,2,2,CAM[1]);}
      else{p.limb([[7.5,G-12+b],[7.5,G-20+b]],3,2.4,CAM);p.ball(7.5,G-24+b,3.8,3.6,CAM);p.ball(7.5,G-20.5+b,3.2,2.4,mixRamp(CAM));p.set(6,G-21+b,CAM[0]);p.set(9,G-21+b,CAM[0]);p.rect(6,G-19+b,4,1,CAM[1]);for(const x of[4,10]){p.rect(x,G-25+b,2,1,CAM[0]);p.rect(x,G-24+b,2,1,'#241828');}p.rect(2,G-28+b,2,3,CAM[2]);p.rect(12,G-28+b,2,3,CAM[1]);p.rect(4,G-15+b,8,1,RUG[2]);p.set(7,G-14+b,TASS);p.set(8,G-14+b,TASS);}}},
  portrait(p,mood,o){const c=new Cel(p),r=CAM,ink=inkOf(r);c.shape([[-4,80],[4,60],[18,56],[26,68],[30,80]],RUG,{sh:3});c.line([[0,66],[16,61],[26,74]],TASS,{w:2});
    c.shape([[16,80],[18,58],[20,38],[34,30],[48,38],[46,56],[48,80]],r,{sh:5});c.shape([[18,18],[12,4,1],[24,8],[28,18]],r,{sh:2});c.shape([[46,14],[54,4,1],[58,14],[52,22]],r,{sh:2,k:-1});for(const x of[28,33,38,43])c.shape([[x-3,16],[x,5,1],[x+4,15]],r,{sh:1,k:-1});
    const m=c.shape([[18,30],[20,18],[32,12],[46,14],[54,24],[62,36],[70,44],[70,54],[60,60],[46,58],[34,52],[22,44]],r,{sh:5});c.shape([[50,42],[60,38],[70,45],[70,54],[60,59],[50,56]],mixRamp(r),{sh:2,line:false,in:m});
    for(const[x,w]of[[33,6],[51,5]]){if(o.blink||mood==='happy'){for(let i=-w;i<=w;i++)p.set(x+i,30+(mood==='happy'?Math.round(i*i/9)-2:0),ink);}else{p.ell(x,30,w,mood==='shock'?5:4,'#fffaf0');p.ell(x+1,31,3,mood==='shock'?2:3,'#4a2c1c');p.set(x,30,'#ffffff');const l=mood==='shock'?0:mood==='sleepy'?4:2;for(let j=0;j<l;j++)for(let i=-w;i<=w;i++)if(Math.abs(i)<w-1+j)p.set(x+i,26+j,r[2]);for(let i=-w-1;i<=w;i++)p.set(x+i,26+l,ink);for(const i of[-w-2,-w+1,-w+4])c.line([[x+i+1,26+l],[x+i-1,24+l]],ink);}}
    const t=mood==='angry'?3:mood==='worried'||mood==='sad'?-3:0;c.line([[26,22],[37,21+t]],r[0],{w:2});c.line([[47,20+t],[55,22]],r[0],{w:2});c.line([[64,44],[67,46]],ink,{w:2});c.line([[57,43],[59,45]],ink,{w:2});
    if(o.talk){c.shape([[48,53],[58,52],[69,51],[66,58],[54,60]],['#7a2c38','#7a2c38','#8a3440','#8a3440','#8a3440'],{sh:0,ink});c.shape([[56,52,1],[66,51,1],[65,54,1],[57,55,1]],ramp('#fbf4dc'),{sh:0});}else c.line([[46,54],[54,mood==='happy'?57:55],[62,55],[69,mood==='sad'?55:52]],ink);
    c.line([[24,42],[36,37],[45,50],[52,60]],RUG[2],{w:2});c.line([[24,43],[36,38],[45,51]],RUG[1]);c.dot(37,38,3,3,TASS,{ink:'#7a5018'});if(!mood&&!o.talk){c.line([[60,57],[72,64]],'#68a848',{w:2});c.dot(73,64,2,2,'#f8f0a0');}},
  battler(p){const c=new Cel(p),r=CAM,H=ramp('#5a3a28');for(const[x,k]of[[26,-1],[50,-1],[21,0],[45,0]]){c.paint(c.tube([[x,50],[x-1,62],[x,73]],3.6,2.4),r,{sh:1,k});c.shape([[x-4,73,1],[x+3,73,1],[x+4,77,1],[x-5,77,1]],H,{sh:1});}c.line([[58,44],[61,56]],r[1],{w:2});c.dot(61,58,1.6,2.4,H[2]);
    c.shape([[24,38],[32,24],[38,18],[45,24],[53,36]],r,{sh:4});c.shape([[14,46],[20,37],[36,33],[52,35],[60,44],[57,55],[38,59],[20,57]],r,{sh:4});
    const g=c.shape([[27,33],[33,23],[43,23],[50,33],[52,53,1],[26,54,1]],RUG,{sh:3});c.line([[26,50],[52,49]],TASS,{in:g,w:2});c.line([[28,34],[50,34]],TASS,{in:g,w:2});for(let x=28;x<52;x+=4)c.line([[x,54],[x,57]],TASS);c.shape([[31,22,1],[32,15],[44,15],[45,22,1]],ramp('#8a5a38'),{sh:2});
    c.paint(c.tube([[20,48],[11,46],[10,34],[13,24]],5.4,3.6),r,{sh:2});c.shape([[16,15],[20,8,1],[21,17]],r,{sh:1});c.shape([[2,24],[5,18],[13,13],[20,17],[19,25],[10,29],[3,29]],r,{sh:2});c.shape([[1,25],[4,21],[9,22],[9,28],[3,30]],mixRamp(r),{sh:1});c.line([[2,28],[9,27]],r[0]);c.dot(3,24,.6,.6,r[0]);p.rect(11,18,4,1,r[0]);p.rect(11,19,3,2,'#241828');p.set(11,19,'#ffffff');c.line([[9,17],[10,28],[14,33]],RUG[2]);c.dot(10,27,1.2,1.2,TASS);},
};

// ── THE AUDITOR: too tall, too smooth, perfectly symmetrical, and it does not walk ──
const AUD=['#5c6070','#8c919f','#bcc0c9','#d8dbe0','#eceef0'],SLIT='#0c0a10';
const AUDITOR_FRONT=`
......3333......
.....433322.....
....44333322....
....43333322....
....43333322....
....43333322....
....4kkkkkk2....
....43333322....
....43333321....
.....433221.....
......3321......
.......21.......
.......21.......
.....wwttww.....
...3333tt2222...
..33343tt32211..
....343tt322....
....343tt322....
....343tt322....
....333tt322....
....333tt222....
....3333t222....
....33333222....
....33333222....
....33332222....
....333.1222....
....333.1222....
....333.1222....
....333.1222....
....433.1222....
....433.1221....
....433.1221....
...4333.12222...
...4333.12222...`.trim().split('\n');
const AUDITOR_SIDE=`
.....3333.......
....433322......
...43333322.....
...43333322.....
...43333322.....
...43333322.....
...kkkk3322.....
...43333322.....
....4333321.....
....433322......
.....3321.......
......21........
......21........
.....ww21.......
....t333221.....
....t3333221....
....t3333221....
....t3333221....
....t3333221....
....t3333221....
....t3333221....
....43333221....
....43333221....
.....3333221....
.....3333221....
.....433322.....
.....433322.....
.....433322.....
.....433322.....
.....433322.....
.....433322.....
.....433322.....
....4333322.....
...44333322.....`.trim().split('\n');
CUSTOM.auditor={backdrop:['#9a9ca8','plain'],
  ow(p,v,fr){const G=OW.G,pal={1:AUD[1],2:AUD[2],3:AUD[3],4:AUD[4],k:SLIT,t:'#33313f',w:'#ffffff'}; // it glides: only the arms ever move
    p.sprite(0,G-33,(v===1?AUDITOR_SIDE:AUDITOR_FRONT).map(r=>v===2?r.replace(/[ktw]/g,c=>c==='k'?'3':c==='t'?'3':'2'):r),pal);
    const d=fr===1?1:fr===2?-1:0,stamp=(x,y)=>{p.rect(x,y,3,2,'#6a3c2c');p.set(x,y,'#9a6248');p.rect(x-1,y+2,5,2,'#8a5038');p.rect(x-1,y+2,3,1,'#b87850');p.rect(x-1,y+4,5,1,'#d02c38');};
    if(v===1){for(let y=G-18;y<G-8+d;y++){p.set(7,y,AUD[4]);p.set(8,y,AUD[1]);}stamp(6,G-8+d);}
    else{const L=v===2?13:2,R=v===2?2:13;for(let y=G-18;y<G-5-d;y++)p.set(L,y,AUD[L<8?3:1]);for(const k of[-1,1])p.rect(L+k,G-6-d,1,3,AUD[L<8?3:1]);for(let y=G-18;y<G-8+d;y++)p.set(R,y,AUD[R<8?3:1]);stamp(R-1,G-8+d);}},
  portrait(p,mood,o){const c=new Cel(p);
    // a form, not a place
    p.rect(0,0,76,76,'#c8c4b4');for(let y=5;y<76;y+=7)p.rect(0,y,76,1,'#a8a698');for(const x of[13,62])p.rect(x,0,1,76,'#c89090');p.rect(4,7,6,3,'#7a7a80');p.rect(65,14,8,1,'#7a7a80');p.rect(65,21,6,1,'#7a7a80');p.rect(3,28,7,1,'#7a7a80');p.rect(3,35,5,1,'#7a7a80');
    const r=AUD;const half=(pts)=>[...pts,...pts.slice().reverse().filter(q=>q[0]!==37.5).map(q=>[75-q[0],q[1],q[2]])];
    c.shape(half([[37.5,56],[29,58],[18,64],[9,72],[6,84]]),r,{sh:7});c.shape(half([[37.5,40],[33,42],[32,60],[37.5,66]]),r,{sh:4,k:-1});
    c.shape(half([[37.5,57,1],[27,54,1],[24,61,1],[33,70,1]]),ramp('#fbfbf8'),{sh:1});c.shape(half([[37.5,60],[34,61,1],[35,66,1],[32,80,1]]),ramp('#33313f'),{sh:2});
    const m=c.shape(half([[37.5,3],[27,6],[21,16],[20,30],[23,43],[30,52],[37.5,54]]),r,{sh:8,hi:3,ink:'#4a4d5c'});
    for(let y=0;y<76;y++)for(let x=44;x<58;x++)if(m[y*76+x]&&((x+y)&1)&&x>47-(y>40?3:0)&&p.d[y*76+x]===c32(r[2]))p.set(x,y,mixHex(r[2],r[1],.5));
    // the slit
    const y=31;if(o.blink){for(let x=29;x<=46;x++)p.set(x,y,r[1]);}
    else if(mood==='shock'){p.ell(37.5,31,6,8,SLIT);p.ring(37.5,31,7,9,r[1]);}
    else{const h=o.talk?3:mood==='angry'?2:1,w=mood==='angry'?14:9;for(let x=-w;x<=w;x++){const k=Math.abs(x)/w,t=Math.round(h*(1-k*k)*.9);for(let j=-t;j<=t;j++)p.set(37.5+x,y+j,SLIT);}for(let x=-w+1;x<w;x++)p.set(37.5+x,y+Math.round(h*(1-(x/w)**2)*.9)+1,r[4]);
      if(o.talk){p.rect(33,y,10,12,'#fffdf4');p.rect(33,y+12,10,1,'#8a8a90');for(let j=2;j<11;j+=2)p.rect(34,y+j,j%4?7:5,1,'#6a6a78');for(let x=33;x<43;x+=2)p.set(x,y+12,'#fffdf4');}}
    // its hand is a rubber stamp
    const b=ramp('#7a4630');c.paint(c.tube([[64,82],[63,74]],4),r,{sh:2});c.paint(c.blobs([[63,60,4.5,5]]),b,{sh:2});c.paint(c.tube([[63,63],[63,69]],2.4),b,{sh:1});c.shape([[54,69,1],[72,69,1],[73,74,1],[53,74,1]],b,{sh:2});p.rect(54,74,19,2,'#c82838');},
  battler(p){const c=new Cel(p),r=AUD,half=pts=>[...pts,...pts.slice().reverse().filter(q=>q[0]!==32).map(q=>[64-q[0],q[1],q[2]])];
    for(const s of[-1,1])c.paint(c.tube([[32+s*8,31],[32+s*13,46],[32+s*13,62]],2.2,1.6),r,{sh:2,k:s<0?0:-1});for(let i=-1;i<=2;i++)c.line([[19+i*1.6-1,62],[18+i*2.4-1,71]],r[2],{w:1});
    c.shape(half([[32,26],[25,28],[22,34],[24,48],[23,66],[21,78,1]]),r,{sh:5});c.line([[32,66],[32,77]],r[1]);c.paint(c.tube([[32,22],[32,30]],2.6),r,{sh:1,k:-1});
    c.shape([[27,28,1],[32,30,1],[29,34,1],[25,31,1]],ramp('#fbfbf8'),{sh:0});c.shape([[37,28,1],[32,30,1],[35,34,1],[39,31,1]],ramp('#fbfbf8'),{sh:0});c.shape([[30,30,1],[34,30,1],[35,52],[32,57,1],[29,52]],ramp('#33313f'),{sh:1});
    c.shape(half([[32,1],[26,3],[23,10],[24,19],[28,25],[32,26]]),r,{sh:4,hi:2,ink:'#4a4d5c'});p.rect(27,14,11,1,SLIT);p.rect(28,15,9,1,r[4]);
    const b=ramp('#7a4630');c.paint(c.blobs([[45,63,3,3]]),b,{sh:1});c.shape([[43,65,1],[47,65,1],[47,69,1],[51,70,1],[51,73,1],[39,73,1],[39,70,1],[43,69,1]],b,{sh:1});p.rect(40,74,12,1,'#c82838');
    // a trickle of paperwork
    for(const[x,y]of[[8,72],[12,75],[52,76]]){c.shape([[x-5,y-1,1],[x+4,y-3,1],[x+6,y+1,1],[x-3,y+3,1]],ramp('#fbf8ec'),{sh:0});c.line([[x-2,y],[x+3,y-1]],'#9a98a0');}},
};

// ── MOTHER: one of her fingertips, wearing a face so as not to alarm you ──
const MOM=['#a868a8','#d898cc','#f2bcdc','#fbd6ea','#fff0f8'],MOMS=['#c8a0b0','#ecd0c8','#fbeedc','#fffaf0','#ffffff'],MOMG='#9cf0e0';
CUSTOM.mother={backdrop:['#4a4890','spores'],float:true,
  glow(g,x,y,t){const k=.5+Math.sin(t*.04)*.12;for(const[r,a]of[[26,.10],[19,.14],[13,.2]]){g.fillStyle=`rgba(200,255,238,${a*(k+.5)})`;g.beginPath();g.arc(x,y-14,r,0,7);g.fill();}},
  ow(p,v,fr){const G=OW.G,b=fr?1:0,k='#6a4068';for(const[x,d]of[[4,-3],[6,-1],[9,1],[11,3]])p.line(x,G-4,x+d+(b?1:0),G,MOMG);
    for(let y=G-15;y<=G-1;y++){const h=y<G-6?5.5:5.5+(y-G+6)*.45;for(let x=Math.ceil(7.5-h);x<=7.5+h;x++)p.set(x,y,MOMS[x<7.5-h+1.5?3:x>7.5+h-2.5?1:2]);}
    p.ball(7.5,G-19,11,7.5,MOM);p.rect(-3,G-15,22,1,MOMS[2]);p.rect(-1,G-14,18,1,MOMS[1]);for(const[x,y,q]of[[2,-22,1.6],[8,-24,1.8],[13,-20,1.6],[-1,-18,1],[8,-19,1.2],[16,-17,.8]])p.ell(x,G+y,q,q*.8,'#fffbe8');
    if(v===0){for(const x of[4,9]){p.set(x,G-10,k);p.rect(x,G-9,3,1,k);p.set(x+2,G-10,k);p.set(x+1,G-10,MOMS[3]);}p.rect(3,G-8,2,1,'#f8a0b0');p.rect(11,G-8,2,1,'#f8a0b0');p.rect(7,G-7,2,1,'#a84868');}
    if(v===1){p.set(3,G-10,k);p.rect(3,G-9,3,1,k);p.set(5,G-10,k);p.rect(4,G-8,2,1,'#f8a0b0');p.set(2,G-7,'#a84868');}},
  portrait(p,mood,o){const c=new Cel(p);p.ell(38,40,33,33,'#6a70b8');p.ell(38,40,27,27,'#88a8d0');p.ell(38,42,21,22,'#b0e0dc');
    for(const[x,d]of[[24,-14],[30,-6],[46,7],[52,15]])c.line([[x,58],[x+d*.4,68],[x+d,78]],MOMG,{w:2});
    const st=c.shape([[22,40],[24,34],[52,34],[55,40],[53,52],[56,66],[62,80],[14,80],[20,66],[24,52]],MOMS,{sh:4,ink:'#a87898'});for(const x of[26,32,44,50])c.line([[x,68],[x+(x-38)*.3,79]],MOMS[1],{in:st});
    const cap=c.shape([[2,36],[4,20],[18,7],[38,2],[58,7],[72,20],[75,36],[60,40],[38,37],[16,41]],MOM,{sh:6,hi:3,ink:'#8a4a80'});c.shape([[6,37],[22,33],[38,32],[54,33],[71,37],[56,42],[38,40],[20,42]],MOMS,{sh:2,ink:'#a87898'});for(let i=0;i<11;i++)c.line([[14+i*4.8,40],[18+i*4,36]],MOMS[1]);
    for(const[x,y,a,b]of[[18,18,5,4],[37,11,6,4.6],[56,17,5,4],[28,25,3.6,3],[47,26,4,3],[10,28,2.6,2.4],[66,28,2.6,2.4]])c.dot(x,y,a,b,'#fffbe8',{in:cap});c.shine([[10,18],[20,9],[32,5],[22,12],[14,20]],MOM,cap,4);
    const k='#5a3c60',cry=mood==='sad';for(const[x,q]of[[30,-1],[47,1]]){if(mood==='shock'||mood==='worried'){p.ell(x,52,3,4,k);p.set(x-1,50,'#ffffff');p.set(x-1,51,'#ffffff');}else for(let i=-5;i<=5;i++){const y=51+(mood==='happy'?Math.round(i*i/9)-2:-Math.round(i*i/9)+2);p.set(x+i,y,k);p.set(x+i,y+1,k);}if(mood!=='happy')for(const i of[-5,5])p.set(x+i+(i<0?-1:1)*0,mood?51:50,k);if(cry){c.line([[x+q*2,56],[x+q*3,63]],'#7cd8f0',{w:2});}p.ell(x+q*4,58,4,2,'#f8b0bc');}
    if(o.talk){p.ell(38.5,62,3,3,'#a04c68');p.rect(37,64,4,1,'#f090a0');}else{const s=cry?-1:1;p.set(35,61,'#a04c68');p.rect(36,61+s,6,1,'#a04c68');p.set(42,61,'#a04c68');}
    for(const[x,y]of[[10,52],[66,50],[14,66],[64,66],[6,44],[70,60]]){p.set(x,y,'#ffffff');p.set(x-1,y,MOMG);p.set(x+1,y,MOMG);p.set(x,y-1,MOMG);p.set(x,y+1,MOMG);}},
  battler(p){const c=new Cel(p);for(const[x,d]of[[20,-16],[25,-8],[38,8],[43,17]])c.line([[x,58],[x+d*.4,68],[x+d,78]],MOMG,{w:2});c.shape([[18,38],[46,38],[43,52],[49,72],[56,78,1],[8,78,1],[15,72],[21,52]],MOMS,{sh:4,ink:'#a87898'});const m=c.shape([[1,40],[4,20],[18,7],[32,3],[46,7],[60,20],[63,40],[46,43],[32,41],[18,44]],MOM,{sh:6,ink:'#8a4a80'});c.shape([[5,40],[20,36],[32,35],[44,36],[59,40],[46,45],[32,43],[18,45]],MOMS,{sh:1,ink:'#a87898'});for(const[x,y,a]of[[16,18,4],[32,12,5],[47,19,4],[25,27,3],[40,28,3]])c.dot(x,y,a,a*.8,'#fffbe8',{in:m});for(const x of[25,38]){for(let i=-3;i<=3;i++)p.set(x+i,53-Math.round(i*i/5),'#5a3c60');p.ell(x+(x<32?-3:3),57,2,1,'#f8b0bc');}p.rect(30,58,4,1,'#a04c68');p.set(29,57,'#a04c68');p.set(34,57,'#a04c68');},
};

// ── small neighbours ──
const animalFace=(fur,fn,bd)=>({backdrop:bd,portrait(p,mood,o){const c=new Cel(p);fn(p,c,ramp(fur),mood,o);}});
/** Big shiny animal eye used by the small neighbours */
function petEye(p,x,y,rx,ry,col,mood,o,slit){const k='#201822';if(o.blink||mood==='happy'||mood==='sleepy'){for(let i=-rx;i<=rx;i++)p.rect(x+i,y+(mood==='happy'?Math.round(i*i/rx/1.2)-2:0),1,2,k);return;}p.ell(x,y,rx+1,ry+1,k);p.ell(x,y,rx,ry,col);if(slit)p.ell(x,y,mood==='shock'?0:1,ry-1,k);else p.ell(x,y,rx-1,ry-1,k);p.rect(x-2,y-ry+1,2,3,'#ffffff');p.set(x+2,y+2,'#ffffff');
  const d=mood==='angry'?1:mood==='sad'||mood==='worried'?-1:0,q=x<38?1:-1;if(d)for(let i=-rx-1;i<=rx+1;i++){const h=y-ry+1+Math.round(d*q*i*.45);p.set(x+i,h,k);p.set(x+i,h-1,k);}if(mood==='sad')p.rect(x-q*(rx+1),y+ry+1,2,4,'#8cd0f8');}

const CATR=ramp('#f0a050'),CATW='#fff4e4';
CUSTOM.cat=Object.assign(animalFace('#f0a050',(p,c,r,mood,o)=>{c.shape([[12,82],[16,62],[28,54],[50,54],[62,62],[66,82]],r,{sh:5});c.shape([[28,82],[30,66],[39,60],[48,66],[50,82]],ramp(CATW),{sh:2,line:false});
    for(const[a,b]of[[[14,30],[16,3,1]],[[62,28],[60,3,1]]]){const s=a[0]<38?1:-1;c.shape([a,b,[b[0]+17*s,17]],r,{sh:2});c.shape([[a[0]+4*s,22],[b[0]+2*s,9,1],[b[0]+12*s,18]],ramp('#f8b0a8'),{sh:0,line:false});}
    const m=c.shape([[9,40],[13,24],[26,15],[50,15],[63,24],[67,40],[60,55],[46,62],[30,62],[16,55]],r,{sh:5});for(const l of[[[38,15],[38,27]],[[31,16],[33,24]],[[45,16],[43,24]],[[10,38],[19,41]],[[11,46],[19,46]],[[66,38],[57,41]],[[65,46],[57,46]]])c.line(l,r[1],{in:m,w:2});
    c.shape([[24,52],[32,46],[44,46],[52,52],[46,61],[30,61]],ramp(CATW),{sh:1,line:false,in:m});petEye(p,26,38,6,6,'#a8d850',mood,o,true);petEye(p,50,38,6,6,'#a8d850',mood,o,true);c.shape([[35,48],[41,48],[38,52,1]],ramp('#f07888'),{sh:0});if(o.talk)c.dot(38,57,4,3.4,'#a83848',{ink:'#401828'});else{c.line([[38,52],[38,54],[33,57],[30,55]],'#5a3028');c.line([[38,54],[43,57],[46,55]],'#5a3028');}for(const s of[-1,1])for(const y of[50,54])c.line([[38+s*14,y],[38+s*33,y+(y-52)*1.5]],'#fffaf0');},['#a8c8e0','dots']),{
  ow(p,v,fr){const G=OW.G,b=fr?1:0,r=CATR;if(v===1){sideLegs(p,[4,11,5,12],G-3,r,fr,2,CATW);p.curve(13,G-5,17,G-7,15,G-12,r[2],2);p.ball(8.5,G-5+b,5.4,3,r);for(const x of[7,10])p.rect(x,G-8+b,1,3,r[1]);p.ball(3,G-8+b,3.6,3.2,r);p.poly([[0,G-10+b],[0,G-14+b],[4,G-11+b]],r[2]);p.poly([[3,G-10+b],[5,G-14+b],[7,G-10+b]],r[1]);p.set(1,G-8+b,'#201822');p.set(1,G-9+b,'#201822');p.rect(-1,G-7+b,2,2,CATW);p.set(-1,G-7+b,'#e87080');}
    else{frontLegs(p,[5,9],G-3,r,fr,2,CATW);p.ball(7.5,G-4+b,4,3,r);if(v===0)p.ell(7.5,G-4+b,1.6,2,CATW);p.ball(7.5,G-8+b,4.6,3.8,r);p.poly([[3,G-9+b],[3,G-14+b],[7,G-11+b]],r[2]);p.poly([[12,G-9+b],[12,G-14+b],[8,G-11+b]],r[1]);if(v===0){p.rect(5,G-9+b,1,2,'#201822');p.rect(10,G-9+b,1,2,'#201822');p.rect(6,G-7+b,4,2,CATW);p.rect(7,G-7+b,2,1,'#e87080');}else{p.rect(7,G-11+b,2,4,r[1]);p.curve(8,G-4,12,G-3,12,G-9,r[2],2);}}}});

const DOGR=ramp('#b87840'),DOGW='#fff6e8';
CUSTOM.dog=Object.assign(animalFace('#b87840',(p,c,r,mood,o)=>{c.shape([[10,82],[15,62],[28,54],[50,54],[62,62],[67,82]],r,{sh:5});c.shape([[24,82],[28,64],[39,58],[50,64],[54,82]],ramp(DOGW),{sh:2,line:false});c.shape([[18,62],[38,68],[59,62],[59,67],[38,73],[18,67]],ramp('#4890d8'),{sh:1});c.dot(38,74,4,4,'#f8d048',{ink:'#7a5818'});
    const m=c.shape([[13,36],[17,20],[28,12],[48,12],[59,20],[63,36],[56,52],[46,60],[30,60],[20,52]],r,{sh:5});c.shape([[32,12,1],[36,28],[28,44],[30,60],[46,60],[48,44],[41,28],[44,12,1]],ramp(DOGW),{sh:2,line:false,in:m});for(const s of[-1,1])c.shape([[38+s*19,16],[38+s*27,18],[38+s*32,36],[38+s*28,50],[38+s*22,44],[38+s*20,30]],r,{sh:3,k:-1});
    petEye(p,27,35,5,5,'#6a3c20',mood,o);petEye(p,49,35,5,5,'#6a3c20',mood,o);if(o.talk||mood==='happy'||!mood){c.shape([[30,51],[46,51],[43,60],[38,o.talk?66:62],[33,60]],ramp('#e87080'),{sh:2,ink:'#5a2028'});}c.shape([[26,46],[32,42],[44,42],[50,46],[46,53],[38,51],[30,53]],ramp(DOGW),{sh:1});c.shape([[33,40],[43,40],[42,46],[38,48],[34,46]],ramp('#2e2430'),{sh:1});p.rect(35,41,3,1,'#a8a0b8');const t=mood==='sad'||mood==='worried'?-3:mood==='angry'?3:0;c.line([[23,27],[30,26+t]],r[1],{w:2});c.line([[46,26+t],[53,27]],r[1],{w:2});},['#b8d890','dots']),{
  ow(p,v,fr){const G=OW.G,b=fr?1:0,r=DOGR;if(v===1){sideLegs(p,[4,11,6,13],G-3,r,fr,2,DOGW);p.limb([[13,G-8],[16,G-11],[15,G-13]],1.2,.8,r);p.set(15,G-13,DOGW);p.ball(8.5,G-6+b,6,3.6,r);p.rect(4,G-4+b,7,2,DOGW);p.ball(3,G-10+b,3.8,3.4,r);p.rect(-2,G-9+b,3,2,DOGW);p.set(-2,G-10+b,'#201822');p.set(-1,G-10+b,'#201822');p.rect(4,G-12+b,3,5,r[1]);p.set(1,G-11+b,'#201822');p.set(1,G-10+b,'#201822');p.rect(3,G-6+b,4,1,'#4890d8');p.set(-1,G-7+b,'#e87080');}
    else{frontLegs(p,[4,9],G-3,r,fr,2,DOGW);p.ball(7.5,G-5+b,4.6,3.6,r);p.ball(7.5,G-10+b,4.6,4,r);p.rect(2,G-12+b,2,5,r[1]);p.rect(12,G-12+b,2,5,r[1]);if(v===0){p.rect(7,G-13+b,2,4,DOGW);p.rect(5,G-9+b,6,3,DOGW);p.rect(7,G-9+b,2,1,'#201822');p.set(5,G-11+b,'#201822');p.set(10,G-11+b,'#201822');p.set(5,G-10+b,'#201822');p.set(10,G-10+b,'#201822');p.rect(7,G-6+b,2,1,'#e87080');p.rect(5,G-5+b,6,1,'#4890d8');}else{p.limb([[8,G-5],[9,G-9]],1.2,.8,r);p.set(9,G-9,DOGW);}}}});

const PGN=ramp('#8c94ac'),PGH=ramp('#5c6484');
CUSTOM.pigeon=Object.assign(animalFace('#8c94ac',(p,c,r,mood,o)=>{c.shape([[4,82],[10,62],[24,50],[52,50],[66,62],[72,82]],r,{sh:5});c.shape([[22,48],[38,44],[54,48],[56,60],[38,68],[20,60]],['#2a6a68','#3a9a80','#58c0a0','#a878c8','#d0a0e0'],{sh:6,hi:4});const m=c.shape([[18,34],[20,18],[32,9],[46,10],[56,20],[58,34],[52,48],[38,52],[24,48]],PGH,{sh:5});
    petEye(p,28,30,5,5,'#f07838',mood,o);petEye(p,48,30,4,5,'#f07838',mood,o);c.shape([[34,34,1],[40,30],[46,34],[62,40,1],[48,43],[36,41]],ramp('#4a4a58'),{sh:2});c.shape([[33,34],[37,29],[44,30],[46,35],[39,36]],ramp('#f4f0ec'),{sh:1});if(o.talk)c.shape([[36,42],[48,44],[56,47,1],[44,49]],ramp('#4a4a58'),{sh:1});},['#c8c4d0','city']),{
  ow(p,v,fr){const G=OW.G,b=fr===1?1:0,L='#e87858';if(v===1){p.line(7,G-1,7,G,L);p.line(10,G-1,10,G,L);p.ball(8.5,G-4,4.4,2.8,PGN);p.rect(12,G-5,3,2,PGN[1]);p.set(14,G-4,PGH[1]);p.rect(8,G-5,4,1,PGH[2]);p.rect(8,G-3,3,1,PGH[2]);p.ball(4.5-b,G-7,2.2,2.2,PGH);p.rect(4-b,G-5,3,1,'#58b098');p.set(4-b,G-8,'#f07838');p.set(2-b,G-7,'#e8e4d8');p.set(1-b,G-6,'#4a4a58');}
    else{p.line(6,G-1,6,G,L);p.line(9,G-1,9,G,L);p.ball(7.5,G-4,3.8,3,PGN);p.ball(7.5,G-8+b,2.4,2.2,PGH);if(v===0){p.rect(6,G-6+b,4,1,'#58b098');p.set(6,G-8+b,'#f07838');p.set(9,G-8+b,'#f07838');p.set(7,G-7+b,'#e8e4d8');p.set(8,G-7+b,'#4a4a58');}else{p.rect(6,G-3,4,2,PGH[1]);}}}});

const FRG=ramp('#68b848');
CUSTOM.frog=Object.assign(animalFace('#68b848',(p,c,r,mood,o)=>{c.shape([[6,82],[10,64],[24,56],[52,56],[66,64],[70,82]],r,{sh:5});c.shape([[8,44],[14,28],[38,22],[62,28],[68,44],[60,58],[38,63],[16,58]],r,{sh:5});c.shape([[16,50],[38,48],[60,50],[54,61],[38,65],[22,61]],ramp('#e8f0a8'),{sh:2,line:false});for(const x of[22,54]){c.paint(c.blobs([[x,22,11,11]]),r,{sh:3});petEye(p,x,22,7,7,'#f8d048',mood,o);}
    if(o.talk){c.shape([[14,45],[38,47],[62,45],[54,57],[38,60],[22,57]],ramp('#a83848'),{sh:2});c.dot(38,56,9,3,'#f08890');}else c.line([[13,43],[20,48],[38,50],[56,48],[63,43]],inkOf(r),{w:2});p.set(34,37,r[0]);p.set(42,37,r[0]);c.dot(14,48,3,2,'#f0a080');c.dot(62,48,3,2,'#f0a080');for(const[x,y]of[[34,28],[42,31],[38,26]])c.dot(x,y,1.6,1.2,r[1]);},['#70c0c8','waves']),{
  ow(p,v,fr){const G=OW.G,u=fr?3:0,r=FRG;if(fr){p.line(3,G-1,5,G-4,r[1],2);p.line(12,G-1,10,G-4,r[1],2);}else{p.rect(1,G-1,4,2,r[1]);p.rect(11,G-1,4,2,r[1]);}
    p.ball(7.5,G-3-u,5,3.2,r);if(v!==2)p.rect(4,G-1-u,8,1,'#e8f0a8');if(v===1){p.ball(5,G-6-u,2,2,r);p.set(4,G-7-u,'#201822');p.set(4,G-6-u,'#f8d048');p.rect(2,G-3-u,4,1,r[0]);}else{for(const x of[4,11]){p.ball(x,G-6-u,1.8,1.8,r);if(v===0){p.set(x,G-6-u,'#201822');p.set(x,G-7-u,'#f8d048');}}if(v===0)p.rect(5,G-3-u,6,1,r[0]);}}});
for(const k of['pig','camel','auditor','mother','cat','dog','pigeon','frog'])CHARS[k]={custom:true};

// ═════════════ FROM BEHIND ═════════════
// The player in battle: over-the-shoulder view, cut off at the thighs, looking up and to the right.
/** Hats seen from behind. The skull is centred on 31,20 and about 13 wide each way. a, b, w as in HATS. */
const HATS_BACK={
cap(c,a,b){const m=c.shape([[17,25,1],[17,14],[23,6],[31,3],[39,5],[45,12],[46,23,1],[39,25],[36,20],[31,18],[26,20],[23,26]],a,{sh:4});c.line([[31,4],[24,12],[22,23]],a[1],{in:m});c.line([[31,4],[39,12],[41,22]],a[1],{in:m});c.shine([[20,14],[24,8],[29,6],[26,11],[22,17]],a,m,4);c.shape([[24,25,1],[27,23],[36,22],[40,24,1],[39,27,1],[31,26],[24,28,1]],a,{sh:1});c.dot(31,3,2.4,1.4,a[3],{ink:inkOf(a)});c.shape([[45,17],[53,18],[57,22],[52,24],[45,23]],a,{sh:1});},
capback(c,a,b){const m=c.shape([[17,24,1],[17,14],[23,6],[31,3],[39,5],[45,12],[46,23,1]],a,{sh:4});c.shape([[20,22],[31,19],[42,21],[45,29],[31,33],[17,30]],a,{sh:2});c.line([[20,28],[31,30],[43,27]],a[1]);c.shine([[20,14],[24,8],[29,6],[26,11],[22,17]],a,m,4);},
pith(c,a,b){const m=c.shape([[17,22,1],[17,13],[23,5],[31,2],[39,4],[45,12],[45,22,1]],a,{sh:4});for(const x of[24,31,38])c.line([[31,3],[x,10],[x+(x-31)*.25,19]],a[1],{in:m});c.dot(31,2,2.6,1.6,a[3],{ink:inkOf(a)});c.shape([[16,23,1],[16,17],[31,19],[46,16],[46,22,1],[31,24]],b,{sh:2});c.shape([[9,24],[17,20],[31,22],[45,19],[55,22],[53,28],[43,30],[31,32],[18,30]],a,{sh:2});},
straw(c,a,b){const m=c.shape([[18,20,1],[19,9],[25,3],[31,2],[38,3],[43,9],[44,19,1]],a,{sh:4});for(const y of[6,11])c.line([[20,y+1],[31,y],[43,y]],a[1],{in:m});for(const x of[23,28,34,39])c.line([[x,5],[x-1,15]],a[1],{in:m});c.shape([[17,21,1],[17,15],[31,17],[45,14],[45,20,1],[31,22]],b,{sh:2});c.shape([[32,19,1],[37,18,1],[38,29,1],[35,27],[32,30,1]],b,{sh:1});const k=c.shape([[5,24],[15,18],[31,20],[46,17],[59,21],[55,27],[44,29],[31,31],[17,30],[8,28]],a,{sh:3});for(const[x,y]of[[11,24],[19,26],[27,27],[36,27],[45,25],[52,23]])c.line([[x,y],[x+4,y]],a[1],{in:k});},
beanie(c,a,b){const m=c.shape([[17,20,1],[18,11],[24,4],[31,2],[38,4],[44,11],[45,20,1]],a,{sh:5});for(let i=0;i<5;i++)c.line([[20+i*5.5,19],[25+i*3,5]],a[1],{in:m});c.paint(c.blobs([[31,1,5,4.4]]),b,{sh:2});const k=c.shape([[16,25,1],[16,18],[31,17],[46,17],[47,24,1],[31,26]],b,{sh:2});for(let i=0;i<9;i++)c.line([[18+i*3.4,18],[18+i*3.4,25]],b[1],{in:k});},
paper(c,a,b,w){const m=c.shape([[16,22,1],[14,6,1],[21,12,1],[24,1,1],[29,10,1],[34,0,1],[38,10,1],[45,3,1],[46,21,1],[31,23]],a,{sh:4});c.line([[17,19],[31,20],[46,18]],a[1],{in:m});c.line([[30,11],[30,23]],a[0],{in:m});c.line([[31,14],[35,14]],'#fbf8f0');c.line([[24,2],[23,20]],a[1],{in:m});},
mushroom(c,a,b,w){const m=c.shape([[3,22],[8,9],[19,1],[31,-2],[44,1],[55,9],[59,22],[46,26],[31,27],[16,27]],a,{sh:5,hi:2});c.shape([[7,24],[18,23],[31,24],[45,22],[55,22],[46,28],[31,30],[16,29]],w,{sh:1});for(const[x,y,r]of[[18,9,4],[31,5,4.6],[44,10,3.6],[25,17,3],[38,17,3.6],[9,18,2.4],[52,17,2.4]])c.dot(x,y,r,r*.8,w[3],{in:m});},
boppers(c,a,b){for(const[x0,x1]of[[25,16],[37,47]]){c.line([[x0,9],[lerp(x0,x1,.3),1],[x1,-1]],inkOf(b),{w:2});c.paint(c.blobs([[x1,2,4.6]]),a,{sh:2});c.dot(x1-1.5,.6,1,1,'#ffffff');}c.shape([[17,18,1],[19,11],[31,7],[43,10],[45,17,1],[38,12],[31,11],[24,13]],b,{sh:1});},
veil(c,a,b){HATS_BACK.brimmed(c,a,b);const p=c.p,m=c.mask([[13,26],[11,36],[15,43],[31,46],[46,42],[50,34],[48,24],[31,28]]);for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=y*p.w+x;if(!m[i])continue;const e=!m[i+1]||!m[i-1]||!m[i+p.w];p.set(x,y,e?'#8a8478':(x+y)%3===0||(x-y+90)%3===0?'#fbf8ecd8':'#fbf8ec60');}},
brimmed(c,a,b){const m=c.shape([[18,20,1],[19,9],[25,3],[31,2],[38,3],[43,9],[44,19,1]],a,{sh:4});c.line([[25,4],[31,8],[37,4]],a[1],{in:m});c.shape([[17,21,1],[17,15],[31,17],[45,14],[45,20,1],[31,22]],b,{sh:2});c.shape([[5,24],[15,18],[31,20],[46,17],[59,21],[55,27],[44,29],[31,31],[17,30],[8,28]],a,{sh:3});},
swat(c,a,b){const m=c.shape([[15,34,1],[15,18],[21,6],[31,2],[41,5],[47,16],[48,32,1],[40,36],[31,37],[22,37]],a,{sh:5});c.shine([[19,17],[23,9],[29,5],[26,12],[22,20]],a,m,4);c.shape([[28,2,1],[34,2,1],[35,36,1],[27,36,1]],b,{in:m,sh:1});c.shape([[14,24,1],[31,26,1],[48,23,1],[48,27,1],[31,30,1],[14,28,1]],b,{in:m,sh:1});c.dot(31,28,2.4,1.8,'#c8ccd8',{ink:'#24222c'});},
hardhat(c,a,b){const m=c.shape([[16,21,1],[17,11],[23,4],[31,2],[39,4],[45,11],[46,20,1]],a,{sh:4});c.shape([[27,20,1],[27,8],[29,0],[33,0],[35,8],[35,20,1]],b,{sh:2});c.shine([[20,14],[23,8],[27,5],[25,11],[22,17]],a,m,4);c.shape([[12,24],[17,19],[31,20],[45,18],[52,20],[45,25],[31,27],[18,27]],a,{sh:2});},
courier(c,a,b){const m=c.shape([[10,12],[18,3],[31,1],[45,2],[53,11],[47,18,1],[31,19],[16,19,1]],a,{sh:4});c.shine([[17,9],[25,5],[33,4],[30,7],[21,12]],a,m,4);c.shape([[16,25,1],[16,17],[31,18],[46,16],[46,23,1],[31,26]],b,{sh:2});},
bottlecap(c,a,b){const m=c.shape([[21,14,1],[16,4,1],[22,7,1],[25,-1,1],[29,6,1],[33,-1,1],[37,6,1],[42,-1,1],[43,7,1],[48,4,1],[43,14,1],[31,16]],a,{sh:3});for(const x of[24,29,34,39])c.line([[x,8],[x,13]],a[1],{in:m});c.line([[22,6],[24,11]],a[4],{in:m});},
};
/** Hats that leave the side of the head free; under every other brim the tail has to start lower down */
const TAIL_HIGH=['cap','capback','beanie','paper','boppers','bottlecap','swat'];
/** The tail from behind, beside the near shoulder: thin at the tie, thick after it, the tip flicked away from her. Nothing of it left of x=2, or its dark edge is cut off */
function backTail(c,S){const h=S.hairR,b=S.bandR,low=S.hat&&!S.mask&&!TAIL_HIGH.includes(S.hat),at=y=>low?28+(y-20)*.83:y,q=l=>l.map(([x,y,s])=>[x,at(y),s]),
    m=c.shape(q([[20,20],[16,20],[12,15],[7,15],[3,22],[2.5,34],[4,46],[2,61,1],[8,60],[12,54],[14.5,44],[13.5,35],[14,30],[16,28],[20,28]]),h,{sh:3});
  strands(c,h,m,[q([[15,23],[8,24],[6,34],[7,47],[5,57]]),q([[15,26],[11,30],[10,42],[9,54]])]);c.shine(q([[11,18],[7,18],[4,25],[4,35],[7,26]]),h,m);
  const k=mixHex(b[2],b[1],.35),t=low?27:18;c.shape([[15,t],[18,t],[19,t+5],[18,t+11],[15,t+12],[14,t+6]],[b[0],b[1],k,b[2],b[3]],{sh:1,hi:1});for(const y of[3,6,9])c.line([[15,t+y+.4],[18,t+y]],b[1]);}
/** The wearer's back, clothes included */
function backFigure(p,S){
  const D=4/* headroom for tall hats */,c=new Cel(p,1,0,D),r=S.topR,r2=S.top2R,br=S.bottomR,sk=S.skinP,h=S.hairR,sl=S.sleeveR,top=S.top,ext=S.extra.map(e=>Array.isArray(e)?e:[e]),has=k=>ext.find(e=>e[0]===k);
  const long=top==='coat'||top==='robe'||top==='raincoat'||top==='poncho',cutA=S.sleeve==='short'?.5:S.sleeve==='none'?0:1;
  const sB=[19,39],eB=[12,48],hB=[13,57],sF=[43,38],eF=[52,43],hF=[56,33];                       // near-left arm hangs, far-right arm is up and ready
  // things held in the raised hand
  if(has('net')){c.line([[58,45],[51,12]],'#a87848',{w:2});c.dot(50,7,8,7,'#d0e8f4e0',{ink:'#3a80b8'});for(const l of[[[44,7],[52,1]],[[45,11],[56,4]],[[49,13],[57,8]],[[46,3],[54,12]],[[52,1],[57,6]]])c.line(l,'#ffffff');}
  if(has('rake')){c.line([[60,48],[50,8]],'#a87848',{w:2});c.line([[42,10],[58,5]],'#6a7288',{w:2});for(let i=0;i<5;i++)c.line([[42+i*4,10-i*1.2],[41+i*4,3-i*1.2]],'#b8c0d0',{w:2});}
  if(has('magnifier')){c.paint(c.tube([[56,33],[54,25]],1.8),ramp('#7a4a28'),{sh:1});c.dot(52,16,8,8,'#c8ecf8',{ink:'#6a4818'});p.ring(52,16+D,8,8,'#e8b038',2);c.line([[48,15],[51,11]],'#ffffff',{w:2});}
  // far arm
  const arm=(a,e,q)=>{const mid=[lerp(a[0],e[0],.75),lerp(a[1],e[1],.75)];if(cutA<1)c.paint(c.tube([a,e,q],3.4,2.8),sk,{sh:1});if(cutA>0)c.paint(c.tube(cutA<1?[a,mid]:[a,e,[lerp(e[0],q[0],.72),lerp(e[1],q[1],.72)]],4.4,cutA<1?4.4:3.6),sl,{sh:2});
    if(top==='uniform'&&cutA===1){const u=[lerp(e[0],q[0],.6),lerp(e[1],q[1],.6)];c.line([[u[0]-3,u[1]],[u[0]+3,u[1]]],r2[3],{w:2});}if(top==='bomber'){const u=[lerp(a[0],e[0],.7),lerp(a[1],e[1],.7)];c.line([[u[0]-3,u[1]-1],[u[0]+3,u[1]+1]],r2[3],{w:2});}if(top==='stripes')for(const t of[.25,.75]){const u=[lerp(a[0],e[0],t),lerp(a[1],e[1],t)];c.line([[u[0]-3,u[1]-1],[u[0]+3,u[1]+1]],r2[2],{w:2});}
    c.paint(c.blobs([[q[0],q[1],3.4,3.4]]),S.gloveR||sk,{sh:1});};
  arm(sF,eF,hF);
  if(has('jar')){c.shape([[48,18,1],[61,18,1],[62,22],[62,33,1],[47,33,1],[47,22]],['#6a98a8','#98ccd4','#d0f0f4','#ffffff','#ffffff'],{sh:2});c.shape([[48,13,1],[61,13,1],[61,18,1],[48,18,1]],ramp('#d84838'),{sh:1});p.ball(55,28+D,3.6,2.6,ramp('#58a848'));c.line([[50,21],[50,29]],'#ffffff');c.paint(c.blobs([[55,35,4,2.6]]),sk,{sh:1});}
  // legs
  if(!long||top==='raincoat'||top==='coat'||top==='poncho')for(const[x,k]of[[25,0],[37,-1]]){const m=c.shape([[x-7,52,1],[x+6,52,1],[x+6,70,1],[x-6,70,1]],br,{sh:3,k});if(S.bottom==='pjs')for(const i of[-4,0,4])c.line([[x+i,52],[x+i,66]],br[4],{in:m});if(S.cargo){c.shape([[x-6,59,1],[x-1,59,1],[x-1,66,1],[x-6,66,1]],br,{sh:1});}else if(S.bottom!=='pjs')c.shape([[x-4,56,1],[x+3,56,1],[x+3,61],[x,62],[x-4,61]],br,{sh:0,in:m});}
  // torso
  const T=[[17,41],[19,36],[31,33],[43,35],[45,41],[43,50],[43,57,1],[31,58],[19,57,1],[19,50]],bare=top==='bare'||top==='tank';let m;
  if(long){const g=top==='robe'?5:top==='poncho'?6:3;m=c.shape(top==='poncho'?[[18,38],[31,33],[44,37],[50,48],[52,58,1],[42,61],[31,63],[20,62],[10,59,1],[13,48]]:[[17,41],[19,36],[31,33],[43,35],[45,41],[43,50],[44+g,top==='raincoat'?62:70,1],[31,top==='raincoat'?63:70],[18-g,top==='raincoat'?62:70,1],[19,50]],r,{sh:4});}
  else m=c.shape(T,bare?sk:top==='overalls'?r:r,{sh:4});
  const col=(k,w=1)=>c.shape([[22,36],[24,32],[31,31],[39,32],[41,35],[31,38]],k,{sh:w});
  switch(top){
    case'jacket':c.shape([[18,54,1],[31,55],[44,54,1],[44,58,1],[31,59],[18,58,1]],r2,{sh:1});c.line([[22,41],[24,52]],r[1],{in:m});c.line([[40,41],[39,52]],r[1],{in:m});if(!has('backpack')&&!has('guitar')){c.dot(31,46,5,5,'#fbf4e8',{in:m});c.dot(31,47,3.4,3.4,'#2a2030');c.line([[31,44],[31,50]],'#e8402f');}col(r);break;
    case'bomber':c.shape([[18,54,1],[31,55],[44,54,1],[44,58,1],[31,59],[18,58,1]],r2,{sh:1});c.shape([[17,40,1],[31,45,1],[45,39,1],[45,43,1],[31,49,1],[17,44,1]],r2,{in:m,sh:0,line:false});col(r2);break;
    case'vest':c.shape([[19,55,1],[31,56],[43,55,1],[43,58,1],[31,59],[19,58,1]],r,{sh:1});c.shape([[23,46,1],[39,46,1],[39,54,1],[23,54,1]],r,{sh:2});c.line([[23,48],[39,48]],r[1]);c.line([[21,38],[24,44],[38,44],[41,38]],r[1],{in:m});col(S.innerR);break;
    case'coat':c.line([[31,54],[31,69]],r[0],{in:m});c.shape([[18,50,1],[31,51],[44,50,1],[44,53,1],[31,54],[18,53,1]],ramp(S.beltC||r2[1]),{sh:1});c.dot(31,52,1.6,1.4,'#f0c850');c.shape([[18,37,1],[31,40,1],[44,36,1],[43,42],[31,45],[19,43]],r,{sh:1});col(r);break;
    case'stripes':for(let y=39;y<58;y+=6)c.shape([[10,y,1],[31,y+1,1],[52,y,1],[52,y+3,1],[31,y+4,1],[10,y+3,1]],r2,{in:m,line:false,sh:3});col(r2);break;
    case'poncho':for(const y of[43,52])c.shape([[6,y+2,1],[31,y+6,1],[56,y+1,1],[56,y+4,1],[31,y+9,1],[6,y+5,1]],r2,{in:m,line:false,sh:3});for(let i=0;i<7;i++)c.shape([[13+i*5.4,53+Math.sin((i+.5)/7*3.14)*3,1],[15+i*5.4,50+Math.sin((i+.5)/7*3.14)*3,1],[17+i*5.4,53+Math.sin((i+.5)/7*3.14)*3,1]],['#fbf0d8','#fbf0d8','#fbf0d8','#fbf0d8','#fbf0d8'],{line:false,in:m});for(let x=12;x<51;x+=3)c.line([[x,60],[x,63]],r[1]);col(r2);break;
    case'uniform':c.shape([[18,51,1],[31,52],[44,51,1],[44,54,1],[31,55],[18,54,1]],ramp(S.beltC||'#2a2430'),{sh:1});c.line([[31,37],[31,51]],r[1],{in:m});for(const x of[20,42])c.shape([[x-4,36,1],[x+4,36,1],[x+4,39,1],[x-4,39,1]],r2,{sh:0});col(r2);break;
    case'robe':c.line([[24,54],[20,69]],r[1],{in:m});c.line([[31,54],[31,69]],r[1],{in:m});c.line([[38,54],[42,69]],r[1],{in:m});c.shape([[18,51,1],[31,52],[44,51,1],[44,54,1],[31,55],[18,54,1]],ramp(S.beltC||r2[1]),{sh:1});{const k=c.shape([[14,43],[17,36],[31,31],[45,35],[48,42],[40,45],[31,47],[21,46]],r2,{sh:2});for(const[x,y]of[[19,41],[26,43],[33,43],[41,41],[24,38],[38,37]])c.line([[x,y],[x,y+2]],'#2a2430',{in:k});}break;
    case'raincoat':c.line([[17,58],[31,59],[46,58]],r[1],{in:m});c.shape([[20,37],[22,32],[31,30],[41,31],[43,36],[37,43],[31,45],[25,43]],r,{sh:2});c.line([[24,36],[31,34],[39,35]],r[0]);break;
    case'hoodie':c.shape([[20,37],[22,32],[31,30],[41,31],[43,36],[37,43],[31,45],[25,43]],r,{sh:2});break;
    default:if(!bare)col(r);
  }
  if(S.waders&&!long){c.shape([[21,45,1],[41,45,1],[43,50],[44,58,1],[31,59],[18,58,1],[19,50]],br,{sh:3});for(const x of[25,37])c.line([[x,35],[x,45]],br[1],{w:2});}
  if(top!=='poncho')arm(sB,eB,hB);else c.paint(c.blobs([[14,61,3.2]]),sk,{sh:1});
  // what is worn on the back
  const bp=has('backpack')||has('pack');
  if(bp){const a=ramp(bp[1]||'#e0a83c'),d=ramp(bp[0]==='pack'?bp[1]:bp[2]||'#7a4a28');const q=c.shape([[20,40],[22,36],[31,35],[40,36],[42,40],[43,54],[40,58],[31,59],[22,58],[19,54]],a,{sh:3});c.shape([[20,38],[31,36],[42,38],[42,46],[31,49],[20,46]],a,{sh:2});c.line([[23,40],[28,38]],a[4]);c.shape([[24,50,1],[38,50,1],[38,56],[31,57],[24,56]],a,{sh:2});for(const x of[25,36])c.shape([[x-1,38,1],[x+1,38,1],[x+1,50,1],[x-1,50,1]],d,{sh:0});for(const x of[25,36])c.dot(x,47,1.4,1.4,'#f8e080',{ink:d[0]});c.line([[28,36],[28,33],[34,33],[34,36]],d[1]);if(bp[0]==='pack')c.paint(c.tube([[15,34],[47,34]],4),ramp(bp[2]),{sh:2});}
  const gt=has('guitar');if(gt){const a=ramp(gt[1]);c.line([[19,37],[43,52]],'#3a2a3a',{w:2});c.paint(c.tube([[33,42],[50,18]],1.8),ramp('#6a4028'),{sh:1});c.shape([[48,18],[51,10,1],[57,13,1],[54,21]],ramp('#4a2c20'),{sh:1});c.paint(c.blobs([[26,52,9.5,8.5],[32,43,6.6,6.2]]),a,{sh:3});c.line([[22,47],[25,45]],a[4]);c.line([[26,60],[36,40]],a[1]);}
  // head: neck, skull, a sliver of cheek and the ear on the far side
  c.paint(c.tube([[31,36],[31,30]],4.4),sk,{sh:2,k:-1});
  c.shape([[43,22],[47,20],[49,24],[47,29],[43,29]],sk,{sh:1});c.line([[46,23],[46,26]],sk[0]);
  if(S.mask){const a=S.maskR,b=S.mask2R,q=c.shape([[17,20],[20,9],[31,4],[42,8],[46,19],[44,29],[38,34],[31,35],[23,34],[18,29]],a,{sh:5});c.shine([[20,17],[23,10],[29,7],[26,13],[22,20]],a,q,4);c.shape([[27,8,1],[35,8,1],[36,33,1],[26,33,1]],b,{in:q,sh:2});c.line([[31,9],[31,33]],'#1c1424');for(let y=11;y<31;y+=5){c.line([[28,y],[34,y+3]],'#fffaf0');c.line([[34,y],[28,y+3]],'#fffaf0');}c.shape([[27,31,1],[21,33],[17,42,1],[23,40],[28,34]],b,{sh:1});c.shape([[34,31,1],[39,34],[41,43,1],[36,40],[33,34]],b,{sh:1});if(S.hairStyle==='sidetail')backTail(c,S);return;}
  if(S.hairStyle==='sidetail'){ // drawn back tight over the ear, so the neck shows, and off to the side
    const m=c.shape([[17,25],[16,15],[22,6],[31,3],[40,5],[46,13],[47,23],[46,31,1],[43,28],[39,30],[33,31],[26,31],[20,33]],h,{sh:4});c.shine([[20,16],[24,9],[31,6],[37,7],[29,10],[23,17]],h,m);
    strands(c,h,m,[[[33,5],[27,14],[19,26]],[[40,8],[34,18],[21,29]],[[45,16],[38,25],[24,31]]]);backTail(c,S);}
  else{const m2=c.shape([[17,24],[17,14],[23,6],[31,4],[39,6],[45,13],[46,23],[44,30,1],[41,28],[40,35,1],[36,31],[33,37,1],[29,32],[25,36,1],[23,31],[18,34,1]],h,{sh:4});c.shine([[20,16],[24,9],[31,7],[36,8],[29,11],[23,17]],h,m2);strands(c,h,m2,[[[31,8],[29,18],[28,30]],[[38,10],[39,20],[37,30]],[[24,11],[21,20],[22,31]]]);
  if(!S.hat){const t=c.shape([[27,8],[24,1,1],[31,4],[36,-1,1],[37,6],[43,4,1],[41,11],[33,12]],h,{sh:1});c.line([[29,5],[31,9]],h[1],{in:t});}}
  if(S.hat)(HATS_BACK[S.hat]||HATS_BACK.brimmed)(c,S.hatR,S.hat2R,S.hat3R);
  if(S.antennae)for(const[x0,x1]of[[25,17],[38,46]]){c.line([[x0,5],[lerp(x0,x1,.5),0],[x1,1]],'#2a2030',{w:2});c.dot(x1,1,1.6,1.6,'#e87828',{ink:'#2a2030'});}
}
/** 64×70, feet end cut off flat at the bottom edge */
function backCanvas(id,o={}){const p=new Px(64,70);if(CUSTOM[id]){const im=owSprite(id,'up',0,{}),q=makeCanvas(64,64),g=q.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,8,OW.G+2-32,32,32,0,0,64,64);return q;}backFigure(p,specOf(id,o.gear,o.who));return p.canvas();}

// ═════════════ NET SWING ═════════════
/** One frame (k 0–13) of the net swing: body with one free arm, net on its arc, and a white sweep behind it. Feet centre at 36,62 of 72×72. */
function swingSprite(id,dir,k,o){
  if(dir==='right')return memo('s|'+lookKey(id,o)+'|right'+k,()=>flipCanvas(swingSprite(id,'left',k,o)));
  return memo('s|'+lookKey(id,o)+'|'+dir+k,()=>{
    const S0=specOf(id,o.gear,o.who),S=Object.assign({},S0,{extra:S0.extra.filter(e=>!['net','jar','magnifier','rake'].includes(Array.isArray(e)?e[0]:e))});
    const v=VIEW[dir],body=new Px(OW.W,OW.H),t=clamp((k-1)/8,0,1),e=1-(1-t)**2.2,A={down:[-50,140],left:[-40,-212],up:[30,-150]}[dir],ang=u=>(A[0]+(A[1]-A[0])*u)*Math.PI/180,a=ang(e);
    const q=owPerson(body,S,v,k<9?1:0,{oneArm:v!==1});owLine(body,S,v);
    const n=new Px(72,72),dx=28,dy=60-OW.G,sx=dx+(v===1?8:12),sy=dy+q.ty+2,at=(r,b=a)=>[sx+Math.cos(b)*r,sy+Math.sin(b)*r],sg=Math.sign(A[1]-A[0]);
    // bag of the net trails behind the hoop
    const h=at(19),lag=.34*(1-Math.abs(e-.5)*.8),bag=at(17,a-sg*lag*1.35);
    n.limb([h,[(h[0]+bag[0])/2,(h[1]+bag[1])/2],bag],4,1.4,['#7fa8bc','#b4d4e0','#dceef4','#f4fbff','#ffffff']);
    n.each&&0;for(let y=0;y<72;y++)for(let x=0;x<72;x++)if((n.get(x,y)>>>24)&&(x+y)%3===0)n.set(x,y,'#9cc4d4');
    n.ring(h[0],h[1],4.4,4.4,'#3a80c0');
    const g0=at(6),g1=at(15);n.line(g0[0],g0[1],g1[0],g1[1],'#c08a50',1);n.line(g0[0],g0[1]+1,g1[0],g1[1]+1,'#8a5a30',1);
    const hd=at(6),el=at(3);n.limb([[sx,sy],el,at(5)],1.3,1.1,S.sleeveR);n.rect(Math.round(hd[0]),Math.round(hd[1]),2,2,(S.gloveR||S.skinR)[3]);
    n.outline();
    // white sweep
    const w=new Px(72,72),span=Math.min(.55,e)*(k>10?(14-k)/5:1);if(k>1)for(let i=0;i<70;i++){const u=i/70,b=ang(e-span*u-.03),wd=(1-u)*6;for(let r=0;r<=wd;r+=.5){const z=at(21.5-r*.95,b);w.set(Math.round(z[0]),Math.round(z[1]),u<.35?'#ffffffd8':u<.7?'#ffffff90':'#ffffff48');}}
    const c=makeCanvas(72,72),g=c.getContext('2d'),put=()=>{g.drawImage(w.canvas(),0,0);g.drawImage(n.canvas(),0,0);};
    if(v===2)put();g.drawImage(body.canvas(),dx-OW.X,dy);if(v!==2)put();return c;});}

// ═════════════ HOLDING THE CRUMB ROD ═════════════
/** Where the stick points per direction (degrees; the picture's own axes) for k: 0 drawn back, 1 out over the water, 2 pulled up, 3 held to the left (or up), 4 to the right (or down). Right is left, flipped. */
const ROD={down:[-62,64,-74,158,18],left:[-48,-158,-112,-88,148],up:[52,-72,-100,-152,-24]},ROD_LEN=19,ROD_WAY={down:[0,1],left:[-1,0],right:[-1,0],up:[0,-1]};
/** bend: how many pixels the string pulls the tip toward the water */
const rodPose=(dir,k,bend=0)=>{const v=VIEW[dir],a=ROD[dir==='right'?'left':dir][k]*Math.PI/180,dx=28,dy=60-OW.G,sx=dx+(v===1?7:12),sy=dy+OW.G-9,[wx,wy]=ROD_WAY[dir];return{v,a,dx,dy,sx,sy,at:r=>{const q=bend*Math.pow(clamp((r-6)/(ROD_LEN-6),0,1),2),s=1-q*.012;return[sx+Math.cos(a)*r*s+wx*q,sy+Math.sin(a)*r*s+wy*q];}};};
/** Somebody with the rod in one hand. Feet centre at 36,62 of 72×72, like the net swing. The line itself is drawn by world/fishing.js, from rodTip(). */
function rodSprite(id,dir,k,o){
  const bend=o.bend||0,key='r|'+lookKey(id,o)+'|'+dir+k+(bend?'b'+bend:'');if(dir==='right')return memo(key,()=>flipCanvas(rodSprite(id,'left',k,o)));
  return memo(key,()=>{
    const S0=specOf(id,o.gear,o.who),S=Object.assign({},S0,{extra:S0.extra.filter(e=>!['net','jar','magnifier','rake','rod'].includes(Array.isArray(e)?e[0]:e))}),q=rodPose(dir,k,bend),body=new Px(OW.W,OW.H);
    owPerson(body,S,q.v,0,{oneArm:q.v!==1});owLine(body,S,q.v);
    const n=new Px(72,72),a=q.at(3),b=q.at(ROD_LEN),m=q.at(ROD_LEN*.55);n.line(a[0],a[1],m[0],m[1],'#8a5a30',2);if(bend){const u=q.at(ROD_LEN*.8);n.line(m[0],m[1],u[0],u[1],'#b88448',1);n.line(u[0],u[1],b[0],b[1],'#b88448',1);}else n.line(m[0],m[1],b[0],b[1],'#b88448',1);n.line(a[0],a[1],m[0],m[1],'#c08a50',1);
    n.limb([[q.sx,q.sy],q.at(2.5),q.at(5)],1.3,1.1,S.sleeveR);const h=q.at(5.5);n.rect(Math.round(h[0]),Math.round(h[1]),2,2,(S.gloveR||S.skinR)[3]);n.outline();
    const c=makeCanvas(72,72),g=c.getContext('2d');if(q.v===2)g.drawImage(n.canvas(),0,0);g.drawImage(body.canvas(),q.dx-OW.X,q.dy);if(q.v!==2)g.drawImage(n.canvas(),0,0);return c;});}

// ═════════════ PUBLIC API ═════════════
const _cache=new Map(),VIEW={down:0,left:1,right:1,up:2};
const memo=(k,fn)=>{let c=_cache.get(k);if(!c){if(_cache.size>4000)_cache.clear();c=fn();_cache.set(k,c);}return c;};
function flipCanvas(c){const q=makeCanvas(c.width,c.height),g=q.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return q;}
const lookKey=(id,o)=>id==='player'?whoIs(o&&o.who)+':'+gearKey(o&&o.gear):CHARS[id]&&CHARS[id].girl?id+'.'+whoIs(o&&o.who):id;
/** Overworld canvas for one pose. OW.X+8 is the feet centre, OW.G+2 the ground. */
function owSprite(id,dir,fr,o){
  const run=o.run&&fr?1:0,shut=!!o.shut;
  return memo('o|'+lookKey(id,o)+'|'+dir+fr+(run?'r':'')+(shut?'z':''),()=>{
    const c=CUSTOM[id],p=new Px(OW.W,OW.H);
    if(c&&c.ow){p.at(OW.X,0);c.ow(p,VIEW[dir],fr);p.at(0,0);if(!c.noOutline)p.outline();}
    else{const S=specOf(id,o.gear,o.who);owPerson(p,shut?Object.assign({},S,{shut}):S,VIEW[dir],fr,{run});owLine(p,S,VIEW[dir]);}
    const im=p.canvas();return dir==='right'?flipCanvas(im):im;});}
return{whoIs,
  /** What each piece of gear looks like when worn; chapters may add to these. */
  looks:{hat:HATS_BY_GEAR,jacket:TOPS_BY_GEAR,pants:PANTS_BY_GEAR,tool:TOOLS_BY_GEAR},
  draw(g,id,x,y,dir='down',fr=0,o={}){
    x=Math.round(x*2)/2;y=Math.round(y*2)/2;const c=CUSTOM[id];
    if(o.swing>0&&!(c&&c.ow)){const k=clamp(14-o.swing,0,13);const im=swingSprite(id,dir,k,o);g.drawImage(im,x-im.width/2,y-im.height+10);return;}
    if(c&&c.glow)c.glow(g,x,y,o.t||0);
    const lift=c&&c.float?Math.round(Math.sin((o.t||0)*.05)*2)/2-1:0;
    g.drawImage(owSprite(id,dir,fr,o),x-OW.W/2,y-OW.G-2+lift);},
  /** With the crumb rod out: k 0 drawn back, 1 over the water, 2 pulling, 3 and 4 held to one side, o.bend: how far the tip is pulled down. x,y = feet, as in draw() */
  rod(g,id,x,y,dir,k,o={}){const im=rodSprite(id,dir,k,o);g.drawImage(im,Math.round(x*2)/2-im.width/2,Math.round(y*2)/2-im.height+10);},
  /** The end of the stick, seen from the feet */
  rodTip(dir,k,bend=0){const[x,y]=rodPose(dir,k,bend).at(ROD_LEN);return[(x-36)*(dir==='right'?-1:1),y-62];},
  portrait(id,o={}){return memo('p|'+lookKey(id,o)+'|'+(o.mood||'')+(o.talk?'t':'')+(o.blink?'b':''),()=>portraitCanvas(id,o));},
  battler(id,o={}){return memo('b|'+lookKey(id,o),()=>battlerCanvas(id,o));},
  battlerBack(id='player',o={}){return memo('k|'+lookKey(id,o),()=>backCanvas(id,o));},
  /** The hero in full, in these clothes. gear.who picks one of the two; otherwise it is the one you are */
  preview(gear){return memo('w|'+whoIs(gear&&gear.who)+':'+gearKey(gear),()=>previewCanvas(gear));},
  /** The hero in full, moving: o:{who,gear,pose,face}. 96×96, feet at 48,94 */
  standing(o={}){return memo('s|'+lookKey('player',o)+'|'+(o.pose||'')+'|'+(o.face||''),()=>standingCanvas(o));},
  /** Whether this id has art of its own */
  has:id=>!!CHARS[id],
  _cache,
};
})();

// ═════════════ THE CAST ═════════════
// skin · hair · hairStyle · hat(hatC,hatC2,hatC3) · top(topC,topC2,innerC,sleeve,sleeveC) · bottom(bottomC) · shoes/boots
// build: kid slim normal tall wide round huge old     glasses: square round small shades     beard: full long curly stache bigstache goatee stubble
// eyes: alien sleepy sharp round old lash     backdrop: [colour, motif]     pose: battler stance
{
const P=(id,d)=>defChar(id,d);

// ── you and your friend ──
P('player',{skin:'#f6c8a0',hair:'#7a4424',hairStyle:'messy',shoes:'#d8402f',shoesC2:'#fff',eyeC:'#7a4a28',backdrop:['#f0785a','burst'],pose:'player',
  girl:{skin:'#ecb68c',hair:'#383a66',hairStyle:'sidetail',brow:'thin',bandC:'#f8c838',shoes:'#ece6dc',eyeC:'#3a8058',face:'heart',backdrop:['#48a0c8','burst']}});
P('player_kid',{skin:'#f6c8a0',hair:'#7a4424',hairStyle:'messy',hat:'cap',hatC:'#e03c30',hatC2:'#f0a424',top:'stripes',topC:'#fbf4e4',topC2:'#e05040',sleeve:'short',bottom:'shorts',bottomC:'#3f6cc0',shoes:'#d8402f',build:'kid',eyeC:'#7a4a28',extra:[['jar']],backdrop:['#5868b8','stars'],pose:'kid',
  girl:{skin:'#ecb68c',hair:'#383a66',hairStyle:'sidetail',brow:'thin',bandC:'#f8c838',shoes:'#d8402f',eyeC:'#3a8058'}});
P('jesse',{skin:'#c88a5c',hair:'#2c2438',hairStyle:'under',streak:'#28c0b0',top:'hoodie',topC:'#2c9c94',topC2:'#f0b040',bottomC:'#3a3448',shoes:'#f0b040',eyeC:'#3a6a50',eyes:'sharp',extra:[['earring','#f8d048']],backdrop:['#38a890','leaves'],pose:'pockets'});
P('jesse_kid',{skin:'#c88a5c',hair:'#2c2438',hairStyle:'bowl',top:'tee',topC:'#2cb0a4',print:'#f8d048',sleeve:'short',bottom:'shorts',bottomC:'#6a4a8a',shoes:'#f0b040',build:'kid',eyeC:'#3a6a50',plaster:true,backdrop:['#5868b8','stars'],pose:'kid'});

// ── Mosswick ──
P('doctor',{skin:'#ead0b0',hair:'#4a4654',hairStyle:'side',glasses:'square',glassesC:'#16121c',top:'coat',topC:'#f2f4f8',innerC:'#a8d0e8',tieC:'#c83a5a',tieWrong:true,bottomC:'#4a5068',shoes:'#3a2c30',extra:[['stetho']],build:'tall',backdrop:['#78b8d0','hex'],pose:'clasp'});
P('doc',{skin:'#ccd2b4',hair:'#4a4654',hairStyle:'side',eyes:'alien',eyeDark:'#1c1830',top:'coat',topC:'#f2f4f8',innerC:'#2c3f80',tieC:'#f0c040',courier:true,bottomC:'#2c3f80',shoes:'#3a2c30',build:'tall',backdrop:['#4858a0','stars'],pose:'clasp'});
P('doctor_human',{skin:'#f2ceae',hair:'#4a4654',hairStyle:'side',eyeC:'#3a78d8',top:'coat',topC:'#f2f4f8',innerC:'#dce4ec',tieC:'#6a7a98',bottomC:'#5a6070',shoes:'#3a3438',build:'tall',backdrop:['#c4ccd4','plain'],pose:'clasp'});
P('nurse',{skin:'#a86c48',hair:'#3a2830',hairStyle:'bun',greying:true,hat:'nurse',hatC:'#fbfbf8',hatC2:'#3a9c78',top:'dress',topC:'#6cc4b4',topC2:'#fbfbf8',bottom:'skirt',bottomC:'#6cc4b4',sleeve:'short',shoes:'#f4f4f0',eyes:'dry',lash:true,eyeC:'#5a3420',extra:[['cup']],backdrop:['#8ad0b8','hex'],pose:'hip'});
P('pip',{skin:'#fcd4b4',hair:'#f08030',hairStyle:'messy',hat:'straw',hatC:'#f4d470',hatC2:'#48a048',top:'tee',topC:'#5cb848',print:'#e84838',sleeve:'short',bottom:'shorts',bottomC:'#4a70c0',shoes:'#e85848',build:'kid',freckles:true,eyes:'round',eyeC:'#3a8a40',grin:true,extra:[['net']],backdrop:['#f8c840','burst'],pose:'kid'});
P('margo',{skin:'#eeb48c',hair:'#b04a24',hairStyle:'braids',hat:'feather',hatC:'#4f8a48',hatC2:'#7a4a28',hatC3:'#f8d048',top:'plaid',topC:'#d8503c',topC2:'#7a2a30',bottom:'shorts',bottomC:'#a88850',shoes:'#7a4826',boots:true,build:'wide',freckles:true,eyeC:'#3a7a48',grin:true,age:1,extra:[['pack','#5a9050','#e0a040']],backdrop:['#5aa858','leaves'],pose:'hip'});
P('jessekin',{skin:'#c88a5c',hair:'#4a3a48',hairStyle:'waves',top:'sweater',topC:'#c05a70',topC2:'#f0d8b0',bottomC:'#5a5070',shoes:'#6a4a3a',lash:true,age:1,backdrop:['#e0a878','plain']});
P('pettibone',{skin:'#f6d8c0',hair:'#c8c4c8',hairStyle:'balding',beard:'stache',glasses:'small',glassesC:'#c89838',top:'suit',topC:'#8a6a44',tieC:'#5a8a58',bottomC:'#6a5038',shoes:'#4a3024',build:'old',age:2,eyeC:'#4a6a88',extra:[['bowtie','#48985c']],backdrop:['#c8a068','frame'],pose:'ledger'});

// ── ponds ──
P('clyde',{skin:'#8a5636',hair:'#ece8e4',hairStyle:'buzz',beard:'full',beardC:'#f4f0ec',hat:'captain',hatC:'#2c4a80',hatC2:'#f0c040',hatC3:'#f8f6ee',top:'vest',topC:'#2f5a98',innerC:'#f4f0e4',sleeveC:'#f4f0e4',bottomC:'#6a5a48',shoes:'#4a3428',boots:true,build:'wide',eyes:'sleepy',age:2,eyeC:'#4a2c1c',extra:[['oar']],backdrop:['#58a8d0','waves'],pose:'staff'});
P('barb',{skin:'#7a4a30',hair:'#34242c',hairStyle:'afro',hat2:'headband',hat2C:'#f8c838',top:'dress',topC:'#e85a88',topC2:'#fbe0a0',dots:true,bottom:'skirt',bottomC:'#e85a88',sleeve:'short',shoes:'#f8c838',build:'round',lash:true,lips:'#d8304c',eyeC:'#4a2c1c',grin:true,age:1,extra:[['pearls'],['earring','#f8d048']],backdrop:['#f8a8b8','dots'],pose:'hip'});
P('sal',{skin:'#f6bc98',hair:'#e0a040',hairStyle:'curly',beard:'curly',hat:'paper',hatC:'#f8d440',hatC2:'#e04838',hatC3:'#4890e0',top:'tank',topC:'#f4f0e4',sleeve:'none',bottom:'shorts',bottomC:'#38a0a8',shoes:'#e87848',build:'round',blush:'#f08878',eyeC:'#3a78b0',extra:[['cape','#a03878','#f8f0e0']],backdrop:['#4aa8a0','waves'],pose:'royal'});
P('tomi',{skin:'#f0c090',hair:'#282430',hairStyle:'bowl',hat:'scout',hatC:'#b08848',hatC2:'#7a4a28',top:'shirt',topC:'#c8b078',bottom:'shorts',bottomC:'#6a7a40',sleeve:'short',shoes:'#6a4028',build:'kid',eyes:'sharp',eyeC:'#3a2820',sash:'#4a9048',extra:[['kerchief','#e04838']],backdrop:['#a8c860','leaves'],pose:'salute'});

// ── the Hollow ──
P('iris',{skin:'#fce0cc',hair:'#a898d0',hairStyle:'long',hat:'mushroom',hatC:'#d8404c',hatC2:'#f8c8c0',hatC3:'#fbf4e8',top:'coat',topC:'#5a7a5c',innerC:'#f0e4c8',coatOpen:true,bottom:'skirt',bottomC:'#7a5a78',shoes:'#6a4a3a',freckles:true,eyes:'round',eyeC:'#7a58b0',lash:true,build:'slim',backdrop:['#9a78c0','spores'],pose:'soft'});
P('spore1',{skin:'#ecc4a0',hair:'#6a5040',hairStyle:'bob',hat:'mushroom',hatC:'#5a88c8',hatC2:'#a8d0f0',hatC3:'#f0f4fb',top:'robe',topC:'#d8c0a0',topC2:'#8a6a58',beltC:'#5a88c8',shoes:'#6a4a3a',lash:true,eyes:'sleepy',bags:true,eyeC:'#5a88a8',backdrop:['#7888c0','spores'],pose:'soft'});
P('spore2',{skin:'#9a6444',hair:'#e8e0d8',hairStyle:'balding',beard:'long',beardC:'#e8e0d8',hat:'mushroom',hatC:'#d8a040',hatC2:'#f8e0a0',hatC3:'#fbf4e0',top:'overalls',topC:'#e8dcc0',innerC:'#c0785a',bottomC:'#7a6a9a',shoes:'#5a4030',build:'old',age:2,eyes:'sleepy',eyeC:'#5a3a28',backdrop:['#b08858','spores'],pose:'soft'});

// ── the meadow ──
P('nora',{skin:'#b87a50',hair:'#402830',hairStyle:'curly',hat:'veil',hatC:'#f6ecc8',hatC2:'#e8a830',top:'overalls',topC:'#fbf6e8',bottomC:'#f0b830',buttonC:'#fbf6e8',shoes:'#8a6040',boots:true,glove:'#c89860',lash:true,grin:true,eyeC:'#6a3a20',backdrop:['#f8c848','comb'],pose:'hip'});
P('august',{skin:'#b87a50',hair:'#402830',hairStyle:'short',beard:'full',hat:'veil',veilDown:true,hatC:'#f6ecc8',hatC2:'#6a8a50',top:'overalls',topC:'#fbf6e8',bottomC:'#f4f0e0',buttonC:'#e8a830',shoes:'#8a6040',boots:true,glove:'#c89860',build:'wide',eyeC:'#6a3a20',backdrop:['#f0b040','comb'],pose:'arms'});

// ── the crew ──
const ALIEN={skin:'#a4bc9c',hairStyle:'bald',eyes:'alien',eyeDark:'#1a1830',build:'slim',alien:true};
P('alien_cmd',{...ALIEN,hat:'courier',hatC:'#2c3f80',hatC2:'#f0c040',top:'uniform',topC:'#2c3f80',topC2:'#f0c040',beltC:'#f0c040',bottomC:'#24346c',shoes:'#1e2444',boots:true,backdrop:['#4a58a8','stars'],pose:'clasp'});
P('alien_nav',{...ALIEN,skin:'#9cc0b0',hat:'goggles',hatC:'#5a4a5a',hatC2:'#38405a',hatC3:'#a8f0f8',top:'uniform',topC:'#68b8e8',topC2:'#fbf6e8',beltC:'#fbf6e8',bottomC:'#4a90c8',shoes:'#e8e8f0',boots:true,eyesWide:true,extra:[['headset'],['ledger']],backdrop:['#58a8d8','stars'],pose:'shrug'});
P('alien_eng',{...ALIEN,skin:'#b0b48c',build:'wide',hat:'bucket',hatC:'#f08828',hatC2:'#b85a18',top:'overalls',topC:'#e8e4d8',bottomC:'#f08828',buttonC:'#fbf6e8',shoes:'#4a3a38',boots:true,glove:'#6a5a58',brow:'angry',extra:[['wrench']],backdrop:['#e89848','gear'],pose:'arms'});
P('nav_taxi',{...ALIEN,skin:'#9cc0b0',hat:'cap',hatC:'#f8c820',hatC2:'#2a2834',beard:'bigstache',beardC:'#6a3a20',fakeStache:true,top:'bomber',topC:'#8a5a3a',topC2:'#4a3428',innerC:'#68b8e8',bottomC:'#4a4a5c',shoes:'#2a2834',backdrop:['#f8c830','checker'],pose:'shrug'});
P('eng_repair',{...ALIEN,skin:'#b0b48c',build:'wide',hat:'brim',hatC:'#6a5a48',hatC2:'#3a3034',top:'coat',topC:'#c0a070',innerC:'#f08828',beltC:'#7a5a38',coatOpen:false,collarUp:true,bottomC:'#f08828',shoes:'#4a3a38',brow:'angry',extra:[['wrench']],backdrop:['#786858','city'],pose:'arms'});
P('cmd_post',{...ALIEN,hat:'courier',hatC:'#3f68b8',hatC2:'#e04848',top:'shirt',topC:'#a8c8f0',topC2:'#e04848',tieC:'#2c3f80',bottom:'shorts',bottomC:'#3f68b8',sleeve:'short',shoes:'#3a3038',eyes:'alienhappy',extra:[['bag','#a87848']],backdrop:['#f8b8c0','letters'],pose:'soft'});
P('clerk',{...ALIEN,skin:'#b8b8a0',hat:'visor',hatC:'#48b070',hatC2:'#2a6a48',top:'vest',topC:'#6a4a68',innerC:'#f0ece0',sleeveC:'#f0ece0',bottomC:'#4a4458',shoes:'#2a2834',eyes:'aliensleepy',build:'round',glasses:'none',backdrop:['#c8a878','letters'],pose:'clasp'});

// ── the desert ──
P('rax',{skin:'#8a583a',hair:'#2a2028',hairStyle:'locs',beard:'stubble',hat:'goggles',hatC:'#5a3a2c',hatC2:'#c08838',hatC3:'#f8b050',top:'poncho',topC:'#a85038',topC2:'#e8c070',bottomC:'#5a4a40',shoes:'#4a3024',boots:true,build:'tall',eyes:'sharp',eyeC:'#c08030',extra:[['scarf','#d8a848']],backdrop:['#e89858','dunes'],pose:'arms'});
P('zara',{skin:'#c08050',hair:'#5a2c20',hairStyle:'long',hat:'wrap',hatC:'#38a8a0',hatC2:'#f0c050',top:'vest',topC:'#d8a860',innerC:'#f4e4c4',sleeveC:'#f4e4c4',bottomC:'#a87848',shoes:'#6a4028',boots:true,build:'slim',lash:true,eyes:'sharp',eyeC:'#38a080',extra:[['staff','#8a5a34','#f0c050']],backdrop:['#f0c068','dunes'],pose:'staff'});
P('joad',{skin:'#b47850',hair:'#e0dcd8',hairStyle:'balding',beard:'bigstache',beardC:'#eeeae4',hat:'brim',hatC:'#a07850',hatC2:'#5a3828',top:'robe',topC:'#4a5a98',topC2:'#e8d8b0',beltC:'#a85a38',bottomC:'#6a5a50',shoes:'#6a4a30',build:'tall',eyes:'old',age:2,eyeC:'#4a5a68',extra:[['scarf','#d8683c']],backdrop:['#e0a078','dunes'],pose:'soft'});
P('nomad1',{skin:'#a86c44',hair:'#3a2828',hairStyle:'short',beard:'goatee',hat:'turban',hatC:'#f4ece0',hatC2:'#d8c8b0',top:'robe',topC:'#d89848',topC2:'#f4ece0',beltC:'#8a3a38',shoes:'#6a4028',eyeC:'#4a3020',backdrop:['#e8a868','dunes'],pose:'soft'});
P('nomad2',{skin:'#d8a070',hair:'#4a3028',hairStyle:'waves',hat:'hijab',hatC:'#8a4aa0',top:'dress',topC:'#c84870',topC2:'#f8d060',bottom:'skirt',bottomC:'#c84870',shoes:'#8a5a38',lash:true,eyeC:'#5a3a20',backdrop:['#d878a0','dunes'],pose:'soft'});

// ── the city ──
P('felix',{skin:'#6e4228',hair:'#241c24',hairStyle:'flat',glasses:'round',glassesC:'#e8a030',top:'coat',topC:'#f6f8fb',innerC:'#f08838',innerPattern:'#f8e060',bottomC:'#3a68a8',shoes:'#e8b040',eyeC:'#4a2c1c',grin:'big',beard:'goatee',backdrop:['#f0a840','atoms'],pose:'joy'});
P('deet',{skin:'#f4ccac',hair:'#6a5a50',hairStyle:'side',hat:'cap',hatC:'#f4d020',hatC2:'#2f2a38',top:'uniform',topC:'#f4d020',topC2:'#2f2a38',beltC:'#2f2a38',bottomC:'#e0bc18',shoes:'#2f2a38',boots:true,build:'tall',thin:true,eyes:'sleepy',longFace:true,eyeC:'#6a7a88',extra:[['slash'],['gasmask']],backdrop:['#d8d048','hazard'],pose:'slouch'});
P('nella',{skin:'#d09a68',hair:'#8a2c48',hairStyle:'pigtails',hat:'cap',hatC:'#f4d020',hatC2:'#2f2a38',top:'uniform',topC:'#f4d020',topC2:'#2f2a38',beltC:'#2f2a38',bottomC:'#e0bc18',shoes:'#2f2a38',boots:true,build:'round',short:true,eyes:'sharp',brow:'angry',lash:true,eyeC:'#8a4a20',extra:[['slash'],['gasmask']],backdrop:['#d8d048','hazard'],pose:'point'});
P('winks',{skin:'#f0d4c4',hair:'#ccd0dc',hairStyle:'sleek',top:'suit',topC:'#7c8296',tieC:null,bottomC:'#6a7084',shoes:'#2a2834',build:'tall',eyes:'tired',bags:true,lash:true,lips:'#a83a54',eyeC:'#6a88a8',extra:[['earring','#e8f0f8']],backdrop:['#5a6080','city'],pose:'winks'});
P('elrey',{skin:'#a8683c',mask:true,maskC:'#3c6a3c',mask2C:'#f0c030',horn:'#4a3a30',top:'bare',sleeve:'none',glove:'#f0c030',bottom:'trunks',bottomC:'#2c4a30',beltC:'#f0c030',shoes:'#f0c030',boots:true,build:'huge',eyeC:'#3a2418',extra:[['cape','#c8303c','#f0c030']],backdrop:['#e04848','burst'],pose:'flex'});
P('guard',{skin:'#e0a880',hair:'#4a3428',hairStyle:'buzz',hat:'courier',hatC:'#3a4058',hatC2:'#f4d020',top:'uniform',topC:'#4a5270',topC2:'#f4d020',beltC:'#22202c',bottomC:'#363c54',shoes:'#22202c',build:'wide',beard:'stubble',eyes:'sleepy',bags:true,eyeC:'#5a4a38',extra:[['torch']],backdrop:['#4a5278','hazard'],pose:'arms'});
P('scientist',{skin:'#b47a50',hair:'#2a2030',hairStyle:'pony',top:'coat',topC:'#f4f6fa',innerC:'#c858a0',bottomC:'#4a4a68',shoes:'#e8e4e0',glasses:'round',glassesC:'#38c0a8',lash:true,eyeC:'#4a2c1c',extra:[['clipboard']],backdrop:['#88c8d8','atoms'],pose:'clip'});
P('punk',{skin:'#f8d8c4',hair:'#e83c98',hairStyle:'mohawk',top:'jacket',topC:'#38343f',topC2:'#c8ccd8',innerC:'#a8e048',bottomC:'#4a5a80',shoes:'#2a2430',boots:true,build:'tall',eyes:'sharp',lash:true,eyeC:'#58a040',extra:[['earring','#e0e4f0']],backdrop:['#e850a0','bolts'],pose:'hip'});
P('business',{skin:'#dca070',hair:'#2a2430',hairStyle:'side',top:'suit',topC:'#3a4a78',tieC:'#e8a030',bottomC:'#323e64',shoes:'#2a2028',glasses:'small',glassesC:'#4a4458',eyeC:'#3a2820',extra:[['bag','#7a4a30']],backdrop:['#7890c0','city'],pose:'clasp'});
P('chef',{skin:'#f8d0b0',hair:'#8a4a28',hairStyle:'short',beard:'bigstache',hat:'toque',hatC:'#fbfbf8',hatC2:'#e8e4e0',top:'apron',topC:'#f4f0ec',topC2:'#e05848',bottomC:'#4a5468',shoes:'#3a3038',build:'round',blush:'#f0a088',eyeC:'#4a6a3a',extra:[['kerchief','#e04838']],backdrop:['#f8b078','dots'],pose:'hip'});
P('shopkeep',{skin:'#f0c090',hair:'#3a3038',hairStyle:'bun',top:'apron',topC:'#4a90c8',topC2:'#f8e8c0',bottomC:'#5a5068',shoes:'#6a4a38',lash:true,age:1,eyeC:'#3a2820',grin:true,backdrop:['#88b8e0','stripes'],pose:'soft'});
P('wrestler1',{skin:'#d89868',mask:true,maskC:'#d83c48',mask2C:'#f4f0e8',top:'bare',sleeve:'none',bottom:'trunks',bottomC:'#d83c48',beltC:'#f4f0e8',shoes:'#f4f0e8',boots:true,build:'huge',eyeC:'#3a2418',backdrop:['#e07058','burst'],pose:'flex'});
P('wrestler2',{skin:'#6a4028',mask:true,maskC:'#5048b8',mask2C:'#48e0d0',top:'tank',topC:'#5048b8',sleeve:'none',bottomC:'#3c3890',shoes:'#48e0d0',boots:true,build:'wide',eyeC:'#3a2418',lash:true,backdrop:['#6860d0','bolts'],pose:'arms'});
P('musician',{skin:'#9a6040',hair:'#38242c',hairStyle:'locs',hat:'beret',hatC:'#a83848',hatC2:'#5a2030',top:'sweater',topC:'#e0a838',topC2:'#a8502c',bottomC:'#4a3c50',shoes:'#5a3428',glasses:'shades',eyeC:'#3a2418',beard:'goatee',extra:[['guitar','#d06a2c']],backdrop:['#d87848','notes'],pose:'guitar'});

// ── everybody else ──
P('hiker',{skin:'#e8b088',hair:'#5a3a28',hairStyle:'short',beard:'full',hat:'bucket',hatC:'#d8b060',hatC2:'#8a5a34',top:'vest',topC:'#a8603c',innerC:'#e8dcc0',sleeveC:'#e8dcc0',bottom:'shorts',bottomC:'#6a7048',shoes:'#6a4028',boots:true,build:'round',eyeC:'#4a5a38',extra:[['pack','#c85040','#4a80b0']],backdrop:['#88b068','leaves'],pose:'hip'});
P('camper',{skin:'#a06844',hair:'#2a2028',hairStyle:'curly',hat:'capback',hatC:'#48a068',hatC2:'#f8f0d8',top:'hoodie',topC:'#e89038',topC2:'#f8e0b0',bottom:'shorts',bottomC:'#5a6848',shoes:'#48a068',eyeC:'#4a2c1c',extra:[['backpack','#4a80b0','#2a4a70']],backdrop:['#78b888','leaves'],pose:'hip'});
P('plunk',{skin:'#f8d8c0',hair:'#d4d0d8',hairStyle:'curly',hat:'rain',hatC:'#f8c828',hatC2:'#e8a420',glasses:'big',glassesC:'#7a3a20',eyes:'round',lash:true,smirk:'sly',age:2,top:'raincoat',topC:'#f8c828',topC2:'#3f9a58',bottomC:'#5a6a88',shoes:'#3f9a58',boots:true,build:'tiny',eyeC:'#3a8a78',blush:'#f0a898',extra:[['rod']],backdrop:['#58a8b8','waves'],pose:'staff'});
P('fisher',{skin:'#f0c098',hair:'#a8a4a8',hairStyle:'short',beard:'stubble',hat:'bucket',hatC:'#7a9a58',hatC2:'#e8a040',top:'vest',topC:'#8a8a50',innerC:'#c85848',sleeveC:'#c85848',bottomC:'#5a7a70',shoes:'#4a6a58',boots:true,build:'wide',eyes:'sleepy',age:1,eyeC:'#4a7888',extra:[['rod']],backdrop:['#60b0c0','waves'],pose:'staff'});
P('man1',{skin:'#f4c49c',hair:'#a86430',hairStyle:'side',top:'shirt',topC:'#78b0d8',bottomC:'#6a5a48',shoes:'#4a3428',eyeC:'#4a7a48',backdrop:['#a0c8a0','plain']});
P('man2',{skin:'#7c4a2e',hair:'#241c24',hairStyle:'flat',top:'sweater',topC:'#c85a40',topC2:'#f0d8a0',bottomC:'#3a4a68',shoes:'#4a3024',eyeC:'#3a2018',beard:'stache',backdrop:['#e0a870','plain']});
P('man3',{skin:'#f0c090',hair:'#2a2430',hairStyle:'quiff',top:'hawaiian',topC:'#38a8b8',topC2:'#f8e068',bottom:'shorts',bottomC:'#e8dcc0',sleeve:'short',shoes:'#a86a40',eyeC:'#3a2820',grin:true,backdrop:['#f8b0a0','waves']});
P('man4',{skin:'#d09a68',hair:'#3a2c30',hairStyle:'bald',beard:'full',top:'apron',topC:'#9a5a78',topC2:'#c8a070',bottomC:'#4a4a58',shoes:'#3a2c28',build:'wide',eyeC:'#4a3020',backdrop:['#b898c0','plain']});
P('man5',{skin:'#fbdcc4',hair:'#e8c060',hairStyle:'waves',top:'hoodie',topC:'#6a78c0',topC2:'#f0e8f8',bottomC:'#4a4a5a',shoes:'#e8e8f0',build:'slim',glasses:'round',glassesC:'#4a4a60',eyeC:'#4a80b0',backdrop:['#a8b0e0','plain']});
P('woman1',{skin:'#f8d4b8',hair:'#c85830',hairStyle:'waves',top:'dress',topC:'#4a9a70',topC2:'#f8f0d8',bottom:'skirt',bottomC:'#4a9a70',shoes:'#8a5038',lash:true,freckles:true,eyeC:'#3a8a58',backdrop:['#f0c890','plain']});
P('woman2',{skin:'#5e3826',hair:'#241a22',hairStyle:'braids',top:'jacket',topC:'#e8b030',topC2:'#a86a20',innerC:'#fbf4e8',bottomC:'#4a5a98',shoes:'#c84838',lash:true,eyeC:'#3a2018',grin:true,backdrop:['#f09878','plain']});
P('woman3',{skin:'#c88c5c',hair:'#2a2028',hairStyle:'long',hat:'hijab',hatC:'#4a78b8',top:'coat',topC:'#c89098',innerC:'#f4e8dc',coatOpen:false,bottomC:'#5a4a5a',shoes:'#6a4a48',lash:true,eyeC:'#4a3020',backdrop:['#90b8d8','plain']});
P('woman4',{skin:'#f0c494',hair:'#282430',hairStyle:'bob',top:'sweater',topC:'#e87888',topC2:'#fbe8e0',bottom:'skirt',bottomC:'#5a5078',shoes:'#3a3040',lash:true,eyeC:'#3a2820',glasses:'round',glassesC:'#c84858',backdrop:['#f0b8c8','plain']});
P('woman5',{skin:'#a4683f',hair:'#5a3020',hairStyle:'curly',top:'overalls',topC:'#f0e0b0',bottomC:'#4a78a8',shoes:'#c87838',build:'wide',lash:true,eyeC:'#5a3018',grin:true,backdrop:['#b8d078','plain']});
P('kid1',{skin:'#8a5434',hair:'#241c24',hairStyle:'afro',top:'stripes',topC:'#f8d048',topC2:'#e05848',sleeve:'short',bottom:'shorts',bottomC:'#4a68b0',shoes:'#e85848',build:'kid',eyes:'round',eyeC:'#3a2018',grin:true,backdrop:['#88d0a0','dots'],pose:'kid'});
P('kid2',{skin:'#fbdcc4',hair:'#f0c850',hairStyle:'pigtails',top:'dress',topC:'#e87898',topC2:'#fbf0e0',bottom:'skirt',bottomC:'#e87898',sleeve:'short',shoes:'#8a4a78',build:'kid',eyes:'round',lash:true,eyeC:'#4888c8',backdrop:['#f8c8d8','dots'],pose:'kid'});
P('kid3',{skin:'#e8b880',hair:'#282430',hairStyle:'bowl',top:'hoodie',topC:'#58b0d8',topC2:'#f8f0e0',bottom:'pants',bottomC:'#5a5a78',shoes:'#f0a040',build:'kid',eyes:'round',glasses:'round',glassesC:'#3a3448',eyeC:'#3a2820',backdrop:['#a8d8f0','dots'],pose:'kid'});
P('kid4',{skin:'#c88a58',hair:'#4a2c28',hairStyle:'pony',top:'tee',topC:'#8a5ac0',print:'#f8e060',sleeve:'short',bottom:'shorts',bottomC:'#d87840',shoes:'#48a878',build:'kid',eyes:'round',lash:true,eyeC:'#5a3420',freckles:true,backdrop:['#c8a8e8','dots'],pose:'kid'});
P('old1',{skin:'#f4d0b4',hair:'#e4e0e4',hairStyle:'bun',top:'dress',topC:'#8a78b0',topC2:'#f0e0c8',bottom:'skirt',bottomC:'#8a78b0',shoes:'#6a4a48',build:'old',age:2,glasses:'round',glassesC:'#b88848',eyes:'old',lash:true,eyeC:'#5a78a8',extra:[['cane']],backdrop:['#d0b8d8','plain'],pose:'cane'});
P('old2',{skin:'#9c6644',hair:'#d8d4d4',hairStyle:'balding',beard:'full',beardC:'#e8e4e0',top:'vest',topC:'#6a8060',innerC:'#f0e4c8',sleeveC:'#f0e4c8',bottomC:'#6a5a50',shoes:'#4a3428',build:'old',age:2,eyes:'old',eyeC:'#4a3428',extra:[['cane']],backdrop:['#c8c090','plain'],pose:'cane'});
}

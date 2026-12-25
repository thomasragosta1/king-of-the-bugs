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
//          Chars.preview(gear)                               48×72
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
const OWB={kid:{b:-1,t:5,l:3},slim:{b:0,t:7,l:4},normal:{b:0,t:7,l:4},tall:{b:0,t:8,l:6},wide:{b:1,t:7,l:4},round:{b:2,t:7,l:3},huge:{b:3,t:9,l:5},old:{b:0,t:6,l:4}};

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
'.....xxxxxx..... ........xxxxx... .....xxxxxx.....',
'.....xxxxxx..... ........xxxxx... .....xxxxxx.....',
'...xxxxxxxxxx... ...xxxxxxxxxx... ...xxxxxxxxxx...',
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
'xxxxxxxxxxxxxxxx ..xxxxxxxxxxxx.. xxxxxxxddxxxxxxx',
'xxxxxx.xx.xxxxxx ..xx.xxdxxxxxx.. xxxxxxxddxxxxxxx',
'xxxx........xxxx ......xxxxxxxx.. xxxxxxxddxxxxxxx',
'xxxx........xxxx ......xxxxxxxx.. xxxxxxxxxxxxxxxx',
'.xx..........xx. ......xxxx.xx... .xxxxxxxxxxxxxx.',
'................ .......xx....... ....xxxxxxxx....'],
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
const HAT_UP={cap:1,capback:1,beanie:2,beret:1,straw:3,brim:3,pith:2,scout:3,bucket:3,feather:4,paper:3,bottlecap:3,mushroom:3,hardhat:2,swat:1,courier:2,captain:2,nurse:2,toque:4,turban:2,wrap:1,hijab:1,hood:1,headband:0,bow:2,boppers:6,visor:0,goggles:1,veil:2};
/** Hats that hide the hair on top (the mask is clipped below this skull row), or all of it */
const HAT_CLIP={cap:3,capback:2,beanie:4,beret:2,straw:2,brim:2,pith:3,scout:2,bucket:2,feather:2,mushroom:2,hardhat:4,swat:9,courier:3,captain:3,toque:2,turban:3,wrap:99,hijab:99,hood:4,veil:1,paper:0};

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
  if(view===1){p.rect(x+3,hy+4,4,3,r2[3]);p.rect(x+4,hy+5,1,2,'#1c1420');p.set(x+3,hy+5,WHITE);p.rect(x+5,hy,4,1,r2[2]);p.rect(x+13,hy+4,2,1,r2[2]);p.rect(x+13,hy+6,2,1,r2[1]);}
  if(view===2){p.rect(x+7,hy,2,8,r2[2]);for(let j=1;j<8;j+=2){p.set(x+6,hy+j,r2[3]);p.set(x+9,hy+j,r2[3]);}}
  if(S.horn){const h=ramp(S.horn);if(view===0){p.limb([[x+7.5,hy+2],[x+7.5,hy-2],[x+7.5,hy-5]],2,1,h);p.set(x+6,hy-6,h[3]);p.set(x+9,hy-6,h[1]);p.set(x+6,hy-5,h[2]);p.set(x+9,hy-5,h[1]);}
    if(view===1){p.limb([[x+6,hy+1],[x+2,hy-2],[x-1,hy-5]],1.8,.8,h);p.set(x-2,hy-6,h[3]);p.set(x,hy-7,h[3]);p.set(x+1,hy-6,h[2]);p.limb([[x+1,hy+5],[x-2,hy+3]],1,.5,h);}
    if(view===2)p.limb([[x+7.5,hy+1],[x+7.5,hy-3]],1.6,1,h);}
}
/** Put a person together, facing 0 down | 1 left | 2 up, and outline them. */
function owPerson(p,S,view,fr,o={}){
  p.at(OW.X,0);const q=owPose(S,view,fr,o);const hair=HAIR_OW[S.hairStyle]||HAIR_OW.short,hup=HAIR_UP[S.hairStyle]||1;
  owExtras(p,S,q,'back');
  if(view===1){const ox=q.lean;p.at(OW.X+ox,0);if(S.top!=='poncho')owArmSide(p,S,q,false);p.at(OW.X,0);owLegs(p,S,q);p.at(OW.X+ox,0);}else owLegs(p,S,q);
  owTorso(p,S,q);
  owExtras(p,S,q,'body');
  if(S.top!=='poncho'){if(view===1)owArmSide(p,S,q,true);else if(!o.noarms){owArmFB(p,S,q,-1);if(!o.oneArm)owArmFB(p,S,q,1);}}
  else if(view!==1){const c=S.skinR;p.set(4,q.hip-1+(fr===2?0:0),c[3]);p.set(11,q.hip-1,c[2]);}
  p.at(OW.X,0);
  if(S.mask){owHead(p,S,q);owMaskHead(p,S,q);}
  else{
    owHead(p,S,q);
    const pal={x:S.hairR,d:S.hairR[0],s:mixHex(S.skinR[2],S.hairR[1],.45)},hat=S.hat,clip=hat?HAT_CLIP[hat]:undefined;
    if(clip===undefined||clip<90)owMask(p,hair,view,pal,q.lean,q.hy,hup,{shine:!clip||clip<2,below:clip});
    if(S.streak){const c=ramp(S.streak);if(view===0){p.rect(q.lean+10,q.hy+1,2,1,c[3]);p.rect(q.lean+11,q.hy+2,2,2,c[2]);p.rect(q.lean+12,q.hy+4,2,2,c[2]);}else if(view===1)p.rect(q.lean+3,q.hy+2,3,2,c[2]);else p.rect(q.lean+3,q.hy+2,2,4,c[2]);}
    if(hat&&HATS_OW[hat]){if(hat==='veil')owVeil(p,q,S.veilDown);
      const dk=S.hatR[0];owMask(p,HATS_OW[hat],view,{a:S.hatR,b:S.hat2R,c:S.hat3R,d:dk},q.lean,q.hy,HAT_UP[hat]);}
    if(S.hat2&&HATS_OW[S.hat2])owMask(p,HATS_OW[S.hat2],view,{a:ramp(S.hat2C||'#f8d048'),b:ramp('#3a3448'),c:ramp('#a8e8f8'),d:'#2a2430'},q.lean,q.hy,HAT_UP[S.hat2]);
  }
  owExtras(p,S,q,'front');
  p.at(0,0);return q;
}

// ═════════════ LOOKS ═════════════
const HATS_BY_GEAR={
  cap:{hat:'cap',hatC:'#e03c30',hatC2:'#fbf6ec'},none:{},
  safari:{hat:'pith',hatC:'#e6d6a8',hatC2:'#8a5a34'},straw:{hat:'straw',hatC:'#f2d06a',hatC2:'#d8483c'},
  beanie:{hat:'beanie',hatC:'#3f7fd0',hatC2:'#f0e8d8'},papercrown:{hat:'paper',hatC:'#f8d440',hatC2:'#e04838',hatC3:'#4890e0'},
  capcap:{hat:'mushroom',hatC:'#c0703a',hatC2:'#e8c890',hatC3:'#fbf0d8'},antennae:{hat:'boppers',hatC:'#f05a98',hatC2:'#8a58c8'},
  beeveil:{hat:'veil',hatC:'#f4e6b8',hatC2:'#b08040',veilDown:true},luchador:{mask:true,maskC:'#2f68d8',mask2C:'#f8c838'},
  swathelm:{hat:'swat',hatC:'#f4d020',hatC2:'#343444',hatC3:'#90b8e0'},antcap:{hat:'hardhat',hatC:'#e87828',hatC2:'#fbf0d0',antennae:true},
  alien:{hat:'courier',hatC:'#2c3f80',hatC2:'#f0c040'},crown:{hat:'bottlecap',hatC:'#c8d0dc',hatC2:'#d8403c'},
};
const TOPS_BY_GEAR={
  red:{top:'jacket',topC:'#e0402f',topC2:'#f4ead8',innerC:'#fbf8f0'},vest:{top:'vest',topC:'#b89858',innerC:'#e8f0e8',sleeveC:'#e8f0e8',sleeve:'short'},
  raincoat:{top:'raincoat',topC:'#f8cc30',topC2:'#3a70b0'},field:{top:'coat',topC:'#6c8048',topC2:'#4a5a34',innerC:'#f0e4c8',beltC:'#5a3a24'},
  bee:{top:'stripes',topC:'#f8c428',topC2:'#33283a'},poncho:{top:'poncho',topC:'#d8683c',topC2:'#38a8a0'},
  neon:{top:'bomber',topC:'#e8409c',topC2:'#38e0d8',innerC:'#2a2440'},courier:{top:'uniform',topC:'#2c3f80',topC2:'#f0c040',beltC:'#f0c040'},
  royal:{top:'robe',topC:'#7a3cb0',topC2:'#fbf4e8',beltC:'#f0c040'},
};
const PANTS_BY_GEAR={jeans:{bottom:'pants',bottomC:'#3f6cc0'},khaki:{bottom:'pants',bottomC:'#c4a468',cargo:true},brown:{bottom:'pants',bottomC:'#85502c'},black:{bottom:'pants',bottomC:'#3a3648'},pajama:{bottom:'pjs',bottomC:'#8ecfc8'}};
const TOOLS_BY_GEAR={backpack:['backpack','#e0a83c','#7a4a28'],net:['net'],jar:['jar'],magnifier:['magnifier'],rake:['rake'],guitar:['guitar','#d06a2c']};
/** The player's look: a base body plus whatever gear is worn. */
function playerSpec(gear){const g=Object.assign({hat:'cap',jacket:'red',pants:'jeans',tool:'backpack'},gear||(typeof G!=='undefined'&&G.gear)||{}),base=CHARS.player;
  return Object.assign({},base,HATS_BY_GEAR[g.hat]||{},TOPS_BY_GEAR[g.jacket]||TOPS_BY_GEAR.red,PANTS_BY_GEAR[g.pants]||PANTS_BY_GEAR.jeans,{extra:TOOLS_BY_GEAR[g.tool]?[TOOLS_BY_GEAR[g.tool]]:[],gear:g});}
const gearKey=g=>{g=g||(typeof G!=='undefined'&&G.gear)||{};return[g.hat,g.jacket,g.pants,g.tool].join('.');};

/** Fill in defaults and build the colour ramps every painter uses. */
function resolve(d){
  const S=Object.assign({skin:'#f4c49c',hair:'#5a3824',hairStyle:'short',top:'jacket',topC:'#4a78b8',bottom:'pants',bottomC:'#4a5a88',shoes:'#5a3a2c',build:'normal',extra:[]},d);
  S.skinR=skinRamp(S.skin);S.hairR=ramp(S.hair);S.topR=S.top==='bare'?S.skinR:ramp(S.topC);S.top2R=ramp(S.topC2||mixHex(S.topC,'#000000',.3));
  S.innerR=ramp(S.innerC||'#f0ece0');S.sleeveR=S.sleeveC?ramp(S.sleeveC):S.top==='bare'?S.skinR:S.topR;S.bottomR=ramp(S.bottomC);S.shoesR=ramp(S.shoes);
  S.skirtR=S.skirtC?ramp(S.skirtC):null;S.beardR=ramp(S.beardC||S.hair);S.hatR=ramp(S.hatC||'#d84838');S.hat2R=ramp(S.hatC2||'#f4ead8');S.hat3R=ramp(S.hatC3||'#fbf4e8');
  S.maskR=S.maskC?ramp(S.maskC):null;S.mask2R=S.mask2C?ramp(S.mask2C):null;S.gloveR=S.glove?ramp(S.glove):null;
  if(S.sash)S.sash=ramp(S.sash);
  return S;}
const _spec=new Map();
function specOf(id,gear){
  if(id==='player')return resolve(playerSpec(gear));
  let s=_spec.get(id);if(s)return s;s=resolve(CHARS[id]||stranger(id));_spec.set(id,s);return s;}
/** Unknown id → a stable, ordinary passer-by, so a typo never shows a hole. */
function stranger(id){let n=7;for(const c of String(id))n=(n*31+c.charCodeAt(0))&0xffffff;const f=(k,a)=>a[Math.floor(hash2(n,k)*a.length)];
  return{skin:f(1,['#fbdcc4','#f4c49c','#dca070','#a86a42','#6e4228']),hair:f(2,['#2a2030','#5a3824','#a85c28','#d8a850','#8a8a98']),hairStyle:f(3,['short','bob','side','curly','pony','buzz','long']),top:f(4,['jacket','tee','stripes','hoodie','shirt']),topC:f(5,['#d85a48','#4a9a58','#4a78c8','#d89a38','#8a58b0']),bottomC:f(6,['#3a4a78','#6a4a34','#4a4a58','#8a7a58']),backdrop:'plain'};}
const CUSTOM={};
function swingSprite(id,dir,k,o){return owSprite(id,dir,0,{});}
function portraitCanvas(){return makeCanvas(76,76);}function battlerCanvas(){return makeCanvas(64,80);}function backCanvas(){return makeCanvas(64,64);}function previewCanvas(){return makeCanvas(48,72);}

// ═════════════ PUBLIC API ═════════════
const _cache=new Map(),VIEW={down:0,left:1,right:1,up:2};
const memo=(k,fn)=>{let c=_cache.get(k);if(!c){if(_cache.size>4000)_cache.clear();c=fn();_cache.set(k,c);}return c;};
function flipCanvas(c){const q=makeCanvas(c.width,c.height),g=q.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return q;}
const lookKey=(id,o)=>id==='player'?'player:'+gearKey(o&&o.gear):id;
/** Overworld canvas for one pose. OW.X+8 is the feet centre, OW.G+2 the ground. */
function owSprite(id,dir,fr,o){
  const run=o.run&&fr?1:0;
  return memo('o|'+lookKey(id,o)+'|'+dir+fr+(run?'r':''),()=>{
    const c=CUSTOM[id],p=new Px(OW.W,OW.H);
    if(c&&c.ow){p.at(OW.X,0);c.ow(p,VIEW[dir],fr);p.at(0,0);if(!c.noOutline)p.outline();}
    else{owPerson(p,specOf(id,o.gear),VIEW[dir],fr,{run});p.outline();}
    const im=p.canvas();return dir==='right'?flipCanvas(im):im;});}
return{
  draw(g,id,x,y,dir='down',fr=0,o={}){
    x=Math.round(x*2)/2;y=Math.round(y*2)/2;const c=CUSTOM[id];
    if(o.swing>0&&!(c&&c.ow)){const k=clamp(14-o.swing,0,13);const im=swingSprite(id,dir,k,o);g.drawImage(im,x-im.width/2,y-im.height+10);return;}
    if(c&&c.glow)c.glow(g,x,y,o.t||0);
    const lift=c&&c.float?Math.round(Math.sin((o.t||0)*.05)*2)/2-1:0;
    g.drawImage(owSprite(id,dir,fr,o),x-OW.W/2,y-OW.G-2+lift);},
  portrait(id,o={}){return memo('p|'+lookKey(id,o)+'|'+(o.mood||'')+(o.talk?'t':'')+(o.blink?'b':''),()=>portraitCanvas(id,o));},
  battler(id,o={}){return memo('b|'+lookKey(id,o),()=>battlerCanvas(id,o));},
  battlerBack(id='player',o={}){return memo('k|'+lookKey(id,o),()=>backCanvas(id,o));},
  preview(gear){return memo('w|'+gearKey(gear),()=>previewCanvas(gear));},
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
P('player',{skin:'#f6c8a0',hair:'#7a4424',hairStyle:'messy',shoes:'#d8402f',shoesC2:'#fff',eyeC:'#7a4a28',backdrop:['#f0785a','burst'],pose:'player'});
P('player_kid',{skin:'#f6c8a0',hair:'#7a4424',hairStyle:'messy',hat:'cap',hatC:'#e03c30',hatC2:'#fbf6ec',top:'stripes',topC:'#fbf4e4',topC2:'#e05040',sleeve:'short',bottom:'shorts',bottomC:'#3f6cc0',shoes:'#d8402f',build:'kid',eyeC:'#7a4a28',extra:[['jar']],backdrop:['#5868b8','stars'],pose:'kid'});
P('jesse',{skin:'#c88a5c',hair:'#2c2438',hairStyle:'under',streak:'#28c0b0',top:'hoodie',topC:'#2c9c94',topC2:'#f0b040',bottomC:'#3a3448',shoes:'#f0b040',eyeC:'#3a6a50',eyes:'sharp',extra:[['earring','#f8d048']],backdrop:['#38a890','leaves'],pose:'pockets'});
P('jesse_kid',{skin:'#c88a5c',hair:'#2c2438',hairStyle:'bowl',top:'tee',topC:'#2cb0a4',print:'#f8d048',sleeve:'short',bottom:'shorts',bottomC:'#6a4a8a',shoes:'#f0b040',build:'kid',eyeC:'#3a6a50',plaster:true,backdrop:['#5868b8','stars'],pose:'kid'});

// ── Mosswick ──
P('doctor',{skin:'#ead0b0',hair:'#4a4654',hairStyle:'side',glasses:'square',glassesC:'#16121c',top:'coat',topC:'#f2f4f8',innerC:'#a8d0e8',tieC:'#c83a5a',tieWrong:true,bottomC:'#4a5068',shoes:'#3a2c30',extra:[['stetho']],build:'tall',backdrop:['#78b8d0','hex'],pose:'clasp'});
P('doc',{skin:'#ccd2b4',hair:'#4a4654',hairStyle:'side',eyes:'alien',eyeDark:'#1c1830',top:'coat',topC:'#f2f4f8',innerC:'#2c3f80',tieC:'#f0c040',courier:true,bottomC:'#2c3f80',shoes:'#3a2c30',build:'tall',backdrop:['#4858a0','stars'],pose:'clasp'});
P('doctor_human',{skin:'#f2ceae',hair:'#4a4654',hairStyle:'side',eyeC:'#3a78d8',top:'coat',topC:'#f2f4f8',innerC:'#dce4ec',tieC:'#6a7a98',bottomC:'#5a6070',shoes:'#3a3438',build:'tall',backdrop:['#c4ccd4','plain'],pose:'clasp'});
P('nurse',{skin:'#a86c48',hair:'#3a2830',hairStyle:'bun',greying:true,hat:'nurse',hatC:'#fbfbf8',hatC2:'#e05058',top:'dress',topC:'#6cc4b4',topC2:'#fbfbf8',bottom:'skirt',bottomC:'#6cc4b4',sleeve:'short',shoes:'#f4f4f0',eyes:'dry',lash:true,eyeC:'#5a3420',extra:[['cup']],backdrop:['#8ad0b8','hex'],pose:'hip'});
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
P('joad',{skin:'#b47850',hair:'#e0dcd8',hairStyle:'balding',beard:'bigstache',beardC:'#eeeae4',hat:'brim',hatC:'#a07850',hatC2:'#5a3828',top:'robe',topC:'#4a5a98',topC2:'#e8d8b0',beltC:'#a85a38',bottomC:'#6a5a50',shoes:'#6a4a30',build:'tall',eyes:'old',age:2,eyeC:'#4a5a68',extra:[['scarf','#d8683c']],backdrop:['#e87858','dunes'],pose:'soft'});
P('nomad1',{skin:'#a86c44',hair:'#3a2828',hairStyle:'short',beard:'goatee',hat:'turban',hatC:'#f4ece0',hatC2:'#d8c8b0',top:'robe',topC:'#d89848',topC2:'#f4ece0',beltC:'#8a3a38',shoes:'#6a4028',eyeC:'#4a3020',backdrop:['#e8a868','dunes'],pose:'soft'});
P('nomad2',{skin:'#d8a070',hair:'#4a3028',hairStyle:'waves',hat:'hijab',hatC:'#8a4aa0',top:'dress',topC:'#c84870',topC2:'#f8d060',bottom:'skirt',bottomC:'#c84870',shoes:'#8a5a38',lash:true,eyeC:'#5a3a20',backdrop:['#d878a0','dunes'],pose:'soft'});

// ── the city ──
P('felix',{skin:'#6e4228',hair:'#241c24',hairStyle:'flat',glasses:'round',glassesC:'#e8a030',top:'coat',topC:'#f6f8fb',innerC:'#f08838',innerPattern:'#f8e060',bottomC:'#3a68a8',shoes:'#e8b040',eyeC:'#4a2c1c',grin:true,beard:'goatee',backdrop:['#f0a840','atoms'],pose:'joy'});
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

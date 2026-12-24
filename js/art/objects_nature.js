'use strict';
// objects_base.js — trees, rocks, signs, fences and other everyday scenery. (stand-ins; replaced)
defObj('tree',{w:1,h:1,size:[30,40],art(p,o,s){p.limb([[15,38],[15,26]],3.4,3,'#8a5a30');const g=ramp('#4aa044');p.ball(15,20,13,10,g,{dither:.6});p.ball(15,12,10,9,g,{dither:.6});p.outline('#143c20');}});
defObj('bush',{w:1,h:1,size:[18,16],art(p){p.ball(9,9,7,6,'#58b050',{dither:.6});p.outline();}});
defObj('rock',{w:1,h:1,size:[18,16],art(p){p.ball(9,10,7,5,'#a8a4a0',{dither:.4});p.outline();}});
defObj('fence',{w:1,h:1,size:[16,16],art(p){p.rect(0,6,16,2,'#c89868');p.rect(0,10,16,2,'#a87848');p.rect(6,3,4,12,'#d8a878');p.outline();}});
defObj('hedge',{w:1,h:1,size:[16,18],art(p){p.grect(0,3,16,14,'#4a9a48');}});
defObj('sign',{w:1,h:1,label:'Read',size:[16,18],art(p){p.rect(7,10,3,7,'#8a5a30');p.rect(1,2,14,9,'#d8a868');p.line(4,5,11,5,'#6a4020');p.line(4,7,9,7,'#6a4020');p.outline();}});

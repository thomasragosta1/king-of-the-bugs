# Pixel art guide (PixelForge)

Target: **late GBA Pokémon** (FireRed / Emerald / Mystery Dungeon). Bright, clean, rounded, readable. Hard pixels, no blur, no gradients except stepped ramps.

`Px(w,h)` is a pixel canvas; see `js/core/px.js`. Coordinates may be fractional (they round). Core calls:
```js
const r=ramp('#8a4a1c');                    // 5 tones dark→light, hue-shifted (shadows cooler, lights warmer)
p.ball(cx,cy,rx,ry,r,{rot,dither:.5,spec:true,light:[-.5,-.7]})   // shaded ellipsoid, the workhorse
p.limb([[x,y],[x,y],..],r0,r1,r)            // tapered shaded tube: legs, horns, stems
p.gpoly(points,r,{from,to})  p.poly(points,c)  p.grect  p.rect  p.ell  p.ring  p.line  p.curve  p.path
p.clip() … p.unclip()                       // paint only on what's already there: spots, stripes, shine
p.behind=true … p.behind=false              // paint only behind what's there
p.mirror()                                  // copy left half to right (front views)
p.sprite(x,y,['.aa.','abba'],{a:'#..',b:'#..'})  // hand-placed pixels for faces and small detail
p.outline('auto')                           // dark selective outline; do this LAST, once, for the whole sprite
```
**Order:** far limbs → body volumes back to front → near limbs → clip() details → eyes → outline().

**What makes it look good**
1. *Silhouette first.* Squint: is it obviously that creature or thing in solid black? Exaggerate the one feature that makes it itself (stag's jaws, mantis's arms, luna's tails).
2. *Few, big shapes.* 3–5 masses. No noise. Texture is 3–6 deliberate marks, not speckle.
3. *Light from top-left*, always. Shiny things get one small white highlight.
4. *Saturated mid-tones, dark coloured outlines* (never pure black fills bigger than an eye).
5. *Eyes sell it.* Bugs: 3–5 px eye with a white glint, slightly bigger than life. Charming, still a real animal: correct number of legs, wings and segments.
6. *Contrast against grass green and against cream.* Check both.
7. Animation frame 1 is a small honest change: body 1px down, wings up, antenna flick, legs shifted. No wobbling outlines.

**Sizes** bugs 64×64 (fill 46–60 px of it, feet near y=58, facing LEFT, three-quarter view), bug minis 16×16 (facing left), people 16×24-ish, portraits 76×76, items 24×24, crests 32×32, houses about 5×4 tiles and up.

**Objects** (`defObj(id,{w,h,size:[pw,ph],art(p,o,seed,frame){…}})`): `w,h` = footprint in tiles that blocks walking; the picture is anchored bottom-centre on the footprint and usually taller, so you walk behind roofs and treetops. `o` = the options written on the map (colours, sizes). `size` may be a function of `o`. `variants:n` with `seed` for natural variety. `frames`,`fps` for animation. `light:{x,y,r,c,flicker}` glows at night. `solid:false` or `['#.#']` masks. `flat:true` lies on the ground. `doorX` = door column. `counter:true` lets you talk across it.
Buildings: visible roof with shingle rows and lighter ridge, eaves shadow on the wall, windows with frames and a glint, a door that looks like a door at `doorX`, a base line. Asymmetry (chimney, flower box, sign) beats symmetry.
Look at every sprite with `node tools/sheet.js` at large size, fix, look again. Two or three rounds is normal.

'use strict';
// ─────────────────────────────────────────────────────────────
// pack.js: short save codes. Pack.zip(text) → letters and digits, Pack.unzip(code) → the text, or null.
//
//   NEVER CHANGE WHAT IS IN HERE ONCE IT IS OUT. Not a word in WORDS, not a number, not "the same thing written better".
//   A code only says where the save is different from what this file expects. If this file expects something else, every
//   KOTB4 code that somebody has in their notes is dead. New bugs, items and flags need no change: they work, they are only
//   a little longer. For something better, make a new file and a new number (KOTB5) next to this one.
//   tools/pack.js has codes from the day this came out and says so when one of them no longer opens.
//
// How it works: a save is guessed letter by letter, and only how good the guess was is written down (arithmetic coding with
// mixed models, the way the paq programs do it). What helps is that this one has seen a save before: it reads a lesson first,
// all the names in the game and a made-up save. Then a whole game is as long as a page of text.
//   · Everything is counted in whole numbers. Phones don't agree on the last digit of Math.exp, and one digit is enough to lose a save.
//   · A checksum of 32 bits comes first: a code with a letter missing or changed is no code.
//   · Any text comes back exactly as it was, letter by letter. What isn't a save just gets longer.
// ─────────────────────────────────────────────────────────────
const Pack=(()=>{
  // ── the lesson ──
  const SIGNS='!#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙ';   // one for each move, in the order of WORDS.moves
  const WORDS={
    flags:`woke chapter=14 sawJar starter="firefly" gotStarter dressed fernToast sawHush villageAwake metPip raceDone ex_bed ex_spoon ex_photo c1_no0 c1_no1 c1_duel hasNet museumDone paparazzi pipNets wellWishes firstCatch beat_hugo ft1 ft2
ft3 post1 beat_tomi post2 antRun=0 antForm="yes" post3 plunk_met plunk_done hatched_monarch enteredQuiet woodsBack c1_bout humTold c1_done c2_card waded=1 beat_c2_june c2_ferried c2_landed c2_hal=0 c2_rope1 c2_rope2 beat_c2_rod
c2_rope3 c2_dinnerDone c2_rk1 beat_c2_wyn c2_rk2 c2_rk3 c2_larva c2_rk4 c2_circle1 c2_gate beat_c2_dennis c2_frogRide c2_inv_barb c2_inv_tomi c2_stamp c2_inv_pru c2_bookJ c2_night=0 c2_morning c2_raced c2_won=1 c2_done c3_in
beat_stu beat_gus c3_seen c3d_blewit c3d_dorma c3d_oyster c3b_crumbs c3_quick c3b_butter c3_upped c3b_cheese c3_dig1_done beat_milo c3_lin c3_dig2_done c3_hopped c3_mil c3_dig3_done metJesse gotPillbug c3_bowed c3_phoned c3_parted
c3_done c4_in c4_hedge c4_thorns c4_hello c4_t1 c4_t2 c4_t3 c4_tdone c4_l1=1 c4_l2=2 c4_l3=3 c4_who=4 c4_l4=4 c4_push=1 c4_rollo c4_room c4_win c4_boo c4_grey c4_tri c4_hand c4_ting c4_boys0 c4_boys c4_king0 c4_up c4_flip=0
c4_king1 c4_king c4_stage0 c4_lights c4_gig sawHum c4_after c4_won c4_done c5_met c5_open fund_on fund_p_lanterns=250 fund_lanterns=1 fund_o_lanterns=1 c5_arr c5_tulip=3 c5_f_east saf_in saf_met saf_signed saf_q1 saf_on=0 saf_go=0
saf_qn=6 saf_sp={"st":{"ladybug":1,"bee":1,"honeybee":1,"millipede":1},"n":0,"dry":0,"bells":1,"won":1,"lost":0,"last":"three","by":{"three":1},"streak":1} saf_b1 saf_bl=0 saf_qual saf_rules
saf_rec={"n":1,"wins":1,"best":62,"last":1,"lastWas":false,"by":{"stripes":{"id":"bee","gold":false,"pts":62}},"cups":{"sprout":1}} saf_fin=0 saf_z1=0 saf_z2=0 saf_z3=0 saf_z4=0 saf_z5=0 c5_bee_drama contest_done saf_z6=0
saf_tk={"sprout":1} c5_keith_in c5_heard c5_doug c5_f_south c5_wasp1 c5_paul c5_f_west c5_grey1 c5_unsaid c5_char c5_bloom c5_f_north c5_van1 c5_hive_ok c5_jx=41 c5_dance c5_bed1 c5_bed2 c5_bed3 c5_fb1 c5_desk c5_q1 fastTravel
c5_bq c5_note c5_done c5_dusk ch06_clip=0 ch06_lights ch06_in ch06_s1 ch06_door beat_ch06_orin ch06_roach ch06_fuse ch06_crane ch06_mimic ch06_sal ch06_s2 beat_ch06_brisk ch06_drawer c6_review="A~very~nice~hello." ch06_s3 ch06_cow
ch06_line ch06_told ch06_sure ch06_form ch06_run ch06_out_cow ch06_out_dot ch06_out_brisk ch06_out_orin ch06_out_noll ch06_out_cat c6_done c7_woke c7_met c7_rax c7_zara taughtDig c7_p0 c7_p3 c7_p1 c7_p2 c7_felix c7_ride c7_p5 c7_p6
c7_p7 c7_p8 c7_scorp c7_p10 c7_p9 hatched_beanmoth c7_p4 c7_dusk beat_gus7 c7_arrived c7_hot c7_unzip c7_sweet c7_abel c7_true c7_supper c7_w1 c7_w2 c7_mug c7_specs c7_w3b c7_w3 c7_w4b c7_w4 c7_w5 c7_ride2 c7_shade c7_stamped
c7_grand c7_metant c7_calm c7_bye c7_done c8_in c8_hush4 beat_murmur c8_core=0 c8_felix beat_denise c8_crash c8_nav c8_blue beat_rivet c8_gotToaster c8_toastBack c8_doorfell c8_eng c8_call1 c8_ticket c8_letters c8_window c8_crisp
c8_l1 c8_l2 c8_pigeon c8_l3 hatched_silkmoth c8_cmd c8_meet c8b_met c8b_t1 c8b_vb c8b_vendo c8b_tour c8b_name="THE~TEN-YEAR~NAP" c8b_in c8b_corner c8b_ent=1 c8b_s1 c8b_r1 c8b_wool c8b_s2 c8b_r2 c8b_deal c8b_s3 c8b_r3 c8b_lunch
c8b_s4 c8b_won beat_elrey c8_theftSeen c8_dnwin c8_box=0 c8_robbed c8_vanGone c8_avenue c8_done c9_toast=1 c9_open c9_in c9_murmet c9_lift c9_l13 c9_13 c9_phones c9_dj c9_l27 c9_27 c9_osb c9_ride c9_comp=1 c9_asked c9_file c9_filed
c9_mgr c9_l39 c9_39 c9_jar_cricket c9_jar_orchid c9_pymmet beat_pym9 c9_jar_cicada c9_jar_honeybee c9_jar_watchbeetle c9_jar_dragonfly c9_lowmet beat_low9 c9_lever c9_dnmet c9_tryd=1 c9_picnic c9_dn c9_l40 c9_tucked c9_40 c9_talked
c9_tryw=1 c9_beat c9_fax c9_ate c9_king winksAsleep c9_home c9_roof c9_flown c9_stay c9_glove c9_done c10_in c10_small c10_lawn c10_mantis c10_sawshoe c10_tenpenny c10_insole c10_sawgnome c10_descant c10_boot c10_shod c10_bus
c10_queue c10_pass c10_onbridge c10_sawcity fi_mh_at=6174 c10_sawfarm c10_farmed c10_leafdone c10_posted c10_licence c10_siege1 c10_b1 c10_b2 c10_b3 c10_held c10_camp c10_led c10_marched c10_sawcourt c10_joined c10_crest c10_stair
c10_done c11_in c11_first c11_firstT c11_ear c11_e_pip c11_e_duo c11_e_rey c11_doorsaid c11_sang c11_round=3 c11_open c11_oldwon c11_moved c11_four c11_heartin c11_met c11_metT c11_nightin c11_f0 c11_f1 c11_f2 c11_f3 c11_f4 c11_f5
c11_f6 c11_f7 c11_noise=1 c11_jarset=0 c11_named c11_g1 c11_g2 c11_g3 c11_dark=1 c11_broke c11_take=1 c11_past c11_apol0 c11_apol c11_king c11_tapeon c11_tapeoff c11_blessed c11_wellin c11_torch c11_size=3 c11_frogup c11_gulp
c11_pipcall c11_done c11_sunrise c12_in c12_l_pip c12_l_fern c12_l_winks c12_l_felix c12_l_jesse c12_flap c12_landed c12_view c12_wet c12_hall c12_jq c12_late c12_box c12_f_a c12_f_b c12_f_c c12_f1=0 c12_f2=0 c12_f3=0 c12_perf
c12_h1=2 c12_t1 c12_h2=1 c12_t2 c12_t3 c12_qbeat c12_lane c12_ret c12_retbeat c12_fell c12_j1 c12_j2 c12_j3 c12_j4 c12_j5 c12_j6 c12_j7 c12_j8 c12_j9 c12_j10 c12_done c13_in c13_eye=2 c13_t=4 c13_plan c13_out c13_hm c13_n1 c13_n2
c13_n3 c13_ding c13_u_easel c13_u_bin c13_lawn c13_u_lawn c13_u_dan c13_in2 c13_aw c13_tin c13_typ c13_wx=1 c13_hs=1 c13_line=0 c13_eve c13_ev c13_cracked c13_k=6 c13_page c13_left c13_w=3 c13_done c14_in c14_q0 c14_w_moss c14_q1
c14_w_spore c14_q2 c14_w_cloud c14_q3 c14_w_ripple c14_ret c14_q4 c14_w_honey c14_q5 c14_w_neon c14_q6 c14_w_dune c14_q7 c14_w_colony c14_voted c14_fsaid c14_forced c14_qsaid c14_won c14_rollin c14_z0 c14_z1 c14_z2 c14_z3 c14_z4
c14_z5 c14_z6 c14_z7 c14_z8 c14_sig="767u0.267i2u0.c6cu0.gug6lul60.u9s6pcppsvvpvksk" c14_surv c14_tue c14_woke c14_sign2 c14_p_tomi c14_p_sal c14_p_clyde c14_p_iris c14_p_elrey c14_p_joad c14_p_felix c14_p_kit c14_seven
c14_hilldone c14_parcel c14_dusk=9305 c14_done gameDone *bunJesse *bunWendell *nose *sawHQ *well *antKnows *antSeen *choirHome *cricketsAsked *choirSang *napperBun *bunsAsked *bunsDone *goldSeen *goldCricket *canRope *sawDesk
*dotHi *bunSchool *schoolHi *schoolPrize *sumoDone *veteran *c1_no *it_m1 *it_m2 *it_m3 *it_m4 *it_m5 *it_w1 *it_w2 *it_w3 *it_w4 *it_w5 *beat_birdie *c2_meiFed *c2_fog *c2_whaleAt *c2_tessHi *c2_bonk *c2_enid *c2_socks *c2_halHi
*c2_fitz *c2_fitzHi *c2_whale *c2_duckMet *c2_duckTold *c2_duckHi *c2_roly *c2_rematch *it_l6 *it_l5 *c2_rk *po_pc_done *fish_boots *fish_bootsHome *fish_bootsTold *fish_lunch *fish_idaMet *fish_specs *fish_teeth *fish_key
*plunk_king *plunk_gold *plunk_big *plunk_jar *plunk_c2 *plunk_parcel *crumb_june0 *big_said_june *crumb_rod0 *crumb_pike0 *crumb_noll0 *crumb_noll_rest *crumb_noll1 *crumb_pier0 *plunk_five *plunk_n *crumb_gold *big_miss *big_met
*big_next *big_u *big_finn *big_pru *big_fitz *big_said_pru *big_said_fitz *big_said_doc *crumb_rod *crumb_pike *crumb_noll *crumb_pier *beat_ch06_noll *po_pc *crumb_june *derby_told *derby_duel *derby_hint *fi_stumpdoor
*fi_stumpAt *fi_mit *fi_mitAt *fi_scale *fi_fetch *fi_benball *fi_btn *fi_btnAt *fi_capsN *fi_stick *fi_loaf *fi_stn *fi_stb *fi_stp *fi_cas *fi_roll *fi_bs *fi_bn *fi_sw *fi_swn *fi_hp1 *fi_hp2 *fi_leo1 *fi_coins *fi_sn *fi_ss
*fi_sp *beat_c2_mo *beat_c2_dot *beat_c2_briggs *beat_c2_bea *c3kev *c3l_met *c3l_done *c3_gold *c3b_larva *c3m_done *c3_story *c3l_3 *c3l_2 *c3l_4 *c3l_1 *it_s1 *it_s3 *it_s4 *it_s5 *it_s6 *it_h1 *it_h2 *it_h3 *it_h4 *it_h5 *it_h6
*it_h7 *it_i1 *it_n1 *it_sp1 *it_o1 *it_b1 *fi_sp_song *fi_sp_gary *fi_sp_nibs *fi_sp_joke *fi_sp_coins *fi_sp_scope *fi_sp_shy *fi_sp_danced *fi_sp_date *fi_sp_dateat *fi_sp_stares *fi_sp_stare *fi_sp_sits *beat_flora *beat_twill
*c4_letter *c4_photo *c4_shh *c4_c_ceiling *c4_nan *c4_guest *c4_holes *c4_atlas *beat_atlasm *c4_lamp0 *c4_lamp *c4_star *c4_moon *c4_d1 *c4_slip *c4_doc *c4_view *c4_fell *c4_petal0 *c4_petal *c4_roar *c4_encore *c4_hung *it_c4a
*it_c4b *it_c4c *it_c4d *it_c4e *it_c4f *c4_star1 *c4_star2 *c4_star3 *noTravel *saf_lost1 *saf_rw *saf_i1 *saf_c1 *saf_h1 *saf_j1 *saf_dora *saf_ol *saf_shop1 *saf_cup *saf_s1 *saf_k1 *saf_stroll *saf_pa *saf_dk *saf_tel *saf_pl
*saf_nm *saf_p1 *saf_p2 *saf_p3 *c5_secret2 *c5_bit *c5_rye *c5_rye2 *c5_wrenok *c5_buzz1 *c5_buzz2 *c5_taste *c5_bed *c5_brn *c5_slip *c5_sec_nora *c5_sec_august *c5_bit0 *c5_bit1 *c5_bit2 *c5_wrongway *it_hm1 *it_hm2 *it_hm3
*it_hm4 *it_hm5 *it_hm6 *it_hm7 *it_hm8 *fund_full *fund_hum *fund_tap *fund_swung *fund_prize *fund_slid *fund_geoff *fund_checkin *fund_sailed *fund_lost *fund_wound *fund_open *fund_time *fund_face *fund_cone *fund_cones
*fund_best *beat_ch05_fennel *beat_ch05_perry *beat_ch05_wren *beat_ch05_barry *ch06_good *ch06_blue *ch06_vend *ch06_view *ch06_shook *ch06_nav *ch06_dot *ch06_dotdone *beat_ch06_dot *ch06_case *ch06_cat *ch06_comet *ch06_slip
*ch06_cows *ch06_pk1 *ch06_pk2 *ch06_pk3 *ch06_pk4 *ch06_pk5 *ch06_pk6 *ch06_pk7 *ch06_pk8 *c7_dentseen *c7_wrong *c7_oom *c7_rug *c7_bloom *c7_derby *c7_up *c7_pushed *it7_r1 *it7_r2 *it7_r3 *it7_p1 *it7_p2 *it7_p3 *it7_p4 *fi_m0
*fi_m4 *fi_dripsaid *fi_dripmet *fi_dripat *fi_cake1 *fi_cake2 *fi_cakeout *fi_cake3 *fi_radio *fi_rock *fi_rockN *fi_rockend *fi_red *fi_owlt *fi_owl *beat_rest_race *c8_scope *c8_slip *c8_gold *c8_bo *c8_hushed *c8_i1 *c8_i2
*c8_i3 *c8_i4 *c8_i7 *c8_i5 *c8_i6 *c8_i9 *c8_i10 *c8_i11 *kingBug=0 *c8b_finger *c8b_photo *c8b_jewel *c8b_plant *c8b_unseen *c8b_tix *c8b_sheet *c8b_mo *c8b_bed *c8b_moose *c8b_cup *c8b_ot *c8b_chess *c8b_from *c8b_wr *c8b_book
*c8b_piano *c8b_ladder *c8b_crowned *c8b_champ0 *c8b_exh *c8b_top_strider *fi_edna *fi_swung *fi_swungtop *fi_barmet *fi_piped *fi_photos *fi_hatknock *fi_count0 *fi_count1 *fi_coated *fi_count2 *fi_liftrides *fi_statue *fi_laughed
*fi_ralphgone *beat_cj1 *beat_husband *beat_intern *c9_slip *c9_woke *c9_recep *c9_fog *c9_gordon *c9_derek *c9_bar *c9_hall *c9_yog *c9_pod *c9_polly *c9_blue *c9_reply *c14_winksmoved *c9_it1 *c9_it2 *c9_it3 *c9_piece *c9_it4
*c9_it5 *c9_it6 *c9_it7 *c9_it9 *c10_grass_no *beat_termites *beat_sunny *c10_snout *c10_lane *c10_crumb *beat_warden *beat_barrel *c10_antname *c10_larva *c10_larva2 *c10_larva1 *c10_stairhum *c10_leaf *beat_hand *c10_slip
*c10_beer *beat_cook *c10_sawarmy *it_ug1 *it_ug2 *it_ug3 *it_ug4 *it_ug5 *it_ug6 *it_fo1 *it_fo2 *it_fo3 *it_fo4 *it_fo5 *it_ff1 *it_ff2 *it_ao1 *it_ab1 *it_sh1 *it_gh1 *it_ac1 *it_ac2 *it_ac3 *it_co1 *fi_mh *fi_dom_down
*fi_dom_at *fi_dom *fi_sg *fi_sgn *fi_sgp *fi_cr *fi_dand *fi_orchid *fi_shots *fi_pl *fi_mbrock *c11_sal *c11_knock *c11_knock0 *c11_gladys *c11_ant *c11_slip *c11_lid *c11_visit *c11_wishes *c11_frog0 *c11_frog *c11_i1 *c11_i2
*c11_i3 *c11_i4 *c11_i5 *c11_neverr *c12_stein *c12_elrey *c12_rev *c12_moonpost *c12_seven *c12_seven_t *c12_quib *beat12_agent *beat12_coat *c12_slip *c12_strike *c12_squint *beat12_round *c12_dl *c12_m1 *c12_m2 *c12_m3 *c12_d1
*c12_d2 *c12_d3 *c12_d4 *c12_s1 *c12_s2 *c12_x1 *c12_x2 *c12_x3 *beat_ch12_kit *beat_ch12_hop *c13_mm *c13_wrapgift *c13_typbye *c13_goods *c13_nedgift *c13_said *c13_agn *c13_dan *c13_ned *c13_cat *c13_planted *c13_lot *c13_wl
*c13_bench *c13_x_sh *c13_spud *c13_hole *c13_desk *c13_wt *c13_team=0 *c13_p3 *c13_p1 *c13_p2 *c13_u_pip *c13_u_urn *c13_x_ch13_ned *c13_u_well *c13_u_puddle *c13_heard *c13_wrap *c14_king *fruit *sawCredits *tipType *tipNet
*tipRing *po_on *po_track *po_ptl *po_party *fi_far_golf *fi_far_golf2 *fi_far_mate *fi_far_dotmet *fi_far_down *fi_far_shout *fi_far_waltgo *fi_far_waltmet *fi_far_rumor *fi_far_card *fi_far_tube *fi_far_tubebug *fi_far_chalkhat
*fi_far_chalk *fi_far_walk *fi_far_brolly *fi_far_wetat *fi_far_sky *fi_far_up *fi_far_diver *fi_far_tall *fi_far_wires *fi_far_cowhi *fi_r_steer *fi_r_dirt *fi_r_dirtat *fi_r_tub *fi_r_sheep *fi_r_sheepb *hap_fi_pot *hap_fi_brolly
*hap_fi_isle *hap_fi_caddis *hap_sp_gnats *hap_sp_drizzle *hap_fi_mirage *hap_fi_beeshow *hap_fi_basket *hap_fi_moth *hap_fi_bed *hap_fi_crumbs *hap_fi_far_cow *hap_fi_far_shoe *hap_fi_r_geese *hap_fi_r_blimp *hap_fi_r_whale
*hap_fi_r_fireflies *hap_fi_r_puff *hap_fi_r_circle *hap_fi_r_plank *hap_fi_r_line *hap_fi_r_waggle *hap_fi_r_dust *hap_fi_r_cat *hap_fi_r_twin *hap_fi_r_balloon1 *hap_fi_r_balloon2 *hap_fi_r_dirt1 *hap_fi_r_dirt2 *hap_fi_r_tub1
*hap_fi_r_tub2 *hap_fi_r_sheep1 *hap_fi_r_sheep2 *hap_fi_r_sheep3 *hap_snail *hap_fallingstar *hap_bottle`,
    moves:`Bite,Ambush,Headbutt,Roll Out,Curl Up,Wing Case,Jaw Lock,Horn Toss,Snip Snap,Mighty Lift,Dung Ball,Knock Knock,Jewel Flash,Shell Slam,Ground Pound,Raptor Strike,Champion Throw,Trample,Lose Your Head,Titan Press,All Hail,Gust,
Flicker,Swift Dart,Pollen Puff,Wing Buffet,Scale Dust,Lullaby,Waggle Dance,Tailwind,Buzz Saw,Swarm Call,Long Migration,Moonbeam,Dive Bomb,Interceptor,Loud Hour,In Sync,Royal Decree,Hurricane,One Day Only,Splash,Surface Skate,Ripple,
Dizzy Whirl,Air Bubble,Pebble Armor,Drain Gurgle,Rowing Kick,Toe Biter,Jet Stream,Undertow,Gone Fishing,Tun Mode,Tidal Slam,Deep Pressure,Monsoon,Spore Puff,Silk Shot,Furcula Flip,Slime Trail,Sleepy Spores,Compost,Cocoon,Blend In,
Root Drain,Dig,Leaf Cutter,Hundred Feet,Sand Trap,Fungal Bloom,Glue Cannon,Flower Trap,Zombie Spores,Landslide,Sting,Venom Spit,Stink Cloud,Numbing Jab,Pounce,Blood Sip,Itch,Cyanide Curl,Pincer Snap,Burning March,Barbed Tail,
Bad Mood,Toxin,Trapdoor,Fang Rush,Deep Sting,Boiling Spray,Cow Killer,Last Nerve,Twenty-Four Hours,Static,Paper Cut,Bean Hop,Zero Gravity,Radio Hiss,Hush,Please Hold,Overclock,Tractor Beam,Half-Life,Meteor Flick,Return Stamp,
Express Delivery,Red Tape,Surprise Inside,Comet Tail,Death Ray (Mild),Deafening Quiet,Black Hole`,
    bugs:`firefly 9:v?BEIK ambush !#%*r,137 strider MNtOTXZ[ ladylarva !s%*( bee 9q<@BCFK glassworm M:PQVhE[ monarch ^e_9>}DFK cricket 9;?%BFHK ladybug !s%=)1C5 waterbug M!UtWZ[] worm ^bdhgk2p larva M!V*WZ stinkbug !s%)x125 boatman MO?TWHZ]
backswim MNtTQXZ] mosquito MPwQV fungus ^!di)lop carrion !sd*1g27 slug ^bdgrlmp shroomfly ^;cgBlo millipede ^(gxjl2p mayfly 9;O@BFL grub !(%h* pillbug !(&d1h27 tentcat ^_eiCmp cicada 9%?BhCHK treehopper !%(+t145 clothesmoth 9_>B?EK
silverfish ^Ç;ihÓo atlas 9>_=rEFK luna 9>_?EDFK honeybee 9q@<BCFJ raft MN_OXÀZ] darkbeetle !(M%1V27 lacewing 9!;vBEFK silkmoth ^_%de9>?EmK desertant qu!zh{ÁÄ mosquitoad MPwtvB}ÁÄ stag !%*)+1h47 antlionfly ^!b*hk;FK dlocust 9!;iCDFK
scarab !%d.-24p leafcutter ^!dizlop dragonfly M!V*;GAK hawkmoth 9;>+BDFK beanmoth ÆÈ>ÉÏÕÖÙ velvetant q%t){|Ã cockroach !#s&1d25 stickbug ^fsignp springtail ^adcgÐo aphid ^bdgCcl weevil !%,i+247 bombardier s!r)xÂ} mantis !#,fi36
velvetworm ^b_gymp molecricket !%?h12p7 glowworm ^_:gclEo cometfly Æ;ÉÐÍÕFÙ tardigrade MYORÉWÐ[ cocoon ^e_%gd silkworm ^_%deg silkcocoon ^_%deg diver M!QV*WZ[ whirligig MPNsVWZ] caddis MR_O1WZ[ hercules !(%h*+-47 elephant !%(+-2k47
orchid ^#<ifn3o yellowjacket qr;t{|ÁÄ hornet q!ry|{ÁÄ queenbee 9q@<BCJK crabspider q#rfy}Àn antlion ^!b*hkÀp scorpion q!ry){ÁÄ camelspider qu*yh|ÀÄ jewel !:)%01E5 housefly 9;sBACFK jumper qu_t@ÀÁÄ termite ^!dbhkmp bedbug qwvs#}À
drainfly MbS;WlZ] rhino !%(+-h247 centipede qurj}ÀÁÄ armyant q!rz*{ÁÄ bullet q!ty|{Å weaver !_#,i145 antqueen !(%dz2J5 watchbeetle !%(/?1H5 trapdoor q_ry~ÀkÄ isopod M(O&W1[] radiocockroach Æ!ÊÎÍÕÖÙ cyberant ÆqÍÎÐyÖÙ
fruitfly Æ;ÉÊBÕÖ igbean ÆÈ(ÉÏ quietmite ÆËvÏÐØ nullmoth ÆË>ÏEØÙ stamptick ÇvÌÑÓ}ÒÖ mimic Æ#ÇÔ)ÓÙ holebeetle Æ(ÉÎÏ2Ù redtape ÇË_ÌÓÏÑØ king !(&d1h2J8 waterscorpion M#QUgX3] bellspider q_QyX}ÀÁ hellgrammite M!Uhj,Z dobsonfly M!Uh=,F4K
rattail ^bQgShe dronefly ^bQgSh@FK moneyspider 9_tDACmK tigerbeetle !;*,hÒ35 fairyshrimp M;PTYjZ] waterflea MÈ%OVCÍZ] horseshoe M%(hW1EZ7 titan !%)*-457 triops MROYWZ[] railworm _:bhj0op deathhawk 9>?BEH|K giantbee q9*BmFJ5
tarhawk qut{|ÁÄÅ hisser %(s/14Â7 antmimic !ufÇÒÔÀÖ`,
    items:`berry bugnet silknet thornoil chrysalis slip crumbrod lakerake lakeweed shinyrock honey leafwrap larvaplate truffle parknet growjelly honeynet saf_number picnic madhoney coffee igbean digscroll metal orb wire gravcore jelly silkpod
nectar shrinkcap exampass bottlecap blessing ticket waxcoat citronella sugarwater scrap goldcrumb ch09_piece po_list po_vote po_yesnet po_dust po_scroll po_parcel po_notes po_gum po_slips`,
    maps:`dept ENTOMOLOGY DEPT.|mosswick MOSSWICK VILLAGE|museum YOUR HOUSE (ADULTS 5 COINS)|mossywoods MOSSY WOODS|murkypond MURKY POND|lilyport LILYPORT|barbs BARB & CLYDE'S|salpalace THE PALACE|lily_boats THE BOATHOUSE|
lily_inn THE DRY SOCK INN|hollow MUSHROOM HOLLOW|sporeham SPOREHAM|inn_spore THE FORTY WINKS|house_oyster GRANNY OYSTER'S|irislab IRIS'S LABORATORY|pigsty LE STY|shop_spore MOREL & DAUGHTERS|high HIGH, HIGH, HIGH|
highroom YOUR HOUSE|highunder UNDER THE BED|highstage THE STAGE AT THE TOP|hivemeadow HIVE MEADOW|safarilodge BUG-OFF LODGE|safaripark THE PARK|hive THE HIVE|sanctum THE SANCTUM|ship THE SHIP|shipbridge THE BRIDGE|shiphold THE HOLD|
shipquarters CREW QUARTERS|wreckage THE WRECK|joadsrest JOAD'S REST|teatent CLOVE'S TEA TENT|abeltent HONEST ABEL'S|whitenight TEN YEARS AGO|joadtent JOAD'S BIG TENT|antlionpit THE PIT|mushicity MUSHI CITY|felixlab DR. OKAFOR'S LAB|
taxioffice CENTRAL CABS|neonrow NEON ROW|toastershop NEON ROW TOASTERS|postoffice MUSHI CITY POST OFFICE|cocoonflat COCOON COURT, APARTMENT 3B|mushistore MUSHI STORE, GROUND FLOOR|mushistore2 MUSHI STORE, TOYS AND PANTS|
storeroof MUSHI STORE, THE ROOF|bugdome THE BUG DOME|domehall HALL OF CHAMPIONS|domelocker BUG DOME, LOCKER ROOM|domearena BUG DOME, RINGSIDE|swatlobby SWATCO TOWER, GROUND FLOOR|swatdisco|swatoffice FLOOR 27, COMPLAINTS|
swatlabs FLOOR 39, COLLECTIONS|swattop FLOOR 40|swatroof THE ROOF|undergrass THE UNDERGRASS|shoehouse THE BIG SHOE|gnomehall THE GNOME|formica FORMICA|antoffice LEAFCUTTER OFFICE|fungusfarm FUNGUS FARM|armycamp ARMY CAMP|
antcourt THE COURT OF WE|underroot UNDERROOT|heart THE HEART|hollow_past MUSHROOM HOLLOW|wishwell THE WISHING WELL|ch12_bridge THE SHIP|moon THE MOON|depot THE UNIVERSAL DEPOT|sorting THE SORTING FLOOR|deadletters DEAD LETTERS|
quietward WARD ONE|quietvillage MOSSWICK VILLAGE|quiethouse YOUR HOUSE|quietaway AWAY|courtroom THE HEARING ROOM|everywhere EVERYWHERE|kinghill THE HILL|jessehouse JESSE'S HOUSE|piphouse PIP'S HOUSE|shop_moss DOT'S GENERAL|
ch01_bakery THE NAPPER BAKERY|school MOSSWICK SCHOOL|margocabin MARGO'S CABIN|lily_tackle BAIT & SWITCH|lily_light LILYPORT LIGHT|house_button BUTTON'S HOUSE|beehouse THE BEEKEEPERS'|honeyshop THE JAR|wreckcabin INSIDE THE WRECK|
oomtent MADAME OOM SEES|dunetent DUNE GENERAL|cornershop THE CORNER STORE|cocoonhotel HOTEL COCOON|arcade MO'S ARCADE|cafe OTTO'S|aphidbar THE HONEYPOT|po_hall THE HALL OF NAPS|fi_lostballs WHERE THE BALLS GO|
fi_seaside THE SMALLEST SEA|fi_sp_show THE LITTLE STAGE|fi_drivein THE SMALLEST DRIVE-IN|fi_yard BETWEEN THE TOWERS|fi_hatclub A ROOM WITH NO NAME|fi_musicbox THE MUSIC BOX|fi_far_moonsong INSIDE THE MOON`,
    finds:`fi_seesaw mosswick|fi_stump mosswick|fi_mittens mosswick|fi_logs mossywoods|fi_lostballs fi_lostballs|fi_sticks mossywoods|fi_puddle mossywoods|fi_button museum|fi_play school|fi_breadcat ch01_bakery|fi_caps shop_moss|fi_pot|
fi_brolly|fi_stones murkypond|fi_sea fi_seaside|fi_boat fi_seaside|fi_frogs lilyport|fi_switch lily_tackle|fi_shadow lily_light|fi_hat lily_inn|fi_bucket lily_boats|fi_orange safaripark|fi_hedge safaripark|fi_mirror salpalace|
fi_isle|fi_caddis|sp_chimes sporeham|sp_gary sporeham|sp_stage fi_sp_show|sp_scope hollow|sp_limbo hollow|sp_dancers hollow|sp_date pigsty|sp_stare house_oyster|sp_train highunder|sp_cloud high|sp_gnats|sp_drizzle|
fi_movie fi_drivein|fi_drip hive|fi_cake joadsrest|fi_radio beehouse|fi_wrap shiphold|fi_rock wreckage|fi_camel joadsrest|fi_glass antlionpit|fi_owl wreckage|fi_door abeltent|fi_skate hivemeadow|fi_mirage|fi_beeshow|fi_yard fi_yard|
fi_minibar cocoonhotel|fi_pipes neonrow|fi_booth arcade|fi_hats fi_hatclub|fi_thread neonrow|fi_count mushistore2|fi_whale mushicity|fi_lift mushistore|fi_statue mushicity|fi_clock cafe|fi_basket|fi_moth|fi_musicbox fi_musicbox|
fi_dandelion undergrass|fi_orchid undergrass|fi_catapult armycamp|fi_mushhouse fungusfarm|fi_domino formica|fi_glowsky underroot|fi_planes swatoffice|fi_jar swatlabs|fi_valve swatroof|fi_suggest antoffice|fi_bed|fi_crumbs|
fi_far_golf moon|fi_far_chess moon|fi_far_cave fi_far_moonsong|fi_far_tube depot|fi_far_globe deadletters|fi_far_chalk quietvillage|fi_far_wet po_hall|fi_far_stars kinghill|fi_far_diver lilyport|fi_far_lunch joadsrest|
fi_far_wires mushicity|fi_far_cow|fi_far_shoe|fi_r_geese|fi_r_blimp|fi_r_whale|fi_r_fireflies|fi_r_puff|fi_r_circle|fi_r_plank|fi_r_line|fi_r_waggle|fi_r_dust|fi_r_cat|fi_r_twin|fi_r_balloon1|fi_r_balloon2|fi_r_dirt1|fi_r_dirt2|
fi_r_tub1|fi_r_tub2|fi_r_sheep1|fi_r_sheep2|fi_r_sheep3|snail|fallingstar|bottle`,
    gear:`cap none red jeans backpack pajama net rake papercrown guitar beeveil bee ch05_brenda alien courier poncho luchador swathelm antcap crown royal safari straw beanie capcap antennae bucket saf_spotter saf_duck bedhead fi_quiethat
fi_acorn fi_cowboy fi_napkin fi_goldhat fi_thimble fi_far_knit fi_far_swimcap vest raincoat field neon fi_sweater khaki brown black jar magnifier`,
    things:`boot_left boot_right bottle_letter glasses tooth_mug key_rusty chest spoon coin_wish crown_paper phone_old can swatter hook umbrella sock`,
    scores:`strider ch03float ch03plate runner cicada ch06_crane sudoku dragonfly dungball1 flight sorting`,
    met:`The mix-up|It insisted|It came back for the cookie|A gift from Jesse|The ring|Before the long nap|Borrowed from an angler`,
  };
  /** The two texts of the lesson: first the names, then a made-up save half way through the story. Any order, any number and any comma in here counts, so leave it as it is. */
  function lesson(){
    let seed=7;const r=n=>(seed=seed*16807%2147483647)%n,yes=p=>r(100)<p,q=JSON.stringify,cut=(t,by)=>t.split(by).map(w=>w.trim()),some=(l,p)=>l.filter(()=>yes(p));
    const each=(l,f)=>'{'+l.map(k=>`"${k}":${f(k)}`).join(',')+'}',list=(l,f)=>'['+l.map(f).join(',')+']';
    const moves=cut(WORDS.moves,','),b=cut(WORDS.bugs,/\s+/),bugs=[];for(let i=0;i<b.length;i+=2)bugs.push({id:b[i],moves:[...b[i+1]].map(c=>moves[SIGNS.indexOf(c)])});
    const pair=none=>w=>{const i=w.indexOf(' ');return i<0?[w,none]:[w.slice(0,i),w.slice(i+1)];},maps=cut(WORDS.maps,'|').map(pair('')),finds=cut(WORDS.finds,'|').map(pair('mosswick')),items=cut(WORDS.items,/\s+/),gear=cut(WORDS.gear,/\s+/),things=cut(WORDS.things,/\s+/),scores=cut(WORDS.scores,/\s+/),met=cut(WORDS.met,'|'),ids=bugs.map(b=>b.id);
    const odd={},value={},flags=cut(WORDS.flags,/\s+/).map(w=>{const x=w[0]==='*',[k,v]=cut(x?w.slice(1):w,'=');odd[k]=x;value[k]=v?v.replace(/~/g,' '):'true';return k;}),flagged=l=>each(l,k=>value[k]);
    const names=`{"box":${list(bugs,(b,i)=>`{"id":"${b.id}","moves":${q(b.moves)},"met":${q(i<maps.length?maps[i][1]:met[(i-maps.length)%met.length])}}`)},"seen":${each(ids,()=>1)},"bag":${each(items,()=>1)},"had":${each(items,()=>1)},"flags":${flagged(flags)},"gearOwned":${each(gear,()=>1)},"visited":${each(maps.map(m=>m[0]),()=>true)},"finds":${list(finds,f=>`{"id":"${f[0]}","map":"${f[1]}"}`)},"got":${each(some(ids,40),()=>'{"n":1,"best":10.6,"s":1}')},"things":${each(things,()=>1)}}`;
    let uid=0;const hero=(b,lv)=>{const at=Math.max(0,Math.min(b.moves.length-4,Math.floor(lv/7)-2));uid++;return`{"uid":${uid},"id":"${b.id}","lv":${lv},"xp":${yes(20)?0:r(lv*lv)},"nick":${uid===3?'"KING"':uid===7?'"Zip"':'null'},"gold":${uid===9},"iv":{"hp":${r(13)},"atk":${r(13)},"def":${r(13)},"spd":${r(13)}},"moves":${q(b.moves.slice(at,at+4))},"met":${q(uid<5?met[uid-1]:yes(9)?'':maps[r(60)][1])},"kin":0,"status":null,"hp":${lv*2+r(lv)}${uid===4?',"key":"king"':''}}`;};
    const team=[0,3,5,6,16,37].map(i=>bugs[i]),known=some(ids.slice(0,90),70),had=some(items,60),party=list(team,b=>hero(b,28+r(9))),box=list([...Array(20)],()=>hero(bugs[r(90)],4+r(30))),crests=['moss','ripple','spore','cloud','honey','dune','neon','colony'];
    const save=`{"v":3,"name":"ROBIN","map":"mosswick","x":28,"y":25,"dir":"down","party":${party},"box":${box},"seen":${each(known,()=>1+r(12))},"caught":${each(some(known,30),()=>1+r(3))},"bag":${each(some(items,45),()=>1+r(9))},"had":${each(had,()=>1)},"money":5110,"crests":${q(crests)},"crestTeam":${each(crests,k=>{const i=crests.indexOf(k);return list(team.slice(0,3+i),(b,j)=>`{"id":"${b.id}","lv":${8+i*5+r(3)-j},"gold":false}`);})},"flags":${flagged(flags.slice(0,300).filter(k=>!odd[k]||yes(35)))},"quest":"c8_core","gear":{"hat":"cap","jacket":"red","pants":"jeans","tool":"net"},"gearOwned":${each(gear.filter((g,i)=>i<8||yes(40)),()=>1)},"rest":{"map":"mosswick","x":28,"y":25,"dir":"down"},"visited":${each(some(maps.slice(0,70),85).map(m=>m[0]),()=>true)},"repel":0,"lure":0,"goldDex":{},"hatching":[],"finds":${list(some(finds,18),f=>`{"id":"${f[0]}","map":"${f[1]}"}`)},"read":{"odd":12,"fish":3},"fish":{"casts":41,"got":${each(some(ids,9),()=>`{"n":${1+r(9)},"best":${10+r(60)}.${1+r(9)},"s":${1+r(3)}}`)},"things":${each(some(things,40),()=>1+r(2))},"maps":{"mossywoods":12,"murkypond":4},"row":0,"pulls":33,"fz":1,"fzn":0,"fzb":0,"jar":3,"small":2,"line":[],"derby":{"n":2,"wins":1,"best":91,"long":31,"avg":80,"got":{"p2":1,"m80":1}}},"stats":{"steps":18605,"battles":131,"wins":97,"catches":21,"golden":1,"perfect":160,"time":4866.966666666206,"swats":3,"scores":${each(scores,()=>r(3)?100:r(90))}},"uid":${uid+1},"savedAt":1790000000000,"hum":75,"swarm":[],"aid":"k3v9x0q2ab","trail":"b7k2p.3 x09dw.11 5h1mz.2"}`;
    return[names,save];}

  // ── numbers ── whole numbers only: a phone that rounds differently would read a different save.
  // LOGIT[p] is how sure p is (0 = no idea), CHANCE[x+2816] the way back. Both from a short table, so nothing depends on Math.exp.
  const CURVE=[1,2,3,5,8,13,22,36,60,98,162,267,439,720,1179,1921,3108,4971,7812,11955,17625,24743,32768,40793,47911,53581,57724,60565,62428,63615,64357,64816,65097,65269,65374,65438,65476,65500,65514,65523,65528,65531,65533,65534,65535],CHANCE=new Uint16Array(5632),LOGIT=new Int16Array(4096);
  for(let i=0;i<5632;i++){const k=i>>7,r=i&127;CHANCE[i]=CURVE[k]*(128-r)+CURVE[k+1]*r>>7;}
  for(let i=0,at=0;i<5632;i++)for(;at<=CHANCE[i]>>4;at++)LOGIT[at]=i-2816;
  // How often 0 and 1 came in one place, and which came last, all in one byte. NEXT[state*2+bit]: the state after it. TIMES: how much it has seen. FIRST: a first guess at the chance of a 1.
  const NEXT=new Uint8Array(512),FIRST=new Int32Array(256),TIMES=new Uint8Array(256);
  {const id={0:0},L=[[0,0,0]],LIM=[30,12,8,6],LESS=[0,1,2,2,3,3,4,4,4,5,5,5],fits=(a,b)=>Math.max(a,b)<=LIM[Math.min(a,b,3)];
    for(let i=0;i<L.length;i++)for(let y=0;y<2;y++){let[a,b]=L[i];if(y){b++;if(a>2)a=LESS[Math.min(a,11)];}else{a++;if(b>2)b=LESS[Math.min(b,11)];}
      while(!fits(a,b))if(a>b)a--;else b--;const k=a*4096+b*2+y;if(id[k]===undefined){id[k]=L.length;L.push([a,b,y]);}NEXT[i*2+y]=id[k];}
    L.forEach(([a,b],i)=>{TIMES[i]=a+b;FIRST[i]=Math.floor((b*10+4)*4194303/((a+b)*10+8))*1024;});}
  const RATE=new Int32Array(256);for(let i=0;i<256;i++)RATE[i]=16384/(i+i+3)|0;
  /** A chance (22 bits) and how often it was tried (10 bits) in one number; it moves quickly at first and slowly later */
  function learn(R,i,y){const v=R[i],n=v&1023;R[i]=v+(Math.imul((y<<22)-(v>>>10)>>3,RATE[n])&~1023)+(n<255?1:0);}
  function mix(a,b){let h=Math.imul(a,0x2c1b3c6d)+Math.imul(b,0x297a2d39)|0;h^=h>>>15;return Math.imul(h,0x9e3779b1)>>>2;}
  const nameOf=w=>{let h=3;for(const c of'"'+w+'"')h=mix(h,c.charCodeAt(0));return h;},ID=nameOf('id'),MOVES=nameOf('moves'),SEEN=nameOf('seen'),CAUGHT=nameOf('caught'),TEAM=nameOf('crestTeam');

  // N ways of looking at the next byte, IN opinions in all. SURE: from here on one yes will do instead of eight bits. PATIENCE: how much looking around in lists one text may cost
  const N=5,IN=N+7,TB=22,DEEP=64,SURE=63000,LIST=2048,PATIENCE=6e6,TWIST=4,FLIP=6;
  /** Everything the model knows. Reading the lesson fills it once, and every save starts from a copy of that. */
  function blank(){
    const M={T:new Uint8Array(1<<TB),S:new Int32Array(N*256),W:new Int32Array(1024*IN).fill(17000),V:new Int32Array(1024*IN).fill(17000),ML:new Int32Array(64),LL:new Int32Array(2048),SL:new Int32Array(128),FL:new Int32Array(12288),FW:new Int32Array(432),
      MH:new Int32Array(65536),PC:new Uint8Array(262144),PN:new Uint8Array(262144),buf:new Uint8Array(1<<17),next:new Int32Array(1<<17),used:new Int32Array(1<<17),sec:new Map(),cnt:new Map(),pos:0,serial:1};
    const c=(a,b)=>Math.floor(a*4194303/b)*1024;
    for(let i=0;i<N;i++)M.S.set(FIRST,i*256);for(let i=0;i<64;i++)M.ML[i]=c(i*2+3,i*2+5);for(let i=0;i<2048;i++)M.LL[i]=c((i&7)*2+3,(i&7)*2+5);for(let i=0;i<128;i++)M.SL[i]=c((i&31)*2+1,64);M.FL.fill(c(3,4));for(let i=0;i<432;i++)M.FW[i]=(i&3)<3?26000:0;return M;}
  /** The same again, to work on. Made by blank() too: engines are slow with two objects that only look alike. */
  function copy(M){const C=blank();for(const k in C)if(typeof C[k]==='number')C[k]=M[k];else if(C[k].set&&C[k].fill)C[k].set(M[k]);else M[k].forEach((v,i)=>C[k].set(i,v));return C;}
  function room(M,n){while(M.buf.length<n)for(const k of['buf','next','used']){const o=M[k],b=new o.constructor(o.length*2);b.set(o);M[k]=b;}}

  // ── the coder ── the chances and what really came go in, a string of bits comes out, and the other way round. Two whole numbers close in on one place between 0 and 2^32.
  const LEARN=0,WRITE=1,READ=2;
  function coder(mode,bytes){const C={mode,n:new Float64Array([0,4294967295,0]),out:[],src:bytes,at:0};if(mode===READ)for(let i=0;i<4;i++)C.n[2]=C.n[2]*256+(bytes[C.at++]|0);return C;}
  /** One yes (1) or no (0) that is a yes p times in 65536. Reading gives back what it was, else it is y. */
  function ask(C,p,y){if(C.mode===LEARN)return y;const n=C.n,m=n[0]+Math.floor((n[1]-n[0])*p/65536);if(C.mode===READ)y=n[2]<=m?1:0;if(y)n[1]=m;else n[0]=m+1;
    while(((n[0]^n[1])&0xff000000)===0){if(C.mode===READ)n[2]=(n[2]<<8|(C.at<C.src.length?C.src[C.at]:0))>>>0;else C.out.push(n[1]>>>24);C.at++;n[0]=n[0]<<8>>>0;n[1]=(n[1]<<8|255)>>>0;}
    return y;}
  /** The fewest bits that mean this place, whatever is written after them */
  function finish(C){for(let k=1,s=2147483648;;k++,s/=2){const v=Math.ceil(C.n[0]/s)*s;if(v+s-1<=C.n[1]){C.out.push(v>>>24,v>>>16&255,v>>>8&255,v&255);return(C.out.length-4)*8+k;}}}

  // ── lists ── the names in an object, or the things in an array. Saves are full of lists that are nearly the same as an older one: X keeps where we are in each.
  function state(M){const I=()=>new Int32Array(DEEP);return{A:0,B:0,far:0,hit:0,naming:0,f:-1,sn:-1,sc:0,work:0,pos:M.pos,
    // the last four bytes, the longest match (where, how long), how often in a row we were right
    c1:0,c2:0,c3:0,c4:0,mp:0,ml:0,luck:0,
    // where in the JSON: in a string? how deep? which field (key), which one before it (prev), the last id (who). role: 0 a name comes, 1 a value, 2 after a bracket, 3 a thing in an array.
    // cur: what of the present name or value is there already. vp, vs, vm: the last value of the same field, where this one starts, and is it still the same?
    str:0,esc:0,d:0,cur:3,prev:0,key:0,who:0,role:0,wid:0,vp:0,vs:0,vm:0,LV:new Int32Array(4096),ks:new Int32Array(DEEP),ob:new Uint8Array(DEEP),
    cx:new Int32Array(N),bs:new Int32Array(N),st:new Int32Array(IN),hist:new Int32Array(512),cp:new Int32Array(LIST),cw:new Int32Array(LIST),
    // for each open list. fd: how deep, fT: where this entry starts, fR: where the same list stood before, fP: the entry we expect next, fQ: one we passed over, fI: our mark on used ones, fh, fg: how well the two did, fo: 1 names, 2 objects in an array, fn: how many entries
    fd:I(),fT:I(),fR:I(),fP:I(),fQ:I(),fI:I(),fh:I(),fg:I(),fhit:I(),fo:I(),fK:I(),fS:I(),fn:I()};}
  function entry(X){const f=X.f;X.A=X.fP[f];X.B=X.fQ[f];if(X.B===X.A)X.B=0;X.far=0;X.hit=0;X.naming=1;X.fT[f]=X.pos;X.sn=-1;X.sc=0;}
  /** The name is complete. Which one was it? */
  function named(X,M){const f=X.f;X.hit=X.A?X.far?X.A:1:X.B?2:0;if(X.hit)M.used[X.hit===1?X.fP[f]:X.hit===2?X.fQ[f]:X.hit]=X.fI[f];}
  function free(X,M,p){while(p&&M.used[p]===X.fI[X.f]&&X.work<PATIENCE){p=M.next[p];X.work++;}return p;}
  /** The entry is over: what comes after it? */
  function over(X,M){const f=X.f,h=X.fh[f],g=X.fg[f],p=X.fP[f];X.fn[f]++;
    if(X.hit===1){X.fP[f]=free(X,M,p);X.fh[f]=(h<<1|1)&7;X.fg[f]=g<<1&7;}
    else if(X.hit===2){X.fP[f]=free(X,M,X.fQ[f]);X.fQ[f]=p;X.fh[f]=(g<<1|1)&7;X.fg[f]=h<<1&7;}
    else if(X.hit){X.fQ[f]=p;X.fP[f]=free(X,M,X.hit);X.fg[f]=h<<1&7;X.fh[f]=1;}
    else{X.fh[f]=h<<1&7;X.fg[f]=g<<1&7;}}
  /** A list opens. K: its name */
  function begin(X,M,K,o){if(X.f>=0)X.fhit[X.f]=X.hit;const e=++X.f,pos=X.pos;X.fd[e]=X.d+1;X.fR[e]=X.fP[e]=M.sec.get(K)||0;X.fQ[e]=X.fg[e]=X.fn[e]=0;X.fI[e]=++M.serial;X.fh[e]=3;X.fo[e]=o;X.fK[e]=K;X.fS[e]=pos;entry(X);}
  /** It closes: if it was the longest of its name, the next one is compared with it */
  function end(X,M){const{sec,cnt}=M,f=X.f,K=X.fK[f];if(X.pos-1>X.fT[f]){const m=++X.fn[f];if(!sec.get(K)||m>=cnt.get(K)){sec.set(K,X.fS[f]);cnt.set(K,m);}if(K===SEEN){sec.set(CAUGHT,X.fS[f]);cnt.set(CAUGHT,m);}}
    X.f=f-1;X.A=X.B=0;X.naming=0;X.sn=-1;X.sc=0;if(f)X.hit=X.fhit[f-1];}
  function tree(X,M){const{hist,cp,cw}=X,buf=M.buf,sn=X.sn;X.work+=99;hist.fill(0);for(let i=0;i<X.sc;i++)hist[256+buf[cp[i]+sn]]+=cw[i];for(let b=255;b;b--)hist[b]=hist[b*2]+hist[b*2+1];}
  /** Not the one we expected: who else in the list starts like this? The nearer to where we are, the likelier; one that was there already hardly. */
  function others(X,M,c0,bit,not){const f=X.f,at=X.fT[f],L=X.pos-at,buf=M.buf,next=M.next,used=M.used,P=X.fP[f],Q=X.fQ[f],mark=X.fI[f];let i=0,ip=1e9,iq=1e9,sc=0,work=0;
    for(let t=X.fR[f];t&&t<at&&i<LIST;t=next[t],i++){if(t===P)ip=i;if(t===Q)iq=i;let k=1;while(k<L&&buf[t+k]===buf[at+k])k++;work+=k;if(k<L)continue;const b=buf[t+L];if(b===not||(b|256)>>bit+1!==c0)continue;
      X.cp[sc]=t;X.cw[sc++]=used[t]===mark?1:Math.max(i>=ip?4000/(i-ip+2)|0:0,i>=iq?4000/(i-iq+2)|0:0,12);}
    X.work+=work;X.sc=sc;X.sn=L;tree(X,M);}

  /** Where the bits of the next byte are counted, seen the way h: a row of 16, found again by a check number. If it is new, the one of two rows that has seen less makes room. */
  function row(T,h){h=Math.imul(h,0x9e3779b1);h^=h>>>14;const chk=(h>>>24)||1;let b=(h&(1<<TB-4)-1)<<4;if(T[b]!==chk){const e=b^16;if(T[e]===chk)b=e;else{if(TIMES[T[e+1]]<TIMES[T[b+1]])b=e;for(let k=1;k<16;k++)T[b+k]=0;T[b]=chk;}}return b;}
  /** Only remember that c was here */
  function note(X,M,c){const T=M.T,{cx,bs}=X;for(let i=0;i<N;i++)bs[i]=row(T,cx[i]);for(let bit=7,c0=1,nb=1;bit>=0;bit--){const y=c>>bit&1;for(let i=0;i<N;i++){const b=bs[i]+nb;T[b]=NEXT[T[b]*2+y];}c0=c0*2+y;nb=nb*2+y;if(bit===4){for(let i=0;i<N;i++)bs[i]=row(T,mix(cx[i],c0));nb=1;}}}
  /** One byte, bit by bit. Everybody has an opinion, and those who were right in the same position before count for more.
   *  xb, xa, xz: what the match and the two list entries say (with 256 on top, 0 = nothing) · not: what it isn't, or -1 */
  function guess(X,M,C,c,xb,xa,xz,ml,la,lb,not){
    const{T,S,W,V,ML,LL,SL}=M,{cx,bs,st,hist}=X,mi=ml<32?ml:ml<64?33:ml<400?40:44,out=not<0?0:512,naming=X.naming&&X.pos>X.fT[X.f];let c0=1,nb=1;
    for(let i=0;i<N;i++)bs[i]=row(T,cx[i]);
    for(let bit=7;bit>=0;bit--){
      for(let i=0;i<N;i++){const s=T[bs[i]+nb];st[i]=s?LOGIT[S[i<<8|s]>>>20]:0;}
      let wm=0,wa=0,wz=0,si=-1;st[N]=st[N+1]=st[N+2]=st[N+3]=st[N+4]=st[N+5]=0;st[N+6]=256;
      if(xb){wm=xb>>bit&1?1:-1;st[N]=wm*LOGIT[ML[mi]>>>20];st[N+1]=wm*(ml>31?512:ml<<4);}
      if(xa>>bit+1===c0){wa=xa>>bit&1?1:-1;st[N+2]=wa*LOGIT[LL[la]>>>20];}
      if(xz>>bit+1===c0){wz=xz>>bit&1?1:-1;st[N+3]=wz*LOGIT[LL[lb]>>>20];}
      if(!wa&&!wz&&naming&&X.work<PATIENCE){if(X.sn!==X.pos-X.fT[X.f])others(X,M,c0,bit,not);const w0=hist[c0*2],w1=hist[c0*2+1];if(w0+w1){const r=LOGIT[w1*4095/(w0+w1)|0],z=(r+2130)/137|0;si=(X.sc>3?3:X.sc)<<5|(z>31?31:z<0?0:z);st[N+4]=LOGIT[SL[si]>>>20];st[N+5]=r>>1;}}
      const k0=((wa?1:0)|(wz?2:0)|(wa*wz>0?4:0)|(wm?ml>15?16:8:0)|(wm*wa<0?32:0)|(si>=0?64:0)|(si>=0&&X.sc<2?128:0)|(X.naming?256:0)|out)*IN,k1=(c0|(wa||wz?256:0)|out)*IN;
      let d0=0,d1=0;for(let i=0;i<IN;i++){const s=st[i];d0=d0+(Math.imul(W[k0+i],s)>>6)|0;d1=d1+(Math.imul(V[k1+i],s)>>6)|0;}d0>>=10;d1>>=10;d0=d0>2815?2815:d0<-2816?-2816:d0;d1=d1>2815?2815:d1<-2816?-2816:d1;
      const y=ask(C,CHANCE[(d0+d1>>1)+2816],c>>bit&1);
      const e0=((y<<16)-CHANCE[d0+2816])*TWIST,e1=((y<<16)-CHANCE[d1+2816])*TWIST;for(let i=0;i<IN;i++){const s=st[i];W[k0+i]+=Math.imul(s,e0)+32768>>16;V[k1+i]+=Math.imul(s,e1)+32768>>16;}
      for(let i=0;i<N;i++){const b=bs[i]+nb,s=T[b];learn(S,i<<8|s,y);T[b]=NEXT[s*2+y];}
      if(wm){const ok=wm>0?y:1-y;learn(ML,mi,ok);if(!ok)xb=0;}if(wa)learn(LL,la,wa>0?y:1-y);if(wz)learn(LL,lb,wz>0?y:1-y);if(si>=0)learn(SL,si,y);
      c0=c0*2+y;nb=nb*2+y;if(bit===4){for(let i=0;i<N;i++)bs[i]=row(T,mix(cx[i],c0));nb=1;}}
    return c0&255;}

  /** What is the next byte, and learn from it. All but certain? Three can say what comes: the list, the longest match, and what followed the last time in this field. The surest one is asked, and the others may talk him out of it. */
  function next(X,M,C,c,light){
    const{FL,FW,PC,PN,buf}=M,{f,pos,naming,far,role,str,cur,prev,key,ml,luck}=X,ln=f>=0?pos-X.fT[f]:0,lh=f>=0?X.fh[f]:0;
    const ea=X.A?buf[X.A+ln]:-1,ez=X.B?buf[X.B+ln]:-1,eb=ml?buf[X.mp]:-1,ph=mix(mix(prev,role===1?key:0),cur)>>>12,pn=PN[ph],ep=pn?PC[ph]:-1,el=ea>=0?ea:ez;
    let g=-1,bp=0,i1=0,i2=0,i3=0,known=0,out=0,fk=0,fx=0,s1=0,s2=0,s3=0;
    if(el>=0){i1=naming|(far?2:0)|(ea<0?4:0)|lh<<3|(eb<0?0:eb===el?64:128)|(ep<0?0:ep===el?256:512)|(naming&&ln===1?1024:naming&&ln===2?2048:str?3072:0);const p=FL[i1]>>>10;if(p>bp){bp=p;g=el;}}
    if(eb>=0){i2=4096|(ml<8?0:ml<16?1:ml<32?2:ml<400?3:4)|(ep<0?0:ep===eb?8:16)|(el<0?0:el===eb?32:64)|(luck>15?384:luck>7?256:luck>2?128:0)|(str?512:0);const p=FL[i2]>>>10;if(p>bp){bp=p;g=eb;}}
    if(ep>=0){i3=8192|(pn<8?pn:pn<16?8:pn<32?9:pn<128?10:11)|(str?16:0)|(role===1?32:0)|(eb<0?0:eb===ep?64:128)|(el<0?0:el===ep?256:512);const p=FL[i3]>>>10;if(p>bp){bp=p;g=ep;}}
    if(bp){fk=(el<0?0:el===g?1:2)+(eb<0?0:eb===g?3:6)+(ep<0?0:ep===g?9:18)+(naming?27:0)+(str?54:0)<<2;
      if(el>=0)s1=el===g?LOGIT[FL[i1]>>>20]:-LOGIT[FL[i1]>>>20];if(eb>=0)s2=eb===g?LOGIT[FL[i2]>>>20]:-LOGIT[FL[i2]>>>20];if(ep>=0)s3=ep===g?LOGIT[FL[i3]>>>20]:-LOGIT[FL[i3]>>>20];
      fx=(Math.imul(FW[fk],s1)>>4)+(Math.imul(FW[fk+1],s2)>>4)+(Math.imul(FW[fk+2],s3)>>4)+(FW[fk+3]<<4)>>12;fx=fx>2815?2815:fx<-2816?-2816:fx;const p=CHANCE[fx+2816];
      if(p>SURE){if(ask(C,p,c===g?1:0)){known=1;c=g;}else out=1;}}
    if(!known){const{cx,c1,c2,c3,c4}=X;
      cx[0]=c1|256|role<<9|(str?4096:0);cx[1]=mix(c1|c2<<8|c3<<16,3);cx[2]=mix(role===1?key:X.d?X.ks[X.d-1]:0,cur)+5|0;cx[3]=mix(mix(prev,role===1?key:0),cur)+6|0;cx[4]=role===1?mix(key,buf[X.vp+pos-X.vs]|X.vm<<8)+7|0:mix(c1|c2<<8,99);
      if(light)note(X,M,c);
      else{const l7=ln<7?ln:7,more=(naming?64:0)|(f>=0&&X.fo[f]?256:0)|out<<9,not=out?g:-1;c=guess(X,M,C,c,eb<0||eb===not?0:eb|256,ea<0||ea===not?0:ea|256,ez<0||ez===not?0:ez|256,ml,l7|lh<<3|(far?128:0)|more,1024|l7|(f>=0?X.fg[f]:0)<<3|more,not);}}
    if(bp){const e=((c===g?65536:0)-CHANCE[fx+2816])*FLIP;FW[fk]+=Math.imul(s1,e)+32768>>16;FW[fk+1]+=Math.imul(s2,e)+32768>>16;FW[fk+2]+=Math.imul(s3,e)+32768>>16;FW[fk+3]+=e+128>>8;X.luck=c===g?luck+1:0;
      if(el>=0)learn(FL,i1,c===el?1:0);if(eb>=0)learn(FL,i2,c===eb?1:0);if(ep>=0)learn(FL,i3,c===ep?1:0);}
    if(ep===c){if(pn<255)PN[ph]=pn+1;}else{PC[ph]=c;PN[ph]=1;}
    return c;}
  /** Write it down. Does the list still fit, and which is now the longest thing before that ended like this? */
  function keep(X,M,c){const{buf,MH}=M,f=X.f,pos=X.pos+1;
    if(f>=0){const ln=pos-1-X.fT[f];if(X.A&&buf[X.A+ln]!==c)X.A=0;if(X.B&&buf[X.B+ln]!==c)X.B=0;
      if(X.naming&&!X.A&&!X.B&&X.sn===ln){const{cp,cw}=X;let k=0;for(let i=0;i<X.sc;i++)if(buf[cp[i]+ln]===c){cp[k]=cp[i];cw[k++]=cw[i];}X.sc=k;X.sn=ln+1;}}
    buf[pos-1]=c;X.pos=pos;X.c4=X.c3;X.c3=X.c2;X.c2=X.c1;X.c1=c;if(f>=0&&X.naming&&!X.A&&!X.B&&X.sn===pos-X.fT[f]){if(X.sc===1){X.A=X.cp[0];X.far=1;}else if(X.sc)tree(X,M);}
    if(X.role===1&&X.vp&&buf[X.vp+pos-1-X.vs]!==c)X.vm=0;
    let ml=X.ml,mp=X.mp;if(ml&&buf[mp]===c){mp++;ml++;}else ml=0;const h=pos>5?mix(c|X.c2<<8|X.c3<<16|X.c4<<24,buf[pos-5]|buf[pos-6]<<8)>>>14:0;if(!ml&&h){mp=MH[h];if(mp)while(ml<32&&ml<mp&&buf[mp-1-ml]===buf[pos-1-ml])ml++;}MH[h]=pos;X.ml=ml;X.mp=mp;}
  /** Where in the JSON are we after it? Gives back 1 when the outermost } closes. Any other text goes through here too, it just gets longer codes. */
  function parse(X,M,c){const{f,naming,fd,fT,fo}=X;
    if(X.str){X.cur=mix(X.cur,c);if(X.esc)X.esc=0;else if(c===92)X.esc=1;else if(c===34){X.str=0;if(X.wid){X.who=X.cur;X.wid=0;}if(naming&&f>=0&&fo[f]!==1&&X.d-(fo[f]===2?1:0)===fd[f]){named(X,M);if(!fo[f]||X.role===1)X.naming=0;else X.hit=0;}if(X.role===1)X.cur=11;}}
    else if(c===34){X.str=1;X.cur=mix(X.cur,c);}
    else if(c===58){const key=X.key=X.cur;X.vp=X.LV[key>>>18];X.LV[key>>>18]=X.vs=X.pos;X.vm=1;X.cur=7;X.role=1;X.wid=key===ID?1:0;if(naming&&f>=0&&fo[f]===1&&fd[f]===X.d){named(X,M);X.naming=0;}}
    else if(c===44){if(f>=0&&fd[f]===X.d){over(X,M);M.next[fT[f]]=X.pos;entry(X);}else if(naming&&f>=0&&fo[f]===2)X.naming=0;const o=X.ob[X.d];X.prev=o?X.key:X.cur;X.role=o?0:3;X.cur=o?3:5;}
    else if(c===123||c===91){const own=X.role===1,o=c===123?1:0;X.ks[X.d]=own?X.key:0;if((own||!X.d)&&f<DEEP-1)begin(X,M,!own?1:X.d>1&&X.ks[X.d-1]===TEAM?TEAM^1:!o&&X.key===MOVES?X.who^99:X.key,o);else if(f>=0&&fd[f]===X.d&&o&&X.pos-fT[f]===1)fo[f]=2;
      if(X.d<DEEP-1)X.d++;X.ob[X.d]=o;X.prev=c;X.role=o?0:3;X.cur=o?3:5;}
    else if(c===125||c===93){if(f>=0&&fd[f]===X.d)end(X,M);else if(naming&&f>=0&&fo[f]===2)X.naming=0;if(X.d>0)X.d--;X.key=X.prev=X.ks[X.d];X.role=2;X.cur=9;if(!X.d&&c===125)return 1;}
    else X.cur=mix(X.cur,c);
    return 0;}

  let spent=0;   // how many bytes the last text had
  /** Go through a text byte by byte. src: the bytes (nobody looks at it when reading). n: how many, or -1: until the outermost } closes. light: only remember what was there, don't practise guessing.
   *  rest: take a break every so many bytes, 0 = never. Returns the bytes, or null when there are more than max or the code ends too early. */
  function*steps(M,C,src,n,light,max,rest){const X=state(M),start=M.pos,reading=C.mode===READ;if(!reading)room(M,start+n+8);
    for(let q=0;q!==n;q++){if(rest&&q%rest===rest-1)yield;if(q>=max||(reading&&C.at>C.src.length+4)){spent=q;return null;}if(X.pos+8>M.buf.length)room(M,X.pos+9);
      const c=next(X,M,C,reading?-1:src[q],light);keep(X,M,c);if(parse(X,M,c)&&n<0)break;}
    M.pos=X.pos;spent=M.pos-start;return M.buf.subarray(start,M.pos);}
  const run=(M,C,src,n,light,max)=>steps(M,C,src,n,light,max,0).next().value;

  // ── letters ── only A to Z, a to z and 0 to 9: a - or _ gets lost where text is made bold, joined to a dash or broken over two lines. Six bits a letter as long as the first five are under 30, else five.
  const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  function letters(b,n){let s='',i=0;const bit=()=>{const y=i<n?b[i>>3]>>7-(i&7)&1:0;i++;return y;};while(i<n){let v=0;for(let k=0;k<5;k++)v=v*2+bit();s+=ABC[v<30?v*2+bit():v+30];}return s;}
  function bitsOf(s){const b=new Uint8Array(s.length*6+7>>3);let acc=0,n=0,at=0;for(let i=0;i<s.length;i++){const v=ABC.indexOf(s[i]);if(v<60){acc=acc<<6|v;n+=6;}else{acc=acc<<5|v-30;n+=5;}if(n>7){n-=8;b[at++]=acc>>n;acc&=(1<<n)-1;}}if(n)b[at++]=acc<<8-n;return b.subarray(0,at);}
  // ── text and bytes ── our own UTF-8, so that half an emoji comes back as half an emoji
  function bytesOf(t){const b=new Uint8Array(t.length*3);let n=0;for(let i=0;i<t.length;i++){let c=t.charCodeAt(i);
      if(c<128)b[n++]=c;else if(c<2048){b[n++]=192|c>>6;b[n++]=128|c&63;}
      else{const e=c>=0xd800&&c<0xdc00&&i+1<t.length?t.charCodeAt(i+1):0;if(e>=0xdc00&&e<0xe000){c=0x10000+(c-0xd800<<10)+e-0xdc00;i++;b[n++]=240|c>>18;b[n++]=128|c>>12&63;}else b[n++]=224|c>>12;b[n++]=128|c>>6&63;b[n++]=128|c&63;}}
    return b.subarray(0,n);}
  function textOf(b){const u=[];let s='';for(let i=0;i<b.length;){let c=b[i++];if(c>127){const n=c>239?3:c>223?2:1;c&=63>>n;for(let k=0;k<n;k++)c=c<<6|(i<b.length?b[i++]:0)&63;}
      if(c>65535){c-=65536;u.push(0xd800+(c>>10&1023),0xdc00+(c&1023));}else u.push(c);if(u.length>8000){s+=String.fromCharCode.apply(null,u);u.length=0;}}
    return s+String.fromCharCode.apply(null,u);}
  function sum(b){let h=b.length|0;for(let i=0;i<b.length;i++){h=Math.imul(h^b[i],0x9e3779b1);h^=h>>>15;}return h>>>0;}
  /** Does the text end exactly where its outermost } closes? Then nobody has to say how long it is. Counts like run() does. */
  function closes(b){let str=0,esc=0,d=0;for(let i=0;i<b.length;i++){const c=b[i];if(str){if(esc)esc=0;else if(c===92)esc=1;else if(c===34)str=0;}else if(c===34)str=1;else if(c===123||c===91){if(d<DEEP-1)d++;}else if(c===125||c===93){if(d>0)d--;if(!d&&c===125)return i===b.length-1;}}return false;}

  const MAX=2e6,PLAIN=64000,NONE=new Uint8Array(0);let ready=null,study=null,last=['',''];
  function*course(){const M=blank(),C=coder(LEARN,NONE);let light=true;for(const t of lesson()){const b=bytesOf(t);yield*steps(M,C,b,b.length,light,MAX,50);light=false;}ready=M;}
  function primed(){if(!ready){study=study||course();while(!study.next().done);study=null;}return copy(ready);}
  /** Learn the lesson now, in bites too small to notice, so that the first code comes without a wait. It works without this too. */
  function warm(){if(ready||study)return;study=course();const bite=()=>{if(!study)return;const t=Date.now();while(Date.now()-t<5)if(study.next().done){study=null;return;}setTimeout(bite,12);};setTimeout(bite,0);}
  /** Text → letters and digits, or null when it is longer than MAX. The same text again costs nothing. */
  function zip(text){text=String(text);if(last[1]&&last[0]===text)return last[1];if(text.length>MAX)return null;const b=bytesOf(text);if(b.length>MAX)return null;
    const C=coder(WRITE,NONE),h=sum(b),put=(v,n)=>{for(let i=n-1;i>=0;i--)ask(C,32768,v>>>i&1);},whole=closes(b);put(h,32);ask(C,PLAIN,whole?1:0);if(!whole)put(b.length,21);
    run(primed(),C,b,b.length,false,MAX);const bits=finish(C);last=[text,letters(C.out,bits)];return last[1];}
  /** The text again, or null: a letter missing or changed, not one of ours, or longer than max */
  function unzip(z,max=MAX){z=String(z);spent=0;if(!/^[A-Za-z0-9]+$/.test(z))return null;
    const C=coder(READ,bitsOf(z)),get=n=>{let v=0;for(let i=0;i<n;i++)v=v*2+ask(C,32768,0);return v;},h=get(32);let n=-1;if(!ask(C,PLAIN,0)){n=get(21);if(n>max)return null;}
    const b=run(primed(),C,NONE,n,false,Math.min(max,MAX));return b&&sum(b)===h?textOf(b):null;}
  return{zip,unzip,warm,MAX,/** How much the last code unpacked to, also when it was no good: for whoever tries a lot of them */get spent(){return spent;}};
})();

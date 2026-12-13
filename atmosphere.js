// Presentation only. A canonical key is enough, including for pre-W6 saves.
// Palettes run from foreground shadow through distant haze to the brightest glint.
function ramp(colors) {
  return colors.split(' ').map(hex => [0,2,4].map(i => parseInt(hex.slice(i,i+2),16)));
}
function light(colors, flow, mist, effect) {
  return {palette:ramp(colors),flow,mist,effect};
}
const swamp = {
  murky:      light('08141b 10262b 1d393a 355453 547575 719799 a2bfae d2dbb0 f3f5cb', .65, 4, 'lanterns'),
  stagnant:   light('101912 1e3023 374835 4e6344 758557 99a071 c3b77d ead692 fff4be', 0, 1, 'gnats'),
  squelching: light('18151d 2e2128 493335 654942 8b6858 b58a6b d9ae85 f2cd9e fff1ca', 1.25, 2, 'bubbles'),
  rotting:    light('17111b 2e1e2c 4e3036 75443e a05d44 ce7950 e99e59 ffc777 fff2be', .55, 3, 'leaves'),
  fetid:      light('16131d 272632 3c3942 565443 77764d a69d50 c3bf69 e1d38c fff2b1', .45, 5, 'flies'),
  dank:       light('080f20 0e2034 193752 26506b 3c7286 5695a4 7dbfc8 b0dfdb e4ffff', .9, 4, 'rain'),
  noxious:    light('10141b 172b29 24443a 34614a 548055 88ad56 b4ce61 def38a f5ffba', .8, 6, 'spores'),
  misty:      light('101b31 1a3248 30516a 53768e 799aaa 9abcc5 bdd7d6 e0ebdf fff9ec', .4, 9, 'banks'),
  eerie:      light('0a0c21 171634 25254b 393761 57588a 7489ae 85cacc abf5df effff4', .32, 3, 'echo'),
};

// Grass and woodland use nine light levels. The Plains add a separate sky ramp.
function daylight(colors,flow,effect,sky) {
  const profile = light(colors,flow,0,effect);
  if (sky) profile.sky = ramp(sky);
  return profile;
}
const plains = {
  sunlit: daylight('162e2b 29503b 42743e 6c9e42 9dc94a c8de61 f0d95e ffd882 fffddd',1,'sunbreak','247dc4 56acdc a3dbe7 fff3bb 92b6d3'),
  golden: daylight('301d29 61352a 97502c c07332 df9836 f2bc48 ffdf69 ffe799 fffad3',.75,'chaff','865882 d77c72 ffad63 ffdf88 ab6260'),
  bleached: daylight('433538 715344 947156 b79c77 d3b888 e9d6ac f4e5c5 fff3de fffff8',.45,'dust','86a9b7 b6c9c9 e0e1d0 fff8df b3aca3'),
  vast: daylight('142435 244052 355966 477c69 77a268 aec562 e3ce84 fce5ae fffae1',.55,'flock','143978 276fb7 67b4df bde7ec 7694bc'),
  cloudless: daylight('1d2435 424434 72713b 98973e bcb641 d6d855 f6dc78 ffefa1 fffcef',.65,'kites','164eac 247bd9 52b4ef 9fe1fc 599dcb'),
  shimmering: daylight('422444 7d3e50 a65d51 cc8057 e6a156 f4be62 ffd67d ffe9a9 fffff1',.35,'mirage','76538f cb86a4 ffb3a0 ffe4a1 c48a99'),
  windswept: daylight('102932 1c4645 266755 478967 83b571 b5d27a e1e399 fcf1c6 fffff4',2.2,'streamers','30577c 4b89a7 87bec9 d2ebda 6e9bb1'),
  whistling: daylight('221d39 413055 674262 906174 bc8d75 d7b27a f4cf83 ffe3af fff9eb',1.4,'seeds','433a79 7268ac b28dc9 ffbdb1 806f9d'),
  restless: daylight('10192a 243443 344f46 5c7145 95964a c2b04a efc762 ffe4a1 fffada',1.8,'gusts','202943 425572 788d98 f7c17c 555874'),
};
const forest = {
  verdant: daylight('081f24 103a30 1d5939 39803f 6dad48 9ccc56 c9e767 e7f995 fffbd3',1,'sprouts'),
  shaded: daylight('090f23 132039 1c3548 235052 397060 58907a 83b295 acd6b3 e1f5d1',.55,'shade'),
  lofty: daylight('0d2532 183d50 235d62 35817d 63a995 89c8ad b6dfbd e6efbd fffddd',.8,'heights'),
  rustling: daylight('26152b 492236 733038 9f4034 cc6133 e58e40 f4b855 ffdc81 fff4c2',1.9,'leaves'),
  hushed: daylight('090e20 131930 202748 303c60 46557a 617aa0 849fbb a6c9d1 e1f7ec',0,'silence'),
  creaking: daylight('170f22 301d31 503044 6e4652 915f57 ae8066 d2a477 f2cf90 fff0b3',.45,'boughs'),
  resinous: daylight('171920 2b3027 414b33 66673a 91883f bba345 e6bd57 ffdc7b fff6c1',.7,'pollen'),
  sylvan: daylight('101630 1a2e45 185052 1b7861 32a576 60ce87 9aea94 cdf997 fffff1',1.1,'sunshafts'),
  primeval: daylight('0d1020 191c32 292f40 37484a 456752 648b52 8bae58 bfd673 e5ffad',.3,'ancients'),
};
const profiles = {plains,forest,swamp};

export function atmosphere(key) {
  const [biome,character,terrain,geography] = key.split('/');
  return {biome,character,terrain,geography,light:profiles[biome]?.[character]};
}

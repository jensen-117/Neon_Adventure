// Presentation only. A canonical key is enough, including for pre-W6 saves.
// Palettes run from foreground shadow through distant haze to the brightest glint.
function light(colors, flow, mist, effect) {
  const palette = colors.split(' ').map(hex => [0,2,4].map(i => parseInt(hex.slice(i,i+2),16)));
  return {palette,flow,mist,effect};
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

export function atmosphere(key) {
  const [biome,character,terrain,geography] = key.split('/');
  return {biome,character,terrain,geography,light:biome === 'swamp' ? swamp[character] : undefined};
}

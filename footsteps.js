import { seedFor } from './world.js';

// An address owns its scenery. The walk owns the things that happen in it.
const plains={
  short:[
    'Grass brushes your boots.', 'The ground rises a little.', 'A few loose stones shift underfoot.',
    'You cross a stretch of bare earth.', 'A stalk brushes your knee.', 'You step over a shallow dip.',
    'The breeze picks up.', 'Your boots press a narrow trail through the grass.',
  ],
  moments:[
    'A little brown bird keeps landing three paces ahead of you. Your guide, apparently.',
    'A grasshopper attempts to clear your shoulder. A very respectable effort.',
    'Two hares sit up to watch you pass. One has an ear folded inside out.',
    'A beetle rolls a seed uphill with considerable ceremony.',
    'A small whirlwind briefly gives you a second shadow.',
  ],
  sunlit:'The sun shines straight through the wings of a passing moth.',
  golden:'Each blade of grass has a bright gold edge.',
  bleached:'A pale stone shines white as an eggshell.',
  vast:'High overhead a flock of birds dwindles to a single stitch.',
  cloudless:'The blue runs all the way down to the ground.',
  shimmering:'A little of the horizon floats free in the heat.',
  windswept:'The grass bows in a long, low salute.',
  whistling:'A hollow stalk whistles two notes as you pass.',
  restless:'The wind tugs at one sleeve, then the other.',
  grassy:'The taller blades leave green streaks on your boots.',
  dusty:'Each step raises a small puff of ochre dust.',
  parched:'Cracks in the clay fit together like scales.',
  rolling:'Another grassy swell comes into view beyond the first.',
  rutted:'A double groove scores the hard ground.',
  tufted:'Tight bunches of grass leave little pockets of shade.',
  dry:'Dry stems rub together with a papery rasp.',
  sprawling:'The slope runs gently away for miles.',
  arid:'Heat comes up through the soles of your boots.',
  meadow:'Small white flowers bob among the grasses.',
  prairie:'A wave passes through the tall grass.',
  pasture:'An old fence post leans well past the point of usefulness.',
  steppe:'Short grass clings to a ledge of flat stone.',
  expanse:'The horizon makes a clean cut across the sky.',
  flats:'A distant stone throws a surprisingly long shadow across the flats.',
  heath:'Tough little shrubs grow close to the ground.',
  reach:'Water glints on both sides of the narrow land.',
};

const forest={
  short:[
    'You duck beneath a bough.', 'A twig gives underfoot.', 'You slip between two trunks.',
    'The ground softens.', 'A branch brushes your shoulder.', 'You step over a root.',
    'The trail bends a little.', 'The air cools against your face.',
  ],
  moments:[
    'A squirrel leans so far out to see you that it has to catch itself.',
    'A moth settles on your sleeve and folds itself into a dead leaf.',
    'A long procession of ants has the right of way.',
    'A leaf lands on your shoulder. It has six legs.',
    'For several paces a robin accompanies you at eye level.',
  ],
  verdant:'A fresh green shoot unfurls in a crook of old bark.',
  shaded:'A cool pocket of shade gathers between the trunks.',
  lofty:'The nearest treetop sways a very long way overhead.',
  rustling:'A shiver runs through the leaves and away.',
  hushed:'You can hear the cloth of your sleeves moving.',
  creaking:'Two great limbs rub together like an old door on its hinges.',
  resinous:'The air is sweet with warm sap.',
  sylvan:'A sliver of sunlight travels across your knuckles.',
  primeval:'A fallen bough lies as thick as a full-grown tree.',
  canopied:'The branches overhead leave a single pinhole of sky.',
  overgrown:'You part a curtain of soft green shoots.',
  tangled:'A vine loops twice around the same root.',
  mossy:'Thick moss gives a little beneath your heel.',
  loamy:'The dark earth smells freshly turned.',
  gnarled:'One broad root doubles back on itself.',
  damp:'A bead of water rolls down the back of your neck.',
  brambly:'A bramble takes a moment to let go of your sleeve.',
  'leaf-strewn':'Your boot turns up the pale underside of a leaf.',
  glade:'The trees draw back around a pool of light.',
  clearing:'The ground opens up between the trees.',
  grove:'The trees stand in a loose circle.',
  thicket:'Slender trunks press shoulder to shoulder.',
  copse:'The far edge of the little stand is just visible.',
  undergrowth:'Fern tips curl into tight green fists.',
  hollow:'Cool air settles in the dip between the trees.',
  weald:'Beyond the nearest ridge rises another line of treetops.',
  woods:'A narrow trail winds out of sight among the trunks.',
};

const swamp={
  short:[
    'Water laps at your boots.', 'The ground firms a little.', 'You push through the reeds.',
    'Mud pulls at your heels.', 'A thin film of water parts.', 'You skirt a shallow pool.',
    'Your boot sinks to the ankle.', 'A ripple spreads from your toe.',
  ],
  moments:[
    'A dragonfly lands on your sleeve. It rides for several paces.',
    'A frog leaps neatly over your boot. The next one takes the long way round.',
    'A snail on a floating leaf overtakes you.',
    'A tiny fish inspects your reflection and darts off.',
    'A heron lifts one foot. After some thought, it puts it back.',
  ],
  murky:'A pale shape slips beneath the dark water.',
  stagnant:'A cloud of gnats hangs over a perfectly still pool.',
  squelching:'Your left boot comes free with an undignified pop.',
  rotting:'The end of a fallen branch crumbles into the water.',
  fetid:'The breeze turns. A pity.',
  dank:'Rain ticks against the broad leaves.',
  noxious:'Pale spores gather in a low, drifting band.',
  misty:'A ribbon of fog winds between the reeds.',
  eerie:'Your footsteps have an echo. It keeps getting the timing wrong.',
  boggy:'The ground gives a slow wobble under your weight.',
  sodden:'Your last footprint is already full of water.',
  peaty:'A brown cloud curls up from the peat.',
  brackish:'A hint of salt hangs in the air.',
  mossy:'Velvet moss covers a row of cypress knees.',
  sunken:'The top of a stump barely clears the surface.',
  tangled:'A knot of roots holds a little pool of its own.',
  overgrown:'Reeds brush together above your head.',
  humid:'A damp collar clings to the back of your neck.',
  marsh:'Shallow pools shine between stands of reeds.',
  fen:'Water threads its way between low green islands.',
  slough:'The slow channel slips around another bend.',
  bog:'A patch of floating moss lifts and settles.',
  mire:'A bubble swells in the mud and folds in on itself.',
  quagmire:'A thin crust of earth rises gently with the water.',
  bayou:'A cypress leans far out over the bend.',
  morass:'The bank dissolves into a hundred little pools.',
};

const regions={plains,forest,swamp};
// Each floor contributes its own details alongside the site's existing lines.
const floors={
  wild_camp:[
    ['A gap between two tents funnels the smoke your way.', 'The fire settles into a bed of red coals.'],
  ],
  warrens:[
    ['A thin blade of daylight still reaches the clay.', 'Loose soil trickles from a hanging root.'],
    ['The hollow divides around a pillar of clay.', 'A pebble rattles away into one of the dark mouths.'],
  ],
  old_growth:[
    ['A strand of silk catches the light between two trunks.', 'A single thread sways high above the roots.'],
    ['A small fern sprouts from the hollow log.', 'The fallen trunk smells of damp, sweet wood.'],
  ],
  enchanted_copse:[
    ['The silver boughs meet overhead.', 'A drifting mote pauses beside your cheek.'],
    ['The lights hold their places as you pass.', 'A point of light brightens at the heart of the pattern.'],
  ],
  great_cypress:[
    ['Cold water laps against the hollow roots.', 'A drop hits the pool with a surprisingly deep note.'],
    ['A shelf of fungus yields beneath your boot.', 'Pale undersides gleam above the next broad shelf.'],
    ['Sunlight catches a cloud of golden spores.', 'A breath of open air slips through the crown.'],
  ],
  blight_mire:[
    ['A narrow rib of peat winds between two vents.', 'Pitch heaves on either side of the ridge.'],
    ['Green vapor seeps through the broken crust.', 'The black basin exhales in a dozen places at once.'],
  ],
  wisp_fen:[
    ['The stones make a broken line across the pool.', 'A wisp dips low enough to kiss its reflection.'],
    ['Two lights drift apart as you approach.', 'Wide gaps of dark water separate the last few stones.'],
    ['A crown of little lights hangs above the water.', 'The great flame pulses. Its reflection follows a shade too late.'],
  ],
};

const incidents={
  wild_camp:'A gust lifts a tent flap. A very small nose withdraws.',
  warrens:'Your boot sends a pebble rolling. Something sends one back.',
  old_growth:'A woodpecker tries three trunks before settling on a fourth.',
  enchanted_copse:'A fern bows as you pass. Its neighbors follow suit.',
  great_cypress:'A beetle backs down the bark to let you pass.',
  blight_mire:'A bubble bursts with a sound remarkably like a hiccup.',
  wisp_fen:'For a moment, your reflection has company.',
};

// Twenty ordinary steps. Dots are quiet, lower-case slots go quiet on
// familiar paths. Every four consecutive slots contain an audible step.
// S = short travel, R = local detail, M = incident.
const surface='.s.R.Ms.SR.s.SM.sR.R';
const interior='.SrM.SRsR.sS.RsM.SrR';

export function stepKind(frame,visit,familiar) {
  const rhythm=frame.kind==='poi' ? interior : surface;
  const seed=seedFor(frame.key,'pace/'+visit);
  const offset=(seed+(seed%2 ? -frame.stepCount : frame.stepCount))%rhythm.length;
  const slot=rhythm[(offset+rhythm.length)%rhythm.length];
  if(slot==='.' || (familiar && slot===slot.toLowerCase())) return 'quiet';
  return {S:'short',R:'local',M:'moment'}[slot.toUpperCase()];
}

export function localDetail(address,frame) {
  const seed=seedFor(frame.key,'detail/'+frame.x+','+frame.y);
  if(frame.kind==='poi') return floors[frame.poiId][frame.page-1][seed%2];
  return regions[address.biome][address.words[seed%3].id];
}

// The short memory belongs to the displayed log, never to the save or map.
export function footsteps() {
  const recent=[];
  return function narrate(address,frame,visit,familiar,poi) {
    const kind=stepKind(frame,visit,familiar);
    if(kind==='quiet') return null;
    const terrain=regions[address.biome];
    const seed=seedFor(frame.key,'walk/'+visit+'/'+frame.stepCount);
    const detail=localDetail(address,frame);
    const simple=poi ? poi.stepLines : terrain.short;
    const moments=poi ? [incidents[poi.id]] : terrain.moments;
    const choices=kind==='local' ? [detail] : kind==='moment' ? moments : simple;
    for(const lines of [choices,simple,[detail],moments]) {
      for(let i=0;i<lines.length;i++) {
        const text=lines[(seed+i)%lines.length];
        if(recent.includes(text)) continue;
        recent.push(text);
        if(recent.length>4) recent.shift();
        return text;
      }
    }
    return null;
  };
}

// Twelve connected squares on a practice route. No real chart or landmark
// placement is consulted. Both familiarity settings follow the same path.
export function sampleWalk(address,poi=null,page=1,familiar=false,trip=1) {
  const frame=poi
    ? {key:address.key+'@sample/'+poi.id+'/'+page,kind:'poi',page,poiId:poi.id}
    : {key:address.key,kind:'overworld'};
  const narrate=footsteps();
  const route=poi ? [[2,3],[1,3],[0,3],[0,2],[1,2],[2,2],[3,2],[4,2],[4,3],[3,3],[3,4],[4,4]]
    : [[5,4],[5,3],[4,3],[3,3],[3,4],[3,5],[3,6],[4,6],[5,6],[6,6],[6,5],[6,4]];
  return route.map(([x,y],i)=>narrate(address,{...frame,x,y,stepCount:i+1},trip,familiar,poi));
}

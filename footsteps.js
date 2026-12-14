import { seedFor } from './world.js';

// An address owns its scenery. The walk owns the things that happen in it.
const plains={
  short:[
    'Grass brushes your boots.', 'The ground rises a little.', 'A few loose stones shift underfoot.',
    'You cross a stretch of bare earth.', 'A stalk brushes your knee.', 'You step over a shallow dip.',
    'The breeze picks up.', 'Your boots press a narrow trail through the grass.',
    'Wind tugs at your hair.',
    'A seed catches behind your knee.',
    'You step around a stone.',
    'Dry earth crumbles under your heel.',
    'A fine stem tickles your wrist.',
    'You pass a low mound.',
    'The grass thins for a few paces.',
    'A little grit works its way under your heel.',
  ],
  moments:[
    'A little brown bird keeps landing three paces ahead of you. Your guide, apparently.',
    'A grasshopper attempts to clear your shoulder. A very respectable effort.',
    'Two hares sit up to watch you pass. One has an ear folded inside out.',
    'A beetle rolls a seed uphill with considerable ceremony.',
    'A little dust devil tries to climb a stalk of grass.',
    'A burr takes up residence at your ankle.',
    'A field mouse stands up to its full height. Now you can see its ears.',
    'A seed sails past on a tuft of silk. A tiny passenger waves six legs.',
  ],
  sunlit:'The sun shines straight through the wings of a passing moth.',
  golden:'Each blade of grass has a bright gold edge.',
  bleached:'A pale stone shines white as an eggshell.',
  vast:'High overhead a flock of birds dwindles to a single stitch.',
  cloudless:'The blue runs all the way down to the ground.',
  shimmering:'A little of the horizon floats free in the heat.',
  windswept:'The wind parts the grass in long green seams.',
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
  flats:'A single stone breaks the level sweep of the flats.',
  heath:'Tough little shrubs grow close to the ground.',
  reach:'Water glints on both sides of the narrow land.',
};

const forest={
  short:[
    'You duck beneath a bough.', 'A twig gives underfoot.', 'You slip between two trunks.',
    'The ground softens.', 'A branch brushes your shoulder.', 'You step over a root.',
    'You ease past a spray of leaves.', 'The air cools against your face.',
    'A cool leaf brushes your cheek.',
    'You thread your way through saplings.',
    'The earth smells sweet here.',
    'A twig springs back behind you.',
    'You step across a seam of moss.',
    'A cone rolls under your heel.',
    'Your fingers come away sticky with sap.',
    'Light flickers across your eyelids.',
  ],
  moments:[
    'A squirrel leans so far out to see you that it has to catch itself.',
    'A moth settles on your sleeve and folds itself into a dead leaf.',
    'A family of shrews crosses nose to tail. The last is all nose.',
    'A leaf lands on your shoulder. It has six legs.',
    'A small green spider drops to the tip of your nose. It goes straight back up.',
    'For several paces a robin accompanies you at eye level.',
    'A toadstool lifts its cap. A beetle leaves by the side door.',
    'A jay gives a passable imitation of a sneeze.',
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
  woods:'Between two trunks, a hundred more.',
};

const swamp={
  short:[
    'Water laps at your boots.', 'The ground firms a little.', 'You push through the reeds.',
    'Mud pulls at your heels.', 'A thin film of water parts.', 'You skirt a shallow pool.',
    'Your boot sinks to the ankle.', 'A ripple spreads from your toe.',
    'Cool mud squeezes up beside your foot.',
    'The bank trembles.',
    'You step across a trickle of water.',
    'A reed flicks your ear.',
    'Bubbles trail your heels.',
    'A gnat whines past.',
    'Water slips over a low root.',
    'You shift your weight onto firmer ground.',
  ],
  moments:[
    'A dragonfly lands on your sleeve. It rides for several paces.',
    'A frog tries to swallow a damselfly. The wings take some arranging.',
    'A snail on a floating leaf overtakes you.',
    'A tiny fish tries to nibble a freckle off a stone.',
    'A heron lifts one foot. After some thought, it puts it back.',
    'A brown leaf sets off under its own steam. Two little feet paddle beneath it.',
    'A marsh hen hurries past with a flotilla of black fluff.',
    'The mud gives up your foot with a noise best left undescribed.',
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
    ['A gap between two tents funnels the smoke your way.', 'Red coals tumble out from under a burning log.'],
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
    ['A broad shelf of fungus gives a little underfoot.', 'Fine white gills run overhead in parallel lines.'],
    ['Sunlight catches a cloud of golden spores.', 'A breath of open air slips through the crown.'],
  ],
  blight_mire:[
    ['A narrow rib of peat winds between two vents.', 'Pitch heaves on either side of the ridge.'],
    ['A yellow glow shows through the broken crust.', 'The black basin exhales in a dozen places at once.'],
  ],
  wisp_fen:[
    ['The stones make a broken line across the pool.', 'A wisp dips low enough to kiss its reflection.'],
    ['Two lights drift apart as you approach.', 'Wide gaps of dark water separate the last few stones.'],
    ['A crown of little lights hangs above the water.', 'The great flame swells. Gold spills across the water.'],
  ],
};

const incidents={
  wild_camp:[
    'A gust lifts a tent flap. A very small nose withdraws.',
    'A kettle begins to whistle. Someone farther off takes up the tune.',
    'A sparrow tugs at a loose thread. The tent holds.',
    'A dog barks once in its sleep. Its tail keeps going.',
  ],
  warrens:[
    'Your boot sends a pebble rolling. Something sends one back.',
    'A tiny snout breaks through the clay, sniffs twice and disappears.',
    'A pale worm slips out of the wall and ties itself in a knot.',
    'Two pinpricks of light blink out. One comes back for another look.',
  ],
  old_growth:[
    'A woodpecker tries three trunks before settling on a fourth.',
    'A mushroom is growing out of a much larger mushroom.',
    'A red squirrel hangs by its toes to get a better look at you.',
    'A centipede negotiates a fork in a root. For a while it goes both ways.',
  ],
  enchanted_copse:[
    'A fern bows as you pass. Its neighbors follow suit.',
    'A moth unfolds its wings. For a moment you can see stars through them.',
    'A silver leaf falls edge first and rings like a coin.',
    'A snail leaves a trail of tiny green sparks.',
  ],
  great_cypress:[
    'A beetle backs down the bark to let you pass.',
    'A little puff of pollen escapes a knot in the wood. Somewhere inside, a sneeze.',
    'A tree frog calls from a crack scarcely wide enough for its voice.',
    'Two ants carry a seed around a knot. A third rides on the seed.',
  ],
  blight_mire:[
    'A bubble bursts with a sound remarkably like a hiccup.',
    'A black crust splits. A perfectly clean white moth climbs out.',
    'A little jet of steam whistles through a hollow bone.',
    'An orange lizard sprawls on the hottest patch of ground, toes spread wide.',
  ],
  wisp_fen:[
    'A wisp settles on a water strider. Six golden dimples skim away.',
    'A minnow swims through a patch of light. You can count every rib.',
    'A moth circles a light so closely that its wings turn blue.',
    'A wisp sinks into the water. For a moment the whole pool shines.',
  ],
};

// Twenty ordinary steps. Dots are quiet, lower-case slots go quiet on
// familiar paths. Every four consecutive slots contain an audible step.
// S = short travel, R = local detail, M = incident.
const surface='.s.R.Ms.SR.s.SM.sR.R';
const interior='.SrM.SRsR.sS.RsM.SrR';

// In staffed camps the kettle speaks through its own saved state.
const campIncidents=incidents.wild_camp.filter(line=>!line.startsWith('A kettle'));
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
  if(frame.poiId==='great_cypress' && frame.page===1 && frame.changes?.drained)
    return ['A bead of water rolls down the exposed stair.','Wet roots shine like polished bone.'][seed%2];
  if(frame.kind==='poi') return floors[frame.poiId][frame.page-1][seed%2];
  return regions[address.biome][address.words[seed%3].id];
}

// Local details belong to a square. Give them a longer rest than routine
// movement. A performance gets one appearance per log, even across floors.
// The map is bounded by the written vocabulary, never the length of a walk.
export function footsteps() {
  const last=new Map();
  let spoken=0;
  function say(line) {
    last.set(line,++spoken);
    return line;
  }
  function unused(lines,seed) {
    for(let i=0;i<lines.length;i++) {
      const line=lines[(seed+i)%lines.length];
      if(!last.has(line)) return line;
    }
  }
  return function narrate(address,frame,visit,familiar,poi) {
    const kind=stepKind(frame,visit,familiar);
    if(kind==='quiet') return null;
    const terrain=regions[address.biome];
    const seed=seedFor(frame.key,'walk/'+visit+'/'+frame.stepCount);
    if(kind==='moment') {
      const bank=frame.layoutVersion===4 && poi?.id==='wild_camp'
        ? campIncidents
        : poi ? incidents[poi.id] : terrain.moments;
      // Rotate the opening incident on return visits.
      const start=poi ? seedFor(address.key,'moments/'+poi.id)+visit-1 : seed;
      const incident=unused(bank,start);
      if(incident) return say(incident);
    }
    if(kind==='local') {
      const detail=localDetail(address,frame);
      if(!last.has(detail) || spoken-last.get(detail)>=16) return say(detail);
    }
    // Spent incidents and recent scenery yield to ordinary movement.
    const bank=poi ? poi.stepLines : terrain.short;
    const fresh=unused(bank,seed);
    if(fresh) return say(fresh);
    // Every routine bank has at least twelve lines. Vary their order on long walks.
    const rested=bank.filter(line=>spoken-last.get(line)>=10);
    return say(rested[seed%rested.length]);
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

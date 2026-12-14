import { seedFor } from './world.js';
import { candleStyle } from './shelves.js';
import { copseLights, cypressBend, shelfCount } from './portrait-details.js';

// Each view opens on a regional word and a nearby detail. Keep observations independent
// of Gate hints (which describe the wheel) and of the travel log.
const openings={
  plains:{
    sunlit:'The light turns every grass stem translucent.',
    golden:'Even your shadow has a fine gold border.',
    bleached:'The stones are the color of old teeth.',
    vast:'A cloud could spend a week crossing this sky.',
    cloudless:'The sky is blue right down to the grass.',
    shimmering:'A thin slice of the horizon floats in the heat.',
    windswept:'All the grass has been combed the same way.',
    whistling:'A high clear note travels on the wind.',
    restless:'The wind has changed its mind twice already.',
    grassy:'The grass grows thick enough to hold a footprint.',
    dusty:'A fine coat of ochre dust has settled on your boots.',
    parched:'The ground has split into little islands of clay.',
    rolling:'The hills overlap like scales on a sleeping fish.',
    rutted:'Two old wheel ruts run a handspan deep.',
    tufted:'Each tuft of grass stands on its own little hill.',
    dry:'A hundred dry seed heads rattle together.',
    sprawling:'The slope takes its sweet time reaching the horizon.',
    arid:'Heat hangs a finger’s breadth above the stones.',
    meadow:'Little blooms crowd the folds of the meadow.',
    prairie:'Waves travel for miles through the prairie grass.',
    pasture:'Grass grows through the joints of a broken fence.',
    steppe:'Close-cropped grass outlines the ridges.',
    expanse:'The land takes up surprisingly little of the view.',
    flats:'You could set a marble down here with confidence.',
    heath:'Low bushes hug the high ground.',
    reach:'A narrow tongue of land stretches out between the waters.',
  },
  forest:{
    verdant:'Fresh green leaves light up from within.',
    shaded:'The shade feels cool against your eyelids.',
    lofty:'The highest branches are enjoying different weather.',
    rustling:'A whisper rushes from one crown to the next.',
    hushed:'You can hear your own breathing between the trees.',
    creaking:'The trees creak like a fleet of old ships.',
    resinous:'The air is sweet with warm pitch.',
    sylvan:'Patches of sunlight wander over the bark.',
    primeval:'A fallen giant has grown a forest of its own.',
    canopied:'Branches knit together high overhead.',
    overgrown:'New fronds uncurl through last year’s growth.',
    tangled:'Vines loop through vines in an excellent imitation of ropework.',
    mossy:'A velvet coat of moss rounds off every stone.',
    loamy:'The dark earth smells rich enough to eat.',
    gnarled:'Roots twist into great knuckles above the soil.',
    damp:'Drops of water hang from the tips of the needles.',
    brambly:'The brambles have acquired a thread from your cuff.',
    'leaf-strewn':'Leaves lie several autumns deep.',
    glade:'A pool of light fills the glade.',
    clearing:'A wide gap opens in the trees.',
    grove:'The big trees stand in a loose circle.',
    thicket:'Young trunks crowd each other for elbow room.',
    copse:'Small families of trees huddle together.',
    undergrowth:'A sea of ferns laps at the trunks.',
    hollow:'The ground dips into a sheltered bowl.',
    weald:'Ridge upon wooded ridge fades into the distance.',
    woods:'The trunks stand three and four deep in the gaps.',
  },
  swamp:{
    murky:'Your reflection gives out somewhere below the knees.',
    stagnant:'A fallen leaf sits in a perfect ring of scum.',
    squelching:'The mud makes a small, satisfied noise under your heel.',
    rotting:'An old log is slowly becoming part of the bank.',
    fetid:'The air has a distinct aftertaste.',
    dank:'Cold moisture gathers inside your collar.',
    noxious:'A sharp haze makes your eyes water.',
    misty:'Long white ribbons of mist catch on the reeds.',
    eerie:'The ripples reach the bank and turn back in perfect circles.',
    boggy:'A whole patch of ground trembles under one boot.',
    sodden:'Water wells up in the print of your heel.',
    peaty:'The peat has brewed the water as dark as tea.',
    brackish:'There is a hint of salt in the air.',
    mossy:'Moss fits the cypress knees like little green caps.',
    sunken:'Old stumps show just beneath the surface.',
    tangled:'A net of roots hangs over the water.',
    overgrown:'The reeds stand well above your head.',
    humid:'A film of moisture coats everything, including you.',
    marsh:'Reeds divide the shallows into a hundred tiny pools.',
    fen:'Water glides between low islands.',
    slough:'The slow channel curls out of sight.',
    bog:'A raft of moss heaves gently on the water.',
    mire:'Black mud shines between the rushes.',
    quagmire:'Thin plates of mud rise and settle again.',
    bayou:'The channel winds among the cypresses.',
    morass:'It takes a good eye to tell where the bank ends.',
  },
};

// A closer look and its follow-up stay together, even after a return trip.
const closeups={
  plains:[
    ['A little whirlwind is trying to pick up a feather.', 'It has acquired a great deal of dust and precisely one feather.'],
    ['A field mouse sits up with a seed in both paws.', 'The seed is nearly as big as its head. Breakfast may run into lunch.'],
    ['A grasshopper clings upside down to a stem.', 'Its antennae keep very good time with the breeze.'],
    ['Two long ears poke up through the grass.', 'They turn independently. One is keeping track of you.'],
    ['A flat stone bears the spiral of a tiny shell.', 'A second, smaller spiral fits neatly inside the first.'],
    ['Something has braided three blades of grass together.', 'The braid ends in a knot about the size of a pinhead.'],
    ['A brown bird has settled comfortably in a shallow hollow.', 'It tucks one foot away and becomes almost perfectly round.'],
    ['A thin line of ants threads through the grass.', 'Every ninth ant seems to be going the other way.'],
    ['A tuft of seed silk hangs motionless in the air.', 'A strand of spider silk gives the trick away.'],
    ['A beetle has climbed to the very tip of a stalk.', 'It spreads its wings, considers the matter and climbs back down.'],
    ['A patch of grass lies pressed into an oval.', 'At one end there are two smaller dents, just right for horns.'],
    ['A lark tries out a short run of notes.', 'From much farther off, another lark supplies the ending.'],
  ],
  forest:[
    ['A pinecone drops through the branches.', 'A squirrel peers down at the landing site. Then at you.'],
    ['A pale moth rests against a patch of lichen.', 'The lichen next to it opens a second pair of wings.'],
    ['A tiny fern grows in the fork of a tree.', 'Its roots fit entirely inside an abandoned snail shell.'],
    ['A woodpecker taps out three quick knocks.', 'After a long pause the trunk knocks back.'],
    ['An acorn has been wedged into a split in the bark.', 'There are five more above it, arranged by size.'],
    ['The bark curls away in thin brown scrolls.', 'Little trails beneath the bark look remarkably like handwriting.'],
    ['A leaf turns slowly at the end of a silk thread.', 'A very small spider is hauling it up, inch by inch.'],
    ['Three white mushrooms lean out from a root.', 'A fourth is making a determined effort to lift a twig.'],
    ['A wren comes hopping down a branch.', 'It pauses at a hole in the wood. Four open beaks appear.'],
    ['The shadow of a branch crosses a fallen log.', 'Something with a fine bushy tail runs along the shadow.'],
    ['A beetle sits in a bead of amber.', 'One tiny foot is raised, as if asking a question.'],
    ['The hollow in a stump holds a spoonful of water.', 'An entire upside-down tree fits in it.'],
  ],
  swamp:[
    ['Tiny green leaves drift apart on the water.', 'Two golden eyes rise in the gap. The leaves close again.'],
    ['A frog sits very still with its throat puffed out.', 'All that preparation produces a single, rather polite squeak.'],
    ['A water strider makes six little dents in the surface.', 'It pushes off. Six tiny rings spread across the pool.'],
    ['A bubble rises under a fallen leaf.', 'The leaf sails several inches before its passenger escapes.'],
    ['A small snail is climbing a reed.', 'The reed bends under its weight. The snail is going downhill now.'],
    ['A line of black tadpoles follows the bank.', 'One is testing a brand new pair of legs.'],
    ['A white feather spins in a patch of still water.', 'The point of the quill keeps coming back to you.'],
    ['A dragonfly rests on a broken stem.', 'Each of its four wings holds a slightly different sky.'],
    ['A small brown lump is breathing beside the water.', 'A toad opens one eye. The lump beside it opens two.'],
    ['A silver thread stretches across a puddle.', 'A spider is reeling it in from the far bank, drop by drop.'],
    ['A pair of nostrils breaks the surface.', 'A tiny turtle takes a very large breath.'],
    ['The mud is dotted with miniature chimneys.', 'A red claw reaches up to add one more pellet to the tallest.'],
  ],
};

const nearby={
  plains:[
    'A single red petal has caught on your boot.',
    'A pale feather lies across a patch of bare ground.',
    'Little crescents of earth mark the passage of hooves.',
    'A dozen tiny shadows flit over the grass.',
    'The nearest stalks come up to your knees.',
    'A white pebble sits neatly atop a black one.',
    'An old nest has rolled into a shallow dip.',
    'A faint smell of wild onion drifts past.',
    'The grass grows in a perfect ring here.',
    'A few wiry stems have bent into little hoops.',
    'The soil is warm through the soles of your boots.',
    'A little mound of fresh dirt quivers once.',
  ],
  forest:[
    'A fallen branch wears a sleeve of lichen.',
    'A single yellow leaf hangs at eye level.',
    'The air smells faintly of mushrooms.',
    'One old stump has been worn smooth as a seat.',
    'A long strip of bark curls up at your feet.',
    'Small round holes pepper a fallen log.',
    'A pair of seedlings shares a crack in a stone.',
    'A feather trembles in a forked twig.',
    'A root has grown clean through an old skull.',
    'An empty nest tilts in the crook of a branch.',
    'A red leaf lies face down on a green one.',
    'A spiderweb stretches between two low branches.',
  ],
  swamp:[
    'A procession of bubbles crosses a puddle.',
    'A drowned branch wears a collar of duckweed.',
    'The air tastes faintly of copper.',
    'A clump of rushes leans over the shallows.',
    'A curl of bark turns in a slow eddy.',
    'A ring of yellow pollen marks an old waterline.',
    'A little bank of silt is slipping into the water.',
    'A reed has grown through a fallen leaf.',
    'Tiny shells line the edge of a pool.',
    'A fan of long toes has left its print in the mud.',
    'A drop of water swells at the tip of a reed.',
    'A cracked eggshell floats past, right side up.',
  ],
};

function wilderness(address,cell,facing) {
  const {biome,words,key}=address;
  const direction='NESW'.indexOf(facing);
  // Advance the ring on every adjacent square. Use independent streams
  // for the immediate surroundings and the little story that follows.
  const ring=(seedFor(key,'ring')+cell.x+2*cell.y+direction)%3;
  const start=openings[biome][words[ring].id];
  const pick=(pool,stream)=>pool[(seedFor(key,stream+'/'+cell.x+','+cell.y)+direction)%pool.length];
  return [start+' '+pick(nearby[biome],'near'),...pick(closeups[biome],'look')];
}

const numbers=['Zero','One','Two','Three','Four','Five','Six'];
const candleNotes={
  lit:['Three candles of uneven height burn amber on an iron bracket.', 'The smallest has melted into a tiny wax staircase.'],
  partial:['Only one of the two candles is burning.', 'The cold wick has been trimmed quite recently.'],
  spent:['A cold stub of wax leans away from the trunk.', 'The bark has grown around the foot of the bracket.'],
  relay:['One blue flame passes from wick to wick.', 'You watch it make two circuits. None of the three candles gets any shorter.'],
};

function landmark(id,site) {
  const {level,design,detail,side}=site;
  const hand=side<0 ? 'left' : 'right';
  switch(id) {
    case 'merchant_train': {
      const badge=['a dot','a single bar','a diagonal slash','a ring','an hourglass','two parallel bars'][design];
      return ['A lamp swings beside the canvas wagon. Its pennant stirs on the '+hand+'.',
        'A little diamond of cloth bears a stitched mark, '+badge+'.',
        'A much smaller copy of the mark has been scratched into a wheel hub.'];
    }
    case 'great_cypress': {
      const bend=cypressBend(site);
      const trunk=Math.abs(bend)>=8 ? 'The great trunk hooks sharply to the '+hand+'.'
        : design===2 ? 'The trunk rises broad and almost perfectly straight.' : 'The trunk leans gently to the '+hand+'.';
      return [
        [trunk+' A dark hollow opens between the roots.',
          numbers[shelfCount(site)]+' pale shelves jut from the bark. White beetles patrol the grooves.',
          'Several beetles are carrying pieces of the same leaf.'],
        ['Still water fills the spaces between the roots.',
          'The reflection of a beetle travels across the pool.',
          'There it is, upside down on a root high overhead.'],
        ['Broad shelves of fungus climb the hollow in great uneven steps.',
          'A dusting of spores covers the lip of the widest shelf.',
          'Two rows of tiny footprints cross the dust. A third row joins them halfway.'],
        ['Light filters through the crown in long green shafts.',
          'A drop gathers at the end of a hanging vine.',
          'It lets go. Several heartbeats pass before you hear it land.'],
      ][level];
    }
    case 'blight_mire':
      return [['Two pools of pitch simmer beneath a forked snag.',
        'Green fumes curl around the dead wood on the '+hand+'.',
        'The wood is polished smooth just where the fumes touch it.'],
      ['A thin tongue of peat winds between the vents.',
        'Three plumes of vapor rise in ragged turns.',
        'The smell arrives a moment later. Unfortunate.'],
      ['A single black basin fills the hollow.',
        'Yellow light seeps through cracks in the crust.',
        'The cracks all seem to begin at the same slow bubble.']][level];
    case 'wisp_fen':
      return [['Three lights float beneath a willow.',
        'Each casts a little quivering streak on the water.',
        'A fish swims through all three and comes out striped.'],
      ['Six stones break the surface of the pool.',
        'Four lights hover above them, two large and two small.',
        'The smallest light dips low enough to meet its reflection.'],
      ['Three stones remain, with wide stretches of water between.',
        'A pair of wisps draws together and drifts apart.',
        'The ripples keep spreading long after the lights pull away.'],
      ['A great flame hangs over open water.',
        'Nine lesser lights form a crown above it.',
        'Where the light touches the water, tiny bubbles shine like pearls.']][level];
    case 'warrens':
      return [[
        'Roots hang like the teeth of a comb above the burrow mouth.',
        'A low clay arch presses close over your head.',
        'A wedge of clay divides the hollow into two dark arches.',
      ][level],level===2 ? 'Three claw marks score the clay between the arches.'
        : 'Three claw marks rake the clay on the '+(side>0?'left':'right')+'.',
      'A drop strikes the shallow pool. For a moment the sound fills the hollow.'];
    case 'wild_camp':
      return [level ? 'A bright fire burns between the tents. Crates stand close to the heat.'
        : 'Smoke rises from a ring of stakes and patched canvas.',
      'A pennant flutters above the tent on the '+(side>0?'left':'right')+'.',
      'The newest patch in the canvas looks just the size and shape of that pennant.'];
    case 'old_growth': {
      const notes=candleNotes[candleStyle(detail)] ?? [
        numbers[shelfCount(site)]+' fans of fungus grow straight from the bark on the '+hand+'.',
        'Their pale undersides are pleated like the pages of very small books.'];
      return [['Mossy pillars rise from a tangle of roots.',
        'Light runs along a thread of silk between the trunks.',
        'A little stand of ferns grows from a fallen hollow trunk.'][level],...notes];
    }
    case 'enchanted_copse':
      return [['Silver birches lean over a bed of ferns.',
        'The branches meet in an arch above the ferns.',
        'A star pulses between the silver trunks.'][level],
      numbers[copseLights(site)]+' lights '+(level===2 ? 'hold their places around the star.' : 'drift among the birches.'),
      level===2 ? 'The ferns still sway. Every frond bends towards the star.'
        : 'One fern follows a passing light, frond by frond.'];
    default: throw new Error('Missing portrait observations for '+id);
  }
}

// Callers own the temporary reading position. No chart or player data enters here.
export const lookCount=3;
export function observation(address,scene,facing,index=0) {
  const lines=scene.portrait ? landmark(scene.sceneId,scene.portrait)
    : wilderness(address,scene.cell,facing);
  return lines[index%lookCount];
}

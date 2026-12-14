import { seedFor } from './world.js';

// Each place phrase fits after a preposition. Keep both banks biome-local:
// even shared words like Mossy describe different surfaces on either side.
const plains = {
  places: {
    meadow:'the flower meadow', prairie:'the tall prairie grass', pasture:'the old pasture',
    steppe:'the open steppe', expanse:'the great plain', flats:'the level flats',
    heath:'the purple heath', reach:'the narrow spit',
  },
  skies: {
    sunlit:[
      p=>'Sunlight spills across '+p+' as the Gate opens.',
      p=>'A lark climbs into the sunlight above '+p+'.',
      p=>'Sunlight warms the stones along the edge of '+p+'.',
    ],
    golden:[
      p=>'Seed heads shine like gold across '+p+'.',
      p=>'A bee sails over '+p+', trailing a little gold dust.',
      p=>'Even the midges above '+p+' glint like small coins.',
    ],
    bleached:[
      p=>'The sun has taken nearly all the color out of '+p+'.',
      p=>'A bone-white lizard darts across the edge of '+p+'.',
      p=>'One scarlet poppy has the whole of '+p+' to itself.',
    ],
    vast:[
      p=>'There is room for a second sky above '+p+'.',
      p=>'A hawk dwindles to a speck high over '+p+'.',
      p=>'Somewhere across '+p+', thunder begins the long journey here.',
    ],
    cloudless:[
      p=>'The blue above '+p+' runs clean to the horizon.',
      p=>'A white feather turns in the clear sky over '+p+'.',
      p=>'A kite wheels over '+p+' in a sky entirely its own.',
    ],
    shimmering:[
      p=>'Heat makes a silver lake of '+p+' for an instant.',
      p=>'Even the horizon seems a little unsteady beyond '+p+'.',
      p=>'A hare bounds across '+p+'. The heat supplies a second hare.',
    ],
    windswept:[
      p=>'The wind comes charging across '+p+' to meet you.',
      p=>'A headwind straight off '+p+' gets both ears at once.',
      p=>'A thistledown parade sweeps past on its way across '+p+'.',
    ],
    whistling:[
      p=>'A high, clear note carries across '+p+'.',
      p=>'The wind whistles its way along '+p+', a little off key.',
      p=>'Two notes rise from '+p+'. A meadowlark supplies the third.',
    ],
    restless:[
      p=>'A gust skims across '+p+', then doubles back.',
      p=>'A scrap of fluff crosses '+p+' in three directions at once.',
      p=>'Two contrary winds meet at the edge of '+p+'.',
    ],
  },
  footing: {
    grassy:['Grass tickles your knees beside the return rune.','A cricket tunes up in the grass around the return rune.'],
    dusty:['Fine dust outlines every cut in the return rune.','Your boots leave two clean patches on the dusty return rune.'],
    parched:['Baked clay rings the return rune.','Dry clay flakes away from the rim of the return rune.'],
    rolling:['The return rune sits squarely on the first rise.','Beyond the return rune, one low swell follows another.'],
    rutted:['Old wheel ruts skirt the return rune on either side.','A pair of wagon tracks bends politely around the return rune.'],
    tufted:['A tuft of grass gives the return rune a fine mustache.','A wren ducks into a tussock beside the return rune.'],
    dry:['Dry stalks rattle against the lip of the return rune.','A brittle seed pod pops open beside the return rune.'],
    sprawling:['From the return rune the land falls away in long folds.','The return rune crowns a slope that goes on for miles.'],
    arid:['The stones around the return rune are hot through your soles.','A beetle shelters in the scant shade of the return rune.'],
  },
};

const forest = {
  places: {
    glade:'the glade', clearing:'the clearing', grove:'the ring of trees', thicket:'the thicket',
    copse:'the little copse', undergrowth:'the fern beds', hollow:'the wooded hollow',
    weald:'the wooded hills', woods:'the woodland path',
  },
  skies: {
    verdant:[
      p=>'New leaves cast a green light over '+p+'.',
      p=>'A moth the color of spring flutters across '+p+'.',
      p=>'Every shade of green seems to have gathered around '+p+'.',
    ],
    shaded:[
      p=>'The shade around '+p+' is cool enough for gooseflesh.',
      p=>'A little patch of daylight edges across '+p+'.',
      p=>'In the shade by '+p+', two sleepy eyes blink shut.',
    ],
    lofty:[
      p=>'Above '+p+', the treetops are still catching the sun.',
      p=>'A falling leaf takes its time reaching '+p+'.',
      p=>'Somewhere high above '+p+', a squirrel misjudges a jump.',
    ],
    rustling:[
      p=>'A thousand leaves applaud your arrival at '+p+'.',
      p=>'A rustle travels all the way around '+p+'.',
      p=>'Boughs over '+p+' shuffle like cards.',
    ],
    hushed:[
      p=>'The Gate’s last note dies at the edge of '+p+'.',
      p=>'A single feather floats above '+p+' in perfect silence.',
      p=>'Even the jays keep their opinions to themselves around '+p+'.',
    ],
    creaking:[
      p=>'Old timber groans on either side of '+p+'.',
      p=>'Two trees near '+p+' are having a lengthy disagreement.',
      p=>'A long creak rolls over '+p+' like a ship under sail.',
    ],
    resinous:[
      p=>'Warm pine scents the air around '+p+'.',
      p=>'Amber beads of sap glisten on the trunks by '+p+'.',
      p=>'The air around '+p+' smells of pine and sharp green apples.',
    ],
    sylvan:[
      p=>'A sunbeam skips across '+p+' to meet you.',
      p=>'Bright flecks of light dance in pairs above '+p+'.',
      p=>'A sunbeam glides across '+p+', quite against the wind.',
    ],
    primeval:[
      p=>'Trees broad enough to house a family stand guard over '+p+'.',
      p=>'A single ancient bough casts its shadow over '+p+'.',
      p=>'Trunks around '+p+' wear whole gardens in their forks.',
    ],
  },
  footing: {
    canopied:['The return rune glows beneath a roof of leaves.','A twig spirals down through the canopy onto the return rune.'],
    overgrown:['Green shoots crowd every groove in the return rune.','A riot of greenery nearly hides the return rune.'],
    tangled:['A vine has tied itself in knots around the return rune.','A loop of creeper brushes your ankle beside the return rune.'],
    mossy:['The return rune wears a thick green collar of moss.','Moss softens the stone lip of the return rune.'],
    loamy:['Rich soil crumbles underfoot beside the return rune.','A plump earthworm withdraws into the loam by the return rune.'],
    gnarled:['An old root curls around the return rune like a knuckle.','Twisted roots cradle the return rune a handspan above the soil.'],
    damp:['A fat drop lands squarely on the return rune.','Beads of water tremble on the rim of the return rune.'],
    brambly:['A thorn catches your cuff and lets go by the return rune.','Bramble tips arch over the return rune like fishhooks.'],
    'leaf-strewn':['A curled leaf skates across the return rune.','You land ankle-deep in leaves beside the return rune.'],
  },
};

const swamp = {
  places: {
    marsh:'the reed beds', fen:'the low islands', slough:'the crooked channel', bog:'the floating moss',
    mire:'the mudflats', quagmire:'the trembling crust', bayou:'the cypress bend', morass:'the drowned banks',
  },
  skies: {
    murky:[
      p=>'Something dark slips out of sight near '+p+'.',
      p=>'A dim green light winks once above '+p+'.',
      p=>'The murk around '+p+' swallows a heron feet first.',
    ],
    stagnant:[
      p=>'A cloud of gnats hangs perfectly still above '+p+'.',
      p=>'The air over '+p+' has apparently retired from circulation.',
      p=>'A dragonfly hangs above '+p+' like a pin in a map.',
    ],
    squelching:[
      p=>'A splendid squelch rolls across '+p+'.',
      p=>'A wet slurp rises from '+p+' in answer to your boots.',
      p=>'The mud near '+p+' takes an immediate liking to your heels.',
    ],
    rotting:[
      p=>'A log quietly comes apart near '+p+'.',
      p=>'A smell of soft pears rises from '+p+'.',
      p=>'A soft crash echoes across '+p+' as old timber gives way.',
    ],
    fetid:[
      p=>'A breeze off '+p+' makes a powerful first impression.',
      p=>'Even the flies keep a respectful distance from '+p+'.',
      p=>'A distinctly eggy smell rolls in from '+p+'.',
    ],
    dank:[
      p=>'Rain drums a brisk welcome all across '+p+'.',
      p=>'A fine cold rain hangs over '+p+'.',
      p=>'Rain patters around '+p+' in a dozen different keys.',
    ],
    noxious:[
      p=>'Yellow spores drift over '+p+' in slow spirals.',
      p=>'An acrid haze catches the light above '+p+'.',
      p=>'A sharp green smell comes rolling off '+p+'.',
    ],
    misty:[
      p=>'A white ribbon of mist unwinds over '+p+'.',
      p=>'For a moment the mist parts above '+p+'.',
      p=>'Low fog moves across '+p+' at a stately walking pace.',
    ],
    eerie:[
      p=>'A ripple crosses '+p+'. A second follows it home.',
      p=>'Something across '+p+' repeats the last note of the Gate.',
      p=>'Something under '+p+' is humming through its teeth.',
    ],
  },
  footing: {
    boggy:['The ground wobbles gently around the return rune.','The return rune bobs once beneath your boots.'],
    sodden:['Water wells up in your footprints beside the return rune.','A trickle runs off the return rune and into your boot.'],
    peaty:['Black peat stains the edges of the return rune.','Tea-colored water laps at the return rune.'],
    brackish:['Salt crystals sparkle in the grooves of the return rune.','A salty film dulls the shine of the return rune.'],
    mossy:['A cushion of moss fringes the return rune.','Wet moss creeps over the rim of the return rune.'],
    sunken:['Only the return rune and the tops of old stumps stand clear.','A sunken stump lies just below the return rune.'],
    tangled:['Knotted roots grip the return rune from below.','Roots weave a little raft beneath the return rune.'],
    overgrown:['Tall reeds bow over the return rune.','The return rune shines through a thick fringe of reeds.'],
    humid:['Moisture beads on the return rune in an instant.','A drop slides from your nose onto the return rune.'],
  },
};

const voices={plains,forest,swamp};

// A whole passage can take precedence at a particular address and visit.
// These are observations only. They never start an event or grant knowledge.
const passages={
  'plains/golden/rolling/prairie':[
    'Warm wind combs the grass into long golden waves. At your feet, the return rune shines between the stems.',
  ],
  'plains/restless/dusty/reach':[
    'Dust races down the narrow spit of land, changes its mind and comes straight back. The return rune glows through the haze.',
  ],
  'plains/golden/rutted/pasture':[
    'The last fence post casts a long gold shadow. Two wheel ruts part around the return rune and meet again beyond it.',
  ],
  'forest/verdant/canopied/woods':[
    'The Gate opens under a high green roof. A pine needle spirals down and lands precisely in the center of the return rune.',
  ],
  'forest/hushed/mossy/glade':[
    'Your first footfall makes no sound. Nor does your second. A green beetle scales the mossy rim of the return rune.',
  ],
  'forest/rustling/leaf-strewn/weald':[
    'The wooded hills erupt in applause. A single red leaf lands on the return rune with a tiny, belated clap.',
  ],
  'swamp/rotting/sunken/mire':[
    'A rotten stump sinks into the mud with a magnificent gulp. The air around the return rune smells of overripe pears.',
  ],
  'swamp/eerie/tangled/slough':[
    'The water settles around the roots of the return rune. A second set of ripples comes down the channel from behind you.',
  ],
  'swamp/murky/humid/bayou':[
    'Your boots sink into the soft earth. A frog blinks at you from the rim of the return rune. He seems unimpressed.',
    'The frog is back on the return rune. This time he makes room for your boot.',
    'A small frog occupies the return rune. He has brought a considerably smaller frog.',
  ],
};

// When a sign needs room, keep the weather and place and give the ground
// a shorter beat. Both variants preserve the return rune as the way home.
const brief={
  plains:{
    grassy:['Grass rims the return rune.','Grass hugs the return rune.'],
    dusty:['Dust coats the return rune.','Dust rims the return rune.'],
    parched:['Clay bakes by the return rune.','Hard clay skirts the return rune.'],
    rolling:['The return rune tops a rise.','The return rune sits uphill.'],
    rutted:['Ruts flank the return rune.','Ruts skirt the return rune.'],
    tufted:['Tufts fringe the return rune.','Tufts dot the return rune.'],
    dry:['Dry stalks tap the return rune.','Dry pods ring the return rune.'],
    sprawling:['Hills roll past the return rune.','The return rune overlooks miles.'],
    arid:['The return rune is hot.','The return rune radiates heat.'],
  },
  forest:{
    canopied:['Leaves shade the return rune.','Leaves veil the return rune.'],
    overgrown:['Shoots veil the return rune.','Shoots ring the return rune.'],
    tangled:['Vines bind the return rune.','Vines grip the return rune.'],
    mossy:['Moss rims the return rune.','Moss pads the return rune.'],
    loamy:['Loam dusts the return rune.','Loam rims the return rune.'],
    gnarled:['Roots grip the return rune.','Roots cup the return rune.'],
    damp:['Dew beads on the return rune.','The return rune drips.'],
    brambly:['Thorns ring the return rune.','Briars guard the return rune.'],
    'leaf-strewn':['Leaves bury the return rune.','Leaves pile on the return rune.'],
  },
  swamp:{
    boggy:['The return rune bobs.','The return rune tips.'],
    sodden:['Water laps at the return rune.','The return rune drips.'],
    peaty:['Peat stains the return rune.','Peat rims the return rune.'],
    brackish:['Salt flecks the return rune.','Salt coats the return rune.'],
    mossy:['Moss pads the return rune.','Moss hugs the return rune.'],
    sunken:['The return rune dips low.','Water rims the return rune.'],
    tangled:['Roots knot under the return rune.','Roots grip the return rune.'],
    overgrown:['Reeds hide the return rune.','Reeds crowd the return rune.'],
    humid:['The return rune glistens.','Dew films the return rune.'],
  },
};

export function arrival(address,visits=1,hint=null) {
  const {biome,key,words}=address;
  const [character,terrain,geography]=words.map(word=>word.id);
  const voice=voices[biome];
  const opening=voice.skies[character], closing=voice.footing[terrain];
  // Old journals may have no reliable crossing count. Use local scenery
  // without implying this is a first visit or inventing a remembered meeting.
  const index=visits===null ? 0 : visits-1;
  const passage=visits===null ? null : passages[key]?.[index];
  const pick=(lines,stream)=>lines[(seedFor(key,stream)+index)%lines.length];
  const air=pick(opening,'arrival/air')(voice.places[geography]);
  const base=passage ?? air+' '+pick(closing,'arrival/ground');
  if(!hint) return base;
  const full=base+' '+hint;
  if(passage || full.length<=160) return full;
  return air+' '+pick(brief[biome][terrain],'arrival/ground')+' '+hint;
}

// Forest layouts are pinned on first entry. The tune and the residents belong
// to a site, while answers, knots and crossings belong to a single adventure.
import {activity,depth,regional,siteOf} from './dressing.js';
import {seedFor} from './world.js';

export const isGrove=f=>f?.layoutVersion===5 && ['old_growth','enchanted_copse'].includes(f.poiId);
const growth=f=>f.poiId==='old_growth';
const plans={
  old_growth:[
    ['..oo.','o.o.o','ooooo','.ooo.','..o..'],
    ['.ooo.','.oooo','.o..o','ooooo','..o..'],
  ],
  enchanted_copse:[
    ['..o..','.ooo.','ooooo','o.o.o','ooooo'],
    ['.ooo.','oo.oo','ooooo','.o.o.','.ooo.'],
  ]
};
for(const [id,levels] of Object.entries(plans)) plans[id]=levels.map(rows=>({
  open:new Set([...rows.join('')].flatMap((c,i)=>c==='o'?[i]:[]))
}));
export const grovePlan=f=>plans[f.poiId][depth(f)-1];
const quiet=f=>activity(siteOf(f))==='simple';
const rare=f=>activity(siteOf(f))==='memorable';
const tones=[
  {name:'Bellcup',glyph:'L',note:'low',at:10,description:'Amber petals hang like bells.'},
  {name:'Glassreed',glyph:'M',note:'middle',at:12,description:'Blue flutes sway on a single stem.'},
  {name:'Starbell',glyph:'H',note:'high',at:14,description:'Five violet petals catch the light.'}
];
const orders=['012','021','102','120','201','210'];
export const melody=site=>[...orders[seedFor(site,'choir/v1')%6]].map(i=>tones[i]);
const notes=site=>melody(site).map(t=>t.note).join(' · ');
const impressions=['All three hollows are dark.','One hollow glows.','Two hollows glow.','All three shine.'];
export const curtain=f=>isGrove(f)&&!growth(f)&&depth(f)===1&&!quiet(f)&&f.changes?.song!==3;
const flowerAt=at=>tones.find(t=>t.at===at);
const first=(world,f)=>world.charts[f.siteKey+'/1'].changes;
const silkSign={
  listeners:'Every Lamplighter turns toward the same empty patch of fern.',
  hanging_rain:'Drops hang on the silk like lenses. In each, a tiny upside-down forest.'
};

function thread(world,f,at) {
  const {repair}=first(world,f);
  if(depth(f)===1) {
    if(at===17 || at===16 || at===11) {
      const hint=at===17?'Pale silk quivers under an arch. It runs west.':at===16?'The thread turns north. An empty shell clings to it.':'A parcel of leaves sways on the silk. Two lights bob just west.';
      return {id:'silk',glyph:'~',name:'Silk thread',hint};
    }
    if(at!==10) return;
    if(!repair&&!quiet(f)) return {id:'moth',glyph:'✧',name:'The Lamplighter',prompt:'Six feet, two ends and a little too much distance.',
      hint:'A furry moth grips one broken end of the silk with all six feet. Its antennae light the other end. ACT to help.'};
    const knot=repair==='tie'?'Your enormous knot has acquired a tiny, perfect bow.':repair?'A warm antenna brushes your thumb.':'A Lamplighter strings beads of resin on the silk.';
    return {id:'resin',glyph:'✧',name:'Lamplighter silk',hint:knot+' ACT to watch.'};
  }
  if(at===17||at===7) {
    const known=f.changes?.linked;
    return {id:'log',glyph:known?'◎':'○',name:known?'Hollow log · '+(at===17?'to C2':'to C4'):'Hollow log',
      hint:known?'The hollow leads to '+(at===17?'C2':'C4')+'. ACT to crawl through.':'A hollow trunk runs '+(at===17?'north':'south')+' under the roots. ACT to crawl through.'};
  }
  if(at===2) {
    const light=repair==='hold'?'Something soft settles on your shoulder. The clearing fills with stars.':repair?'The resin shines all the way to your lopsided knot.':'The hollow opens above a sea of ferns. A resin bead catches the last light.';
    return {id:'overlook',glyph:'✦',name:'Fern overlook',hint:light+' ACT to linger.'};
  }
}

function garden(f,at) {
  if(depth(f)===2) {
    if(at===12) return {id:'wing',glyph:'✧',name:'Glasswing',prompt:'The butterfly opens its wings. Which note will you offer?',
      hint:(f.changes?.duet?'The Glasswing sings your '+f.changes.duet+' note back to you.':'A flower sings. A butterfly answers, its wings clear except for veins of colored glass.')+' ACT to sing with it.'};
    if(at===16||at===18) return {id:'pollen',glyph:'·',name:'Violet dust',hint:'A trail of violet pollen crosses the moss toward the heart of the garden.'};
    return;
  }
  const song=f.changes?.song??0;
  if(at===17) return {id:'stone',glyph:String(song),name:'Listening stone',
    hint:quiet(f)?'The passage stands open. Three flowers sing freely to the north.':('The stone sings '+notes(f.siteKey)+'. '+impressions[song]+(song===3?' The branches stand apart.':' Answer with the flowers to the north.'))};
  if(at===7) return {id:'boughs',glyph:curtain(f)?'×':'↑',name:curtain(f)?'Interwoven branches':'Open boughs',
    hint:curtain(f)?'The branches knit shut. Repeat the stone’s song on the three flowers.':'The branches arch over a path north into the Still Garden.'};
  const flower=flowerAt(at);
  if(flower) return {id:'flower',...flower,hint:flower.description+' '+flower.name+' sings the '+flower.note+' note. ACT to sound it.'};
}

function objectAt(world,f,x=f.x,y=f.y) {
  return growth(f)?thread(world,f,y*5+x):garden(f,y*5+x);
}
function verbs(obj) {
  switch(obj.id) {
    case 'moth':return [['hold','Hold the loose end'],['tie','Tie the ends']];
    case 'resin':return [['watch','Watch the moth']];
    case 'log':return [['crawl','Crawl through']];
    case 'overlook':return [['linger','Stay a moment']];
    case 'flower':return [['sound','Sound the blossom']];
    case 'wing':return tones.map(t=>[t.note,'Sing '+t.note]);
  }
}
function sound(f) {
  const flower=flowerAt(f.y*5+f.x);
  const site=f.siteKey,n=f.changes.song??0;
  const extra=regional(site)==='double_echo'?' A second echo answers in another key.':'';
  const line=flower.name+' sounds the '+flower.note+' note. ';
  if(quiet(f)||n===3) return {...(quiet(f)?{key:'last',value:flower.note}:{}),line:line+'The boughs sway, still open.'+extra};
  const value=melody(site)[n]===flower?n+1:0;
  const outcome=value===3?'All three hollows blaze. The branches part to the north.':value?impressions[value]:'The stone falls quiet. Try again from the first note.';
  return {key:'song',value,line:line+outcome+extra};
}
function resolve(state,f,id) {
  const place=regional(f.siteKey);
  switch(id) {
    case 'hold':return {key:'repair',value:id,line:'You hold still. Six little feet stitch the ends together. The moth rubs its soft collar against your wrist.'};
    case 'tie':return {key:'repair',value:id,line:'Your knot holds. The Lamplighter walks all the way around it twice. One drop of resin lights up.'};
    case 'watch':return {line:silkSign[place]??'It rolls a bead of resin between two feet. For an instant the light shines through both feet.'};
    case 'crawl':return {travel:'link',x:2,y:f.y===3?1:3,key:'linked',value:true,
      line:f.y===3?'You wriggle through the log. Ferns brush your face. The overlook lies north.':'You crawl back through the dark. Daylight shows between the roots to the south.'};
    case 'linger': {
      const help=first(state.world,f).repair;
      const assembly=rare(f)?'A hundred Lamplighters lift their antennae together. A hundred tiny dawns.':'A sleeping moth breathes inside a cocoon as thin as onion skin.';
      return {line:assembly+' '+(silkSign[place]??(help==='hold'?'One stays on your shoulder.':help?'A single thread of light leads back to your knot.':'Somewhere below, a fern slowly uncurls.'))};
    }
    case 'sound':return sound(f);
    default:{
      const response=place==='borrowed_song'?'It sings the hum of the return rune, right down to the little wobble at the end.':
        rare(f)?'The garden joins in. A fourth note rings out from somewhere beneath your feet.':
        'Pollen shakes loose in a golden puff. A second flower takes up the tune.';
      return {key:'duet',value:id,line:'You sing the '+id+' note. The Glasswing answers. '+response};
    }
  }
}
function arrival(f) {
  if(depth(f)===2) return growth(f)?'The Fallen Giant. A dark hollow opens north of your boots. You can also walk around.':'The Still Garden. Glass wings flash beyond a fork in the path.';
  if(f.y===0) return 'The passage is at your feet. ACT to descend again.';
  return growth(f)?'The Root Cathedral. Silver silk gleams under the arch to the north.':'The Listening Grove. Three shallow hollows mark a stone just north of you.';
}
export const forestSite={matches:isGrove,objectAt,verbs,resolve,arrival};

export function forestDetails(world,f) {
  const a=first(world,f),b=world.charts[f.siteKey+'/2']?.changes;
  return growth(f)?['Thread · '+(a.repair??(quiet(f)?'intact':'broken')),'Log · '+(b?.linked?'C4 ↔ C2':'untraced'),'Lighting · '+(rare(f)?'communal':'local')]:
    ['Song · '+(quiet(f)?'free play':notes(f.siteKey)),quiet(f)?'Last note · '+(a.last??'none'):'Stone · '+(a.song??0)+' / 3','Passage · '+(quiet(f)||a.song===3?'open':'closed'),'Duet · '+(b?.duet??'none')];
}
export function forestArt(world,f) {
  const a=first(world,f),obj=objectAt(world,f);
  return {id:obj?.id,voice:obj?.note,lit:a.repair||quiet(f),chorus:rare(f),duet:f.changes.duet,
    song:a.song??0,active:obj?.note && (quiet(f)?a.last===obj.note:melody(f.siteKey).slice(0,a.song??0).some(t=>t.note===obj.note))};
}
export function validForest(f,visited,world) {
  if(!isGrove(f)) return false;
  const c=f.changes,site=siteOf(f),one=depth(f)===1;
  if(!one && !world.charts[site+'/1'].visited.includes('2,0')) return false;
  if(curtain(f)&&visited.includes('2,0')) return false;
  if(!Object.keys(c).length) return true;
  if(Object.keys(c).length!==1) return false;
  if(growth(f)) return one ? !quiet(f)&&visited.includes('0,2')&&['hold','tie'].includes(c.repair)
    : c.linked===true&&visited.includes('2,1')&&visited.includes('2,3');
  if(!one) return visited.includes('2,2')&&tones.some(t=>t.note===c.duet);
  if(quiet(f)) return tones.some(t=>t.note===c.last && visited.includes(t.at%5+',2'));
  return Number.isInteger(c.song)&&c.song>=0&&c.song<=3&&melody(site).slice(0,c.song).every(t=>visited.includes(t.at%5+',2'));
}

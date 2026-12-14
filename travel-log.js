import {isTree,objectAt,rumor,treeState} from './cypress.js';
import {hearing,listen} from './signals.js';
import {obstruction} from './passages.js';
import { recordFinding } from './field-records.js';
import { lookCount } from './observation.js';
import { encounter } from './peculiarities.js';
import { footsteps, stepKind } from './footsteps.js';
import { arrival } from './narration.js';
import { siteName } from './journal.js';
import { getActiveFrame, getBiome, getCurrentTile, getFrameTitle, getPoi, inspectSurroundings, tileKey } from './engine.js';

// The console and the Reading Room each own one narrator per crossing.
// Keep the log segments intact so formatted text and plain text agree.
export function travelLog(initial) {
  const {address}=initial;
  const visit=initial.world.regions[address.key].visits;
  const regionalStory=encounter(address,visit);
  const narrateStep=footsteps();
  const hear=hearing();
  let consecutiveLooks=0, lookIndex=0;
  function resetLook() {
    lookIndex=0;
    consecutiveLooks=0;
  }
  function opening() {
    const hint=regionalStory?.arrival();
    const passage=arrival(address,visit,hint);
    return {
      kind:'Arrival',source:hint ? 'narration.js + folklore.js' : 'narration.js',
      rule:(initial.world.journal?.[address.key]?.nickname ?? address.name).toUpperCase(),
      prefix:'»',variant:'biome',
      segments:[{text:getBiome(address.biome).name,className:'fx-highlight'},' · '+passage],
    };
  }
  function forward(previous,result) {
    const {state}=result;
    if(result.blocked && result.reason!=='outside') {
      const reply=obstruction(result.reason,previous.facing,previous,result.water);
      return {kind:'Obstruction',source:'passages.js',reply,prefix:'!',variant:'blocked',
        typewriter:false,segments:[reply]};
    }
    if(result.blocked) return {
      kind:'Boundary',source:'travel-log.js',prefix:'!',variant:'blocked',typewriter:false,shake:true,
      segments:[{text:'BOUNDARY',className:'fx-danger-badge'},
        ` The ${result.directionLabel.toLowerCase()} edge bars further travel.`],
    };
    resetLook();
    const frame = getActiveFrame(state);
    const biome = getBiome(frame.biomeId);

    const priority=result.poiEntered || result.poiLeft || result.featureHit;
    if(priority && frame.kind==='overworld') hear(previous,frame,false);
    if (result.poiEntered) {
      const poi = result.poiEntered;
      const actionCue =
        poi.kind === 'dungeon'
          ? ' Press ACT to venture inside.'
          : ' Press ACT to draw closer.';
      const segments = [
        `${poi.enterText} `,
        { text: siteName(state.world,result.tile.siteKey,poi,true).toUpperCase(), className: 'fx-badge' },
        `.${actionCue}`,
      ];
      if (poi.eerieWord) {
        segments.push(' The air feels ', { text: poi.eerieWord, className: 'fx-tremor' }, '.');
      }
      return {kind:'Landmark',source:'engine.js + travel-log.js',prefix:'»',variant:'poi',segments};
    }

    if (result.poiLeft && !result.featureHit) {
      return {
        kind:'Departure',source:'travel-log.js',
        prefix: '>',
        segments: [
          `You leave ${siteName(state.world,result.previousSite,result.poiLeft)} behind and step back into the open ${biome.name.toLowerCase()}.`,
        ],
      };
    }

    const local=objectAt(state.world,frame);
    if(local) return {kind:'Object',source:'cypress.js',prefix:'◆',reply:local.hint,segments:[local.hint]};
    if (result.featureHit === 'return_gate') {
      return {
        kind:'Return rune',source:'travel-log.js',
        prefix: '»',
        variant: 'poi',
        segments: [
          'Carved stones hum softly around the ',
          { text: 'RETURN RUNE', className: 'fx-badge' },
          '. Press ACT to return to Haven.',
        ],
      };
    }

    if (result.featureHit === 'poi_deeper') {
      const poi = getPoi(frame.poiId);
      const verb = poi?.depthStyle === 'ascent' ? 'climbs upward' : 'winds deeper';
      return {
        kind:'Passage',source:'travel-log.js',
        prefix: '»',
        variant: 'poi',
        segments: [
          `A narrow passage ${verb}. Press `,
          { text: 'ACT', className: 'fx-badge' },
          ' to continue.',
        ],
      };
    }

    if (result.featureHit === 'poi_exit') {
      return {
        kind:'Threshold',source:'travel-log.js',
        prefix: '»',
        segments: [
          'You stand at the entry threshold. Press ',
          { text: 'ACT', className: 'fx-ink-badge' },
          ' to withdraw.',
        ],
      };
    }

    const familiar=previous.visited.includes(tileKey(frame.x,frame.y));
    const history=frame.kind==='poi' ? state.world.charts[frame.key].history : state.world.regions[frame.key];
    const visit=history?.visits ?? 1;
    const slot=stepKind(frame,visit,familiar);
    const sign=regionalStory?.step(frame,slot==='quiet');
    const signal=frame.kind==='overworld' && hear(previous,frame,!sign && slot!=='quiet');
    if(signal) return {kind:'Sound',source:'signals.js',slot,familiar,reply:signal,prefix:'>',segments:[signal]};
    const line=sign ?? narrateStep(state.address,frame,visit,familiar,getPoi(frame.poiId));
    const source=sign ? 'folklore.js' : frame.kind==='poi' ? 'footsteps.js + engine.js' : 'footsteps.js';
    return {kind:sign ? 'Sign' : line ? 'Footstep' : 'Quiet',source,slot,familiar,
      reply:sign,prefix:'>',segments:line ? [line] : []};
  }
  function transition(result,withdraw=false) {
    const {state,kind,poi}=result;
    const tip=kind==='visit_vignette' && rumor(state);
    if(tip) return {kind:'Visit',source:'cypress.js',prefix:'◆',variant:'poi',reply:tip,segments:[tip]};
    if(kind==='visit_vignette') return {
      kind:'Visit',source:'engine.js',prefix:'◆',variant:'poi',reply:poi.visitText,
      segments:[{text:siteName(state.world,getCurrentTile(state).siteKey,poi,true).toUpperCase(),
        className:'fx-badge'},' '+poi.visitText],
    };
    resetLook();
    const title=getFrameTitle(getActiveFrame(state),state.world);
    const label={rule:title.toUpperCase(),prefix:'»',source:'travel-log.js'};
    const f=getActiveFrame(state);
    if(isTree(f)) {
      const {drained,ladder}=treeState(state.world,f.siteKey);
      const line=f.page===3?'Daylight at last. A pool glints beyond the great knot. Follow either rim.':
        f.page===2?'The shelves fork above you. A crooked line of nail heads runs west.':
        f.y===4?(ladder?'A ladder sways here. ACT to climb or leave.':drained?'The root pool is low. The north stair stands clear.':'The path runs north to a wooden sluice. A pool laps at its boards.'):
        'Passage onward · ACT to climb. The sluice is south.';
      return {...label,kind:kind==='go_deeper'?'Floor':kind==='enter_poi'?'Entrance':'Retreat',source:'cypress.js',reply:line,segments:[line]};
    }
    if(kind==='enter_poi') return {...label,kind:'Entrance',variant:'poi',source:'engine.js',segments:[poi.interiorIntro]};
    if(kind==='go_deeper') {
      const verb=poi.depthStyle==='ascent' ? 'climb higher' : 'press deeper';
      return {...label,kind:'Floor',variant:'poi',segments:[`You ${verb} into ${title}.`]};
    }
    if(kind==='retreat_poi') return {...label,kind:'Retreat',
      segments:[`You ${withdraw ? 'withdraw' : 'emerge'} back into ${title}.`]};
    throw new Error('Expected a trail transition');
  }
  function look(state,deliberate=false) {
    const frame=getActiveFrame(state);
    const pool=objectAt(state.world,frame)?.id==='crown';
    const info = inspectSurroundings(state,pool ? Number(deliberate && consecutiveLooks>0) : lookIndex);
    if (!info) return;
    consecutiveLooks=deliberate ? consecutiveLooks+1 : 0;
    const found=deliberate && regionalStory?.investigate(getActiveFrame(state),consecutiveLooks>=2);
    // Insert the special reading without skipping either half of a local story.
    if(!found) lookIndex=(lookIndex+1)%lookCount;
    const detail=found ? found.detail : info.detail;
    const before=state;
    if(found) state=recordFinding(state,found);
    const notice=before!==state ? 'Peculiarity recognized · '+found.name+' · Atlas updated.' : '';
    const sound=deliberate && !found ? listen(getActiveFrame(state)) : '';
    const reply=[info.cue,sound,detail,notice].filter(Boolean).join(' ');
    const tagClass =
      info.aheadStatus === 'wall'
        ? 'fx-danger-badge'
        : info.aheadStatus === 'poi'
          ? 'fx-badge'
          : 'fx-ink-badge';

    const source=found ? 'folklore.js + engine.js' : 'observation.js + engine.js'+(sound?' + signals.js':'');
    return {state,entry:{kind:found ? 'Recognition' : 'LOOK',source,reply,notice,prefix:'◆',
      segments:[{text:info.hereLabel.toUpperCase(),className:tagClass},' '+detail+(sound?' '+sound:'')+' '+info.cue]}};
  }
  return {opening,forward,look,resetLook,transition};
}

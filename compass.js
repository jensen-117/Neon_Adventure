import {getActiveFrame} from './engine.js';
import {CARDINALS,passage,survey} from './passages.js';
import {objectAt} from './interactions.js';
import {submerged} from './cypress.js';

// Coordinates stay north-up in the model. The compass itself handles rotation.
export function localChart(state) {
  const f=getActiveFrame(state);
  const radius=f.kind==='overworld'?2:1;
  const known=new Set(f.visited),{clay}=survey(f);
  const cells=[];
  for(let dy=-radius;dy<=radius;dy++) for(let dx=-radius;dx<=radius;dx++) {
    const x=f.x+dx,y=f.y+dy,key=x+','+y;
    const tile=f.grid[y]?.[x];
    let kind='fog';
    const bars=[];
    if(!tile) kind='outside';
    else if(clay.has(key)) kind='wall';
    else if(known.has(key)) {
      if(!dx&&!dy) kind='here';
      else if(submerged(f,x,y)) kind='water';
      else if(tile.feature || (f.kind==='overworld'&&tile.poiId) || objectAt(state.world,f,x,y)) kind='mark';
      else kind='trail';
      for(const d of CARDINALS) {
        const q=passage(f,d,x,y);
        if(q.kind==='closed-edge') bars.push({d,water:q.water});
      }
    }
    cells.push({dx,dy,kind,bars});
  }
  return {size:2*radius+1,cells};
}

const ink='var(--ink)',gold='#ffbe52',mint='#5fffd1';
const square=(x,y,w,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="${c}"/>`;
export function chartArt({size,cells}) {
  const pitch=55/size, a=pitch/2, r=a-1;
  const layers=[],edges=[];
  for(const {dx,dy,kind,bars} of cells) {
    if(kind==='outside') continue;
    const place=`translate(${60+dx*pitch} ${60+dy*pitch})`;
    let shape=square(-r,-r,2*r,'#303431');
    if(kind==='trail') shape=square(-r,-r,2*r,ink);
    if(kind==='mark') shape=`<path d="M0 -${a} L${a} 0 0 ${a} -${a} 0Z" fill="${gold}"/>`;
    if(kind==='wall') shape=square(-r,-r,2*r,'#69472d')+
      `<path d="M-${r} ${r} L${r} -${r}" stroke="#d99562" stroke-width="2"/>`;
    if(kind==='water') shape=square(-r,-r,2*r,'#214564')+`<path d="M-${r} 0h${2*r}" stroke="#89ddff" stroke-width="2"/>`;
    if(kind==='here') shape=square(-a,-a,pitch,'#000');
    layers.push(`<g data-cell="${kind}" transform="${place}">${shape}</g>`);
    for(const {d,water} of bars) edges.push(`<path transform="${place} rotate(${90*CARDINALS.indexOf(d)})" d="M-${r} -${a}h${2*r}" stroke="${water?'#7edcff':'#ff715c'}" stroke-width="3"/>`);
  }
  return square(31,31,58,'#000')+layers.join('')+edges.join('');
}

export function mountChart(dial) {
  const svg=dial.ownerSVGElement;
  const ns=svg.namespaceURI;
  const chart=document.createElementNS(ns,'g');
  const pointer=document.createElementNS(ns,'path');
  chart.id='local-chart';
  chart.setAttribute('shape-rendering','crispEdges');
  pointer.setAttribute('fill',mint);
  pointer.setAttribute('stroke','#000');
  pointer.setAttribute('stroke-width','1');
  const original=[...dial.querySelectorAll('.compass-hub,.compass-inner,.compass-subtick')];
  const labels=[...dial.querySelectorAll('.compass-cardinal-group')].map(g=>g.parentNode);
  const positions=labels.map(g=>g.getAttribute('transform'));
  const index=svg.querySelector('.compass-index');
  const hub=svg.querySelector('.compass-hub');
  const impact=document.createElementNS(ns,'path');
  impact.id='compass-impact';
  impact.setAttribute('stroke','#ff8966');
  impact.setAttribute('stroke-width','3');
  const description=document.createElementNS(ns,'desc');
  description.id='compass-description';
  svg.setAttribute('aria-describedby',description.id);
  svg.append(description,pointer,impact);
  dial.append(chart);
  pointer.id='chart-pointer';
  const expanded=['translate(60 19)','translate(101 60)','translate(60 101)','translate(19 60)'];
  let timer, lastArt;
  function clearFeedback() {
    clearTimeout(timer);
    impact.style.display='none';
    pointer.classList.remove('stepping');
    hub.classList.remove('stepping');
  }
  function paint(state,angle,{localChartOn,northUp}) {
    clearFeedback();
    const active=localChartOn && !!getActiveFrame(state);
    const fixed=active && northUp;
    dial.style.setProperty('--dial-angle',(fixed?0:angle)+'deg');
    for(const el of original) el.style.display=active?'none':'';
    labels.forEach((g,i)=>g.setAttribute('transform',active?expanded[i]:positions[i]));
    chart.style.display=pointer.style.display=active?'':'none';
    index.style.display=fixed?'none':'';
    if(!active) {
      chart.replaceChildren();
      lastArt=null;
      delete chart.dataset.size;
      delete chart.dataset.orientation;
      description.textContent='';
      return;
    }
    // Even while inspecting an Atlas page, track the adventurer's physical frame.
    const local=localChart(state);
    chart.dataset.size=local.size;
    chart.dataset.orientation=fixed?'north':'forward';
    const art=chartArt(local);
    if(art!==lastArt) chart.innerHTML=lastArt=art;
    const small=local.size===5;
    pointer.setAttribute('d',small?'M60 54 L66 65 60 63 54 65Z':'M60 52 L68 67 60 64 52 67Z');
    impact.setAttribute('d',small?'M55 54h10':'M52 51h16');
    for(const el of [pointer,impact]) el.setAttribute('transform',`rotate(${fixed?-angle:0} 60 60)`);
    description.textContent=`${local.size} by ${local.size} local chart, ${fixed?'north':'forward'} up. MAP opens the full chart.`;
  }
  function feedback(blocked) {
    clearFeedback();
    if(blocked) {
      if(!chart.dataset.size) return;
      impact.style.display='';
    } else {
      (chart.dataset.size?pointer:hub).classList.add('stepping');
    }
    timer=setTimeout(clearFeedback,150);
  }
  return {paint,feedback,clearFeedback};
}

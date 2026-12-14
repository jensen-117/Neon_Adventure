import { companion } from './phenomena.js';
const {sin,cos,round,floor,abs,PI}=Math;
const angle=PI/72;

export function plains(tools,{effect,flow},step,t,{atmosphere,cell,phenomenon}) {
  const {dot,line,noise,wrap,offsetFrom}=tools;
  const {terrain,geography:geo}=atmosphere;
  const wide=effect==='flock', gust=effect==='gusts', hot=effect==='mirage';
  const horizon=(geo==='expanse' ? 31 : geo==='heath' ? 22 : geo==='flats' ? 28 : 25)
    +(wide ? (geo==='expanse' ? 3 : 7) : 0);
  const wind=gust ? 7*sin(t*.23)+2*sin(t*.59) : t*flow;
  const lean=gust ? 2*sin(t*.23) : flow;
  const sx=effect==='chaff' ? 55 : 62;
  const sy=effect==='chaff' ? 18 : hot ? 14 : 8;
  const radius=effect==='chaff' ? 6 : wide ? 2 : 4;
  for(let x=0;x<144;x++) {
    for(let y=0;y<horizon+4;y++) {
      const d=(x-sx)**2+(y-sy)**2;
      const band=floor(y*3.3/horizon+((x+y)%2)*.42+(x%2)*.2);
      let c=9+Math.min(3,band);
      if (d<=radius**2) c=8;
      else if (d<(radius+3)**2 && (x+y)%2===0) c=12;
      dot(x,y,c);
    }
  }
  // Overlapping cloud lobes, with high wisps moving faster than their bases.
  if (effect!=='kites') for (const [cx,cy,w,h] of [[8,12,18,7],[30,14,10,4],[88,7,18,5],[125,16,25,8],[53,3,9,2]]) {
    const long=effect==='streamers' || effect==='seeds';
    const start=cx+round(wind*(cy<10 ? .62 : .33));
    for(let j=-w;j<=w;j++) {
      const f=abs(j)/w;
      const rise=round((1-f*f)*(h*(long ? .45 : 1)*(.78+.2*sin(j*.6)+.18*cos(j*.35))+noise(cx+j,cy)));
      const base=cy-round(f*1.5);
      for(let k=0;k<rise;k++) dot(start+j,base-k,k>=rise-1 ? (gust ? 12 : 8) : k<2 ? 13 : gust ? 10 : 12);
      if(long && f>.7) dot(start+j,base+2,12);
    }
  }
  if(phenomenon==='second_sun') companion(tools,sx,sy,radius,t);
  if(wide || effect==='kites') {
    for(let i=0;i<(wide ? 7 : 3);i++) {
      const x=wrap(28+i*6+floor(t*.63)), y=11+abs(i-3)*2+round(sin(t*.17+i));
      const wing=round(sin(t*.74+i));
      dot(x,y,1);
      dot(x-1,y+wing,1);
      dot(x+1,y+wing,1);
      if(wide && i%2===0) {
        dot(x-2,y+wing,1);
        dot(x+2,y+wing,1);
      }
    }
  }
  for(let x=0;x<144;x++) {
    const a=x*angle;
    const shimmer=hot ? round(sin(t*.7+x*.33)*.85) : 0;
    let ridge=horizon-4+round(sin(a*3)*2+sin(a*7)+noise(x,1)*1.5)+shimmer;
    let far=horizon+round(1.8*sin(a*2+.6));
    let mid=horizon+4+round(2.4*cos(a*2));
    let field=horizon+9+round(2*sin(a*3+1));
    switch(geo) {
      case 'meadow':
        far+=round(3*sin(a*2-2.5));
        mid=far+3;
        field=mid+3;
        break;
      case 'steppe':
        ridge=horizon-4-round(7*abs(sin(a*2))+3*cos(a*7)+noise(x,1)*2)+shimmer;
        far=horizon-1+round(sin(a*4));
        mid=far+5;
        break;
      case 'expanse':
        ridge=horizon-1+shimmer;
        far=horizon;
        mid=far+2;
        field=mid+3;
        break;
      case 'flats':
        ridge=horizon+shimmer;
        far=horizon;
        mid=far+3;
        field=mid+5;
        break;
      case 'heath':
        ridge-=round(2+3*cos(a*3));
        far+=round(3*sin(a*3));
        mid=far+4;
        field=mid+3;
        break;
      case 'reach':
        far=horizon;
        mid=far+1;
        field=mid+7;
        break;
    }
    for(let y=ridge;y<48;y++) {
      const fine=noise(x,y);
      let c=13;
      if(geo==='steppe' && y<far) {
        if(y-ridge<2 && ridge<horizon-9) c=7;
        else if(sin(a*4+y*.15)+fine>.75) c=2;
      }
      if(y>=far) c=y===far ? 6 : 4;
      if(y>=mid) {
        c=y===mid ? 5 : 3;
        if(y>mid && fine>.65 && sin(a*4+y*.8-wind*.19)>.2) c=4;
      }
      if(hot && abs(y-far)<2 && sin(x*.15+y*3+t*.6)>.5) c=7;
      if(y>=field) {
        const wave=sin(a*3-wind*.36+y*.83+sin(a*2)*1.35);
        c=4+round(wave+fine-.5)-(y>39 ? 1 : 0);
        if(effect==='sunbreak' && sin(a*4-t*.23+y*.16)>.3) c++;
        if(gust && sin(a*3-t*.46+y*.2)<-.1) c--;
      }
      if(geo==='flats' && y>mid) c=(y%4===0 && fine>.35) ? 5 : 3;
      if(geo==='reach' && y>=mid) {
        const d=y-mid;
        // Look north along the spit. Across the water, the mainland
        // fills the southern skyline and sweeps into a lower western bank.
        const spit=abs(offsetFrom(x,reachAxis(d)))-d*1.3-2;
        const inland=offsetFrom(x,120);
        const coast=inland<0 ? 17+3*sin(d*.6)+d*.2 : 16+4*cos(d*.43)+d*.21;
        const bank=abs(inland)-Math.min(23,coast);
        if(spit>0 && bank>0) {
          c=spit<2 ? 6 : bank<1.4 ? 4 : y%3===0 ? 13 : 2;
        } else if(bank<=0) {
          const crest=4+round(2*sin(a*4)+sin(a*7));
          if(d<crest) c=fine>.7 ? 4 : 3;
          else if(d===crest) c=5;
        }
      }
      dot(x,y,c);
    }
  }
  // Low trees break the broad southern ridge, clear of the north view.
  if(geo==='reach') {
    for(const x of [110,114,117,134,136]) {
      const h=2+round(noise(x,2)*3);
      for(let j=0;j<h;j++) line(x-1,horizon+1-j,3,2);
      line(x-2,horizon+2-h,5,3);
    }
  }
  // Small stands along the far ridge establish scale.
  if(geo==='prairie' || geo==='pasture' || geo==='meadow')
  for (const [x,h] of [[12,3],[16,5],[21,3],[75,4],[107,3],[116,5],[120,4]]) {
    const base=horizon+4+round(2.4*cos(x*angle*2));
    for(let i=1;i<h;i++) dot(x,base-i,1);
    for(let j=-2;j<=2;j++) {
      const top=base-h+round(abs(j)*.6);
      dot(x+j,top,3);
      if(abs(j)<2) line(x+j,top+1,1,2);
    }
  }
  if(geo==='meadow') {
    for(let i=0;i<145;i++) {
      const x=wrap(i*41), y=horizon+5+round(noise(x,5)*10+2*sin(angle*x*2-2.5));
      dot(x,y+1,2);
      line(x,y,i%3 ? 1 : 2,i%2 ? 8 : 6);
    }
  }
  if(geo==='pasture') {
    // Long abandoned rail fence, slumping into gaps along the hillside.
    for(let x=0;x<144;x++) {
      const base=horizon+9+round(3*sin(x*angle*2+.6));
      const n=x%12;
      const broken=x>=36 && x<60 || x>=108 && x<120;
      if(!broken) {
        const fall=x>=24 && x<36 ? round(n*.5) : 0;
        dot(x,base-6+fall,1);
        dot(x,base-5+fall,2);
        if(x<24 || x>65) dot(x,base-2,1);
      }
      if(n===0 && x!==48) {
        const h=broken ? 4 : 9;
        for(let j=0;j<h;j++) line(x+round(j*sin(x)*.18),base-j,2,0);
        dot(x+round((h-1)*sin(x)*.18),base-h,6);
      }
    }
  }
  if(geo==='heath') {
    for(let i=0;i<32;i++) {
      const x=wrap(i*37), base=horizon+6+round(3*sin(angle*x*3)+noise(x,1)*8);
      for(let j=-5;j<=5;j++) {
        const h=round(4-abs(j)*.65+noise(x+j,3)*2);
        for(let k=0;k<h;k++) dot(x+j,base-k,k===h-1 ? 5 : k>1 ? 2 : 1);
      }
    }
  }
  if(terrain==='rolling') for(let x=0;x<144;x++) {
    const u=wrap(x+step*7);
    const h=round((.5+.5*sin(u*angle*4+1))*3+noise(u,2)*6);
    const bend=lean+sin(x*angle*4-t*.54)*.7;
    for(let j=0;j<h;j++) {
      const tip=x+round(bend*j*j/30);
      dot(tip,47-j,j===h-1 && u%4===0 ? 7 : u%3);
      if(j>4 && u%5===1) dot(tip+1,47-j,5);
    }
    if(u%9===0) {
      const y=43-round(noise(u,5)*(wide ? 2 : 6));
      line(x,y,2,8);
      dot(x,y+1,6);
    }
  }
  else ground(tools,terrain,cell,wind,lean,geo==='reach' ? horizon+1 : null);
  if(['seeds','dust','chaff','streamers','gusts'].includes(effect)) {
    const tuft=effect==='seeds';
    for(let i=0;i<(tuft ? 9 : 24);i++) {
      const x=i*37+round(wind*(1+i%3*.5));
      const y=19+i*7%23+round(sin(i+t*.34)*3);
      line(x,y,effect==='streamers' ? 4 : 1,8);
      if(tuft) { dot(x-1,y-1,8); dot(x+1,y-1,8); dot(x,y+1,4); }
    }
  }
}

const reachAxis=d=>48-round(5*sin(d*.28));

// The last few rows follow the cell, leaving distant landforms in place.
function ground({dot,line,wrap,noise,offsetFrom},terrain,{phase,accent,anchor,height},wind,lean,reachStart) {
  for(let x=0;x<144;x++) {
    const u=wrap(x+phase*7), a=u*angle;
    const base=40+round(1.6*sin(a*3));
    const grain=noise(u,3);
    const sway=sin(4*a-wind*.43);
    if(terrain==='sprawling') {
      const start=round(37+5*sin(a*2)+sin(a*4));
      for(let y=start;y<48;y++) {
        const d=y-start;
        dot(x,y,d===0 ? 6 : d<3 ? 4 : d<6 ? 3 : 2);
        if(noise(u,y)>.88) dot(x,y,4);
      }
      continue;
    }
    for(let y=base;y<48;y++) dot(x,y,noise(u,y)>.8 ? 4 : 3);
    if(terrain==='grassy' || terrain==='dry' || terrain==='tufted') {
      const dry=terrain==='dry';
      if(dry && grain<.65 || terrain==='tufted' && sin(a*8)+grain<.9) continue;
      const h=round(4+grain*(terrain==='tufted' ? 6 : 10)+2*sin(a*3));
      for(let j=0;j<h;j++) {
        const tip=x+round((sway+lean)*j*j/65);
        dot(tip,47-j,dry ? 5 : j>h-3 ? 4 : u%3);
        if(dry && j>=h-3) dot(tip-1,47-j,7);
        if(j===4) dot(tip-1,42,2);
      }
    }
    if(terrain==='parched') {
      const split=base+3+round(sin(a*6)*1.5+grain);
      dot(x,split,1);
      dot(x,split+1,5);
      if(u%13===0) for(let j=0;j<6;j++) dot(x+round(j*.7),split+(u%2 ? j : -j),1);
    }
    if(terrain==='rutted') {
      for(let j=0;j<13;j++) {
        const center=reachStart===null ? 44+round(4*sin(j*.36+phase*.2)) : reachAxis(j+35-reachStart);
        const distance=abs(offsetFrom(x,center));
        const rut=abs(distance-(reachStart===null ? 2+j : 1+j*.85));
        if(rut<1+j*.12) dot(x,j+35,rut<1 ? 1 : 5);
        else if(distance<j && noise(u,j)>.7) dot(x,j+35,2);
      }
    }
    if(terrain==='dusty') {
      const dx=x+round(wind*1.5);
      const h=38+round(2*sin(a*5)+sin(a*9));
      for(let j=0;j<4;j++) if(grain+sin(a*3)>.34 && (j+x)%3)
        dot(dx,h+j,j===0 ? 7 : 5);
    }
  }
  for(let i=0;i<(terrain==='arid' ? 14 : 2);i++) {
    const x=anchor+i*(terrain==='arid' ? 31 : 72);
    const y=46-round(noise(x,5)*4);
    if(terrain==='arid' || accent===0) {
      const r=2+round(noise(x,1)*3);
      for(let j=-r;j<=r;j++) {
        const h=round((r-abs(j))*.65+1);
        for(let k=0;k<h;k++) dot(x+j,y-k,k===h-1 ? 6 : j<0 ? 2 : 1);
      }
    } else if(terrain==='rutted' && accent===1 && i===0) {
      // A snapped post, with no lettering or landmark marker.
      for(let j=0;j<6+height;j++) line(x+round(j*.4),y-j,2,1);
      line(x+3,y-6,4,2);
    } else {
      for(let j=-2;j<=2;j++) {
        const h=round(2+noise(x+j,1)*5);
        for(let k=0;k<h;k++) dot(x+round(j*k/3),y-k,1);
        const dx=x+round(j*h/3);
        if(j%2) line(dx,y-h,2,accent%2 ? 7 : 5);
        else dot(dx,y-h,4);
      }
    }
  }
}

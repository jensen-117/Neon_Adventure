const {sin,cos,round,floor,abs,PI}=Math;
const angle=PI/72;

export function plains({dot,line,noise,wrap}, {effect,flow}, step,t) {
  const wide=effect==='flock', gust=effect==='gusts', hot=effect==='mirage';
  const horizon=wide ? 32 : 25;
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
    const ridge=horizon-4+round(sin(a*3)*2+sin(a*7)+noise(x,1)*1.5)+shimmer;
    const far=horizon+round(1.8*sin(a*2+.6));
    const mid=horizon+4+round(2.4*cos(a*2));
    const field=horizon+9+round(2*sin(a*3+1));
    for(let y=ridge;y<48;y++) {
      const fine=noise(x,y);
      let c=13;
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
      dot(x,y,c);
    }
  }
  // Small stands along the far ridge establish scale.
  for (const [x,h] of [[12,3],[16,5],[21,3],[75,4],[107,3],[116,5],[120,4]]) {
    const base=horizon+4+round(2.4*cos(x*angle*2));
    for(let i=1;i<h;i++) dot(x,base-i,1);
    for(let j=-2;j<=2;j++) {
      const top=base-h+round(abs(j)*.6);
      dot(x+j,top,3);
      if(abs(j)<2) line(x+j,top+1,1,2);
    }
  }
  for(let x=0;x<144;x++) {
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

const {sin,cos,round,floor,abs,PI}=Math;
const angle=PI/72;

export function forest({dot,line,ink,noise,wrap},{effect,flow},step,t) {
  const old=effect==='ancients', tall=effect==='heights', quiet=effect==='silence';
  const rustle=effect==='leaves', sway=effect==='boughs', rays=effect==='sunshafts';
  const time=t*flow;
  const floorY=tall ? 37 : 31;
  const light=round(sin(time*.16)*3);
  // Distant trunks disappear into a luminous gap.
  for(let x=0;x<144;x++) {
    const a=x*angle;
    const ground=floorY+round(2*sin(a*3));
    for(let y=0;y<48;y++) {
      const n=noise(x,y);
      let c=5+round(sin(a*2-2)+y/27);
      if((x+round(sin(y*.11+x*.04)))%9<2) c--;
      if(y>=ground) {
        const path=abs(x-49-round(sin(y*.4)*3));
        c=path<(y-ground)*.62+2 ? 6 : 3;
        c+=round(n*1.6-.8+sin(y*1.6+a*4)*.65);
        if(y>39) c--;
      }
      dot(x,y,Math.max(0,Math.min(c,8)));
    }
  }
  function foliage(cx,cy,r,h,base) {
    for(let j=-r;j<=r;j++) {
      const x=cx+j;
      const extent=round(h*(1-j*j/(r*r))*.8+noise(x,cy)*2);
      const flutter=round(sin(time*.37+x*.42)*extent*.14);
      for(let i=-extent;i<=extent;i++) {
        const y=cy+i+flutter;
        if(y<0 || y>=48) continue;
        const lit=noise(x,y)>.68 && sin(time*.3+x*.25+y*.6)>.05;
        dot(x,y,base+(i<0 ? 1 : 0)+(lit ? 1 : 0));
      }
    }
  }
  function trunk(cx,base,r,c) {
    const bend=(sway ? 3.3 : .6)*sin(time*.5+cx);
    const lean=sin(cx)*.11;
    for(let y=0;y<=base;y++) {
      const d=base-y;
      const x=cx+round(d*lean+sin(y*.24+cx)*.7+bend*(d/base)**2);
      const width=round(r*(1-d*.009)+Math.max(0,5-d)*r*.33);
      for(let j=-width;j<=width;j++) {
        const rim=(cx<49 ? j===width : j===-width);
        const bark=(j+r+round(sin(y*.24+j*.6)))%4===0;
        dot(x+j,y,rim ? c+2 : c+(bark ? 1 : 0));
      }
      if(d<6) for(const dir of [-1,1]) line(x+dir*(r+9-d*2),y,2,c);
      if(y===base-19 || y===base-24) {
        const dir=y===base-19 ? 1 : -1;
        for(let i=0;i<13;i++) {
          const branchY=y-round(i*.75+sin(i*.68));
          line(x+i*dir,branchY,i<6 ? 3 : 2,c);
          if(i===9) for(let k=0;k<5;k++) dot(x+i*dir,branchY-k,c);
        }
      }
    }
  }
  for(const x of [3,22,36,63,74,99,114,132]) trunk(x,floorY-1,1,3);
  for(let x=0;x<144;x+=6) foliage(x,floorY-2+round(sin(x)*2),6,2,3);
  for(const x of [25,68,105,137]) trunk(x,floorY+2,old ? 4 : 2,2);
  for(let x=0;x<144;x+=8) {
    const depth=round(6+4*sin(x*angle*2+.5));
    foliage(x,depth,10,tall ? 4 : 7,3);
  }
  // Sliding breaks in the canopy cast diagonal light across the middle distance.
  for(let y=0;y<43;y++) for(let x=0;x<144;x++) {
    const v=wrap(x+round(y*.54)-light);
    const width=rays ? 9 : 5;
    const beam=(v%72>=56 && v%72<56+width) || v%72===52 || v%72===49;
    const i=y*144+x;
    if(beam && !quiet && effect!=='shade' && (x+y)%2===0)
      ink[i]=Math.min(8,ink[i]+(rays ? 3 : 1));
    if(rays && beam && y<36) ink[i]=Math.min(8,ink[i]+1);
    if(effect==='shade' && sin(x*.25+y*.33+time*.27)>.12) ink[i]=Math.max(1,ink[i]-1);
  }
  for(const x of [10,86,122]) {
    trunk(x,tall ? 43 : 40,old ? 9 : tall ? 3 : 5,0);
    foliage(x,5,20,7,1);
    if(old || sway) for(let i=-2;i<=2;i++) {
      const length=15+round(noise(x+i,1)*11);
      for(let y=6;y<length;y++) {
        const dx=x+i*7+round(sin(y*.3+i+time*.15));
        dot(dx,y,1);
        if((y+i)%4===0) dot(dx+1,y,3);
      }
    }
  }
  for(let x=0;x<144;x+=6) {
    foliage(x,1,9,round(5+sin(x*.31)*2),1);
    const pos=wrap(x-step*6);
    const bank=cos(x*angle*2-.8);
    foliage(pos,46-round(bank*2.5),7,4,bank>.3 ? 0 : 1);
  }
  // Ferns at the near edge and small fungi beside the trail.
  for(let i=0;i<12;i++) {
    const x=wrap(i*13-step*6), h=4+round(noise(i,4)*7);
    const dir=i%2 ? 1 : -1;
    for(let j=0;j<h;j++) {
      const dx=x+dir*round(j*.52);
      dot(dx,47-j,0);
      if(j%2===0) { dot(dx+1,46-j,3); dot(dx-1,47-j,2); }
    }
    if(i%3===2) {
      const y=39+i%4;
      line(x,y,3,old ? 7 : 5);
      dot(x+1,y-1,7);
      dot(x+1,y+1,3);
    }
  }
  const count=quiet ? 4 : effect==='pollen' ? 44 : rustle ? 25 : old ? 9 : 13;
  for(let i=0;i<count;i++) {
    const phase=i*19+(quiet ? t*.32 : time);
    let x=i*37+32+round(4*sin(phase*.23));
    let y=13+round((phase+i*5)%28);
    if(quiet || old) {
      y=24+i%10+round(2*sin(phase*.3));
      if(sin(phase*.4)<-.3) continue;
      if(old) { dot(x-1,y,5); dot(x+1,y,5); }
    } else if(effect==='pollen' || tall) {
      y=38-round(phase%32);
      x+=round(time*.4);
    } else if(rustle || effect==='sprouts') {
      x+=round(phase*.65);
      dot(x+1,y+round(sin(phase)),rustle ? 6 : 5);
    }
    dot(x,y,i%3===0 ? 7 : 8);
  }
}

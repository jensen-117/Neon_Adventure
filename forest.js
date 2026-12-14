const {sin,cos,round,abs,PI}=Math;
const angle=PI/72;

const stands={
  woods:       [[3,22,36,63,74,99,114,132],[25,68,105,137],[10,86,122]],
  glade:       [[2,15,25,73,80,98,109,139],[19,79,99,126],[6,90,135]],
  clearing:    [[2,6,85,99,117,136],[105,125],[1,98]],
  grove:       [[9,25,39,57,72,91,112,129],[18,35,61,80,115,138],[8,91,126]],
  thicket:     [[1,9,15,19,25,29,32,37,43,52,55,62,67,76,82,96,103,110,119,127,134,142],[4,13,21,31,36,53,60,65,75,87,95,106,114,121,133,140],[16,70,98,127]],
  copse:       [[13,19,25,65,70,80,107,135],[18,23,66,72,77,119],[13,78,115]],
  undergrowth: [[2,15,30,41,60,74,90,105,125,137],[13,38,77,109,128],[4,90,102]],
  hollow:      [[3,17,27,39,67,81,113,134],[17,33,66,99,124],[8,81,117]],
  weald:       [[],[8,92,121],[4,104]]
};

export function forest(tools,{effect,flow},step,t,{atmosphere,cell}) {
  const {dot,line,ink,noise,wrap}=tools;
  const {terrain,geography:geo}=atmosphere;
  const [far,mid,near]=stands[geo];
  const open=geo==='clearing' || geo==='copse' || geo==='weald';
  const thicket=geo==='thicket';
  const old=effect==='ancients', tall=effect==='heights', quiet=effect==='silence';
  const rustle=effect==='leaves', sway=effect==='boughs', rays=effect==='sunshafts';
  const time=t*flow;
  const floorY=tall ? 37 : 31;
  const light=round(sin(time*.16)*3);
  const groundAt=x=>floorY+round(2*sin(x*angle*3))-
    (geo==='hollow' ? round(13*(1+cos((x-11)*angle*2))*.5) : 0);
  // Distant trunks disappear into a luminous gap.
  for(let x=0;x<144;x++) {
    const a=x*angle;
    const ground=groundAt(x);
    for(let y=0;y<48;y++) {
      const n=noise(x,y);
      let c=5+round(sin(a*2-2)+y/27);
      if(open) {
        c=6+round(y/36);
        const layers=geo==='weald' ? 3 : 1;
        for(let i=0;i<layers;i++) {
          const ridge=ground-5-i*7+round(4*sin(a*(i+2)+i)+n*2);
          if(y>=ridge) { c=3+i; break; }
        }
      } else if((x+round(sin(y*.11+x*.04)))%9<2) c--;
      if(y>=ground) {
        const path=abs(x-49-round(sin(y*.4)*3));
        const clearing=geo==='glade' || geo==='clearing';
        const lit=clearing ? path<(geo==='glade' ? 18 : 37)-(y-ground)*.4 :
          geo==='woods' || geo==='hollow' ? path<(y-ground)*.62+2 : false;
        c=lit ? 6 : 3;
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
  const treeBase=x=>geo==='hollow' ? groundAt(x) : floorY;
  for(const x of far) trunk(x,treeBase(x)-1,1,3);
  for(let x=0;x<144;x+=6) {
    const h=geo==='undergrowth' ? 7 : geo==='weald' ? 4 : 2;
    foliage(x,treeBase(x)-2+round(sin(x)*2),6,h,3);
  }
  for(const x of mid) {
    const offset=geo==='grove' ? round(5*cos((x-14)*angle*2)) : 0;
    trunk(x,treeBase(x)+2+offset,thicket ? 1 : old ? 4 : geo==='grove' ? 3 : 2,2);
  }
  for(let x=0;x<144;x+=8) {
    if(open && !mid.some(pos=>abs(pos-x)<13)) continue;
    if(geo==='glade' && x>30 && x<64) continue;
    const depth=round(6+4*sin(x*angle*2+.5));
    foliage(x,depth,10,tall ? 4 : 7,3);
  }
  // Sliding breaks in the canopy cast diagonal light across the middle distance.
  for(let y=0;y<43;y++) for(let x=0;x<144;x++) {
    const v=wrap(x+round(y*.54)-light);
    const width=rays ? 9 : 5;
    const beam=(v>=56 && v<56+width) || v===52 || v===49;
    const i=y*144+x;
    if(beam && !quiet && effect!=='shade' && (x+y)%2===0)
      ink[i]=Math.min(8,ink[i]+(rays ? 3 : 1));
    if(rays && beam && y<36) ink[i]=Math.min(8,ink[i]+1);
    if(effect==='shade' && sin(x*.25+y*.33+time*.27)>.12) ink[i]=Math.max(1,ink[i]-1);
  }
  for(const x of near) {
    trunk(x,tall ? 43 : 40,old ? 9 : tall || thicket ? 3 : 5,0);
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
    if(terrain==='canopied') foliage(x,1,9,round(5+sin(x*.31)*2),1);
    else if(!open && x%18===0) foliage(x,0,8,3,1);
    const pos=wrap(x-step*6);
    const bank=cos(x*angle*2-.8);
    if(geo==='undergrowth') foliage(pos,38-round(bank*3),9,7,2);
    if(terrain==='canopied' || terrain==='tangled' || terrain==='damp')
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
  if(terrain!=='canopied') forestFloor(tools,terrain,cell,time);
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

// Keep the center gap legible through the nearest leaves.
function forestFloor({dot,line,noise,wrap},terrain,{phase,anchor,height,accent},time) {
  for(let i=0;i<8;i++) {
    const x=i*18+phase+round(noise(i,phase)*7);
    const y=46-round(noise(x,3)*4);
    const h=6+round(noise(x,1)*10);
    switch(terrain) {
      case 'overgrown':
        for(let j=-3;j<=3;j++) {
          const length=h+round(4*sin(j*1.3+i));
          for(let k=0;k<length;k++) {
            const dx=x+round(j*k*.32+sin(time*.24+x)*k*.1);
            const dy=47-k+round(j*j*.53);
            dot(dx,dy,1);
            if(k%2) {
              line(dx-2,dy-1,2,3);
              line(dx+1,dy-2,2,4);
            }
          }
        }
        break;
      case 'tangled':
        for(let j=0;j<=18;j++) {
          const dx=x+j;
          const dy=3+round((h+2)*sin(j*PI/18)+sin(time*.16+i)+1.5*sin(j*.6+x));
          dot(dx,dy,1);
          dot(dx,dy+1,2);
          if(j%4===2) {
            line(dx-1,dy+2,3,3);
            dot(dx,dy+3,4);
          }
        }
        for(let j=0;j<h+4;j++) {
          const dx=x+round(sin(j*.56+i)*2);
          dot(dx,j,1);
          dot(dx+1,j,2);
        }
        break;
      case 'mossy':
        for(let j=-8;j<=8;j++) {
          const rise=round(h*.46*(1-j*j/64)+noise(x+j,4)*2);
          for(let k=0;k<rise;k++) {
            const top=rise-1-k;
            dot(x+j,y-k,top===0 ? 5 : top<2+noise(x+j,6)*2 ? 3 : j<0 ? 1 : 2);
          }
          line(x+j,y+1,1,0);
        }
        break;
      case 'loamy':
        for(let j=0;j<18;j++) {
          const dx=i*18+j;
          const top=40+round(2*sin(dx*angle*4+phase)+noise(dx,3));
          for(let k=top;k<48;k++) {
            const grain=noise(dx,k);
            dot(dx,k,k===top ? 3 : grain>.95 ? 4 : grain>.75 ? 2 : 1);
          }
          if(j%7===0) dot(dx,top-1,5);
        }
        break;
      case 'gnarled':
        for(let dir of [-1,1]) for(let j=0;j<=14;j++) {
          const dx=x+dir*j;
          const dy=y+round(3*sin(j*.45+i)-.42*(14-j));
          const width=round(5-j*.3);
          for(let k=0;k<=width;k++) dot(dx,dy+k,k===0 ? 4 : k===1 ? 2 : 0);
          if(j===9) for(let k=0;k<6;k++) dot(dx+dir*k,dy+k,1);
        }
        break;
      case 'damp': {
        const age=(time+i*11+phase)%32;
        const tip=round(6+h*.55);
        for(let j=0;j<=tip;j++) {
          dot(x,j,1);
          if(j%3===0) line(x-2,j,5,2);
        }
        if(age<15) dot(x,tip+1,7);
        else if(age<24) {
          const dy=round(tip+(age-15)*(y-tip)/9);
          dot(x,dy,8);
          dot(x,dy-1,6);
        }
        const r=round((age-24)*.65);
        line(x-4,y,8,4);
        line(x-2,y-1,4,6);
        if(r>0) { dot(x+r,y,8); dot(x-r,y,8); }
        break;
      }
      case 'brambly':
        for(let j=-9;j<10;j++) {
          const dy=45-round((h-3)*(1-j*j/81)+1.7*sin(x+j*.6));
          dot(x+j,dy,0);
          dot(x+j,dy+1,1);
          if(j%3===0) {
            dot(x+j,dy-1,2);
            dot(x+j+1,dy-2,4);
          }
          if(j%5===0) line(x+j,dy+2,2,6);
        }
        break;
      case 'leaf-strewn':
        for(let j=0;j<26;j++) {
          const dx=x+round(noise(x,j)*19);
          const dy=37+round(noise(x+1,j)*10);
          const c=2+(j+accent)%5;
          line(dx,dy,2,c);
          dot(dx+2,dy-1,c-1);
        }
        break;
    }
  }
  // A tiny patch of shelf fungi or a fallen twig.
  for(const [x,twig] of [[anchor,accent%2],[anchor+64+height*5,!(accent%2)]]) {
    const y=44-height;
    if(twig) {
      line(x-4,y,9,1);
      for(let i=0;i<4;i++) dot(x+i,y-i,2);
      line(x+2,y-3,3,5);
    } else for(let i=0;i<3;i++) {
      const dy=y+i%2*2;
      line(x+i*3,dy,3,5);
      dot(x+i*3+1,dy-1,7);
      dot(x+i*3+1,dy+1,2);
    }
  }
}

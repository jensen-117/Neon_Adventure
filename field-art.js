// Dry-land landmarks. The shared outdoor pass supplies sky, tree line and soil.
const {sin,cos,round,floor,abs,hypot}=Math;
const earth=[[8,6,12],[30,17,22],[54,30,29],[87,47,34],[132,72,43],[174,108,57],[223,159,86]];
const ember=[255,98,35], gold=[255,182,51], white=[255,246,168];

export function createFieldArt({dot,bar,disc,noise,dither,wood,cloth}) {
  function warrens({level,side,design,detail},region,t,object) {
    const p=region.light.palette;
    const bend=side*(3+design%3*2), center=48+bend;
    const rise=[13,16,10,12,15,11][design];
    const lip=x=>round(11+abs(x-center)*.54+2*sin(x*.29+detail));
    // The turf rolls down to meet the clay. Indoors the roof fills the frame.
    for(let x=0;x<96;x++) {
      const top=level ? 0 : lip(x);
      for(let y=top;y<48;y++) {
        const grit=noise(x,y);
        const seam=round(y*.65+2*sin(x*.14+detail)+sin(x*.4+y*.2));
        let c=earth[2+(seam+3)%3];
        if(level) c=earth[1+(seam+3)%2];
        if(grit>.87) c=earth[level?3:5];
        if(!level && y-top<3+floor(3*grit)) c=p[y===top ? 6 : 3];
        if(y>=35) c=earth[grit>.82 ? 3 : 2];
        dot(x,y,c);
      }
    }
    // Each passage cuts an irregular, recessed arch with a shaded inner rim.
    function arch(cx,base,w,h,phase) {
      for(let y=base-h-4;y<=base;y++) {
        const v=(base-y)/h;
        const skew=round(bend*v*.46+sin(phase+v*5)*1.4);
        for(let x=cx-w-9;x<=cx+w+9;x++) {
          const u=(x-cx-skew)/w;
          const r=hypot(u,v)+.042*sin(8*u+phase+v*4)+.027*cos(13*v+u);
          if(r>1.14) continue;
          const band=r<.71 ? 0 : r<.83 ? 1 : r<.95 ? 2 : r<1.06 ? 4 : 3;
          const lit=band===4 && (u*side<0 || v>.8);
          dot(x,y,lit ? dither(x,y,.5,earth[5],p[5]) : earth[band]);
        }
      }
    }
    if(!level) arch(center,36,17+design%3,rise,detail);
    else if(level===1) arch(center,35,27,22,detail);
    else {
      arch(48-side*17,34,14,13,detail+1);
      arch(48+side*16,36,18,rise+3,detail);
    }
    // A comb of roots and a trio of parallel scratches recur at each turn.
    const rootX=center+side*6;
    for(let i=-3;i<=3;i++) {
      const x=rootX+i*4, start=level ? 4 : lip(x)+3;
      const length=5+floor(noise(i+5,detail)*10)+(level?4:0);
      for(let j=0;j<length;j++) {
        const dx=x+round(1.5*sin(j*.46+i)+sin(t*.17+i)*j*.06);
        dot(dx,start+j,earth[1]);
        if(j<length*.65) dot(dx+1,start+j,earth[5]);
        if(j===5) bar(dx-2,start+j,3,earth[3]);
      }
    }
    const mark=level===2 ? 48 : center-side*(level ? 26 : 17);
    for(let i=0;i<3;i++) for(let j=0;j<6;j++) {
      const x=mark+i*3-3-side*floor(j*.55);
      dot(x,26+j,earth[0]); dot(x+1,26+j,earth[5]);
    }
    // A drip hits a shallow pool. Ripples only spread after impact.
    const pool=48+side*10, age=(t+detail)%24;
    for(let j=0;j<5;j++) {
      const w=13-abs(j-2)*4;
      bar(pool-w,37+j,w*2,earth[1]);
      if(j===2) bar(pool-w+1,37+j,6,p[4]);
    }
    if(age<10) dot(pool,19+age*2,p[7]);
    else for(const d of [-1,1]) bar(pool+d*(age-10)-1,39+age%2,3,p[age<17?6:3]);
    for(let i=0;i<14;i++) {
      const x=17+(i*17+detail)%62,y=36+i%8;
      if(abs(x-pool)<14) continue;
      bar(x,y,3,earth[1]); bar(x,y-1,2,earth[4]);
    }
    // A buttonmole keeps its nose buried in the brim of the cap.
    if(['meal','nest','family'].includes(object)) {
      const x=48-side*16,y=37,bob=object==='meal'?round(sin(t*.55)):0;
      if(object==='meal') {
        const m=x+side*12+bob;
        bar(m-2,y-6,5,earth[6]);bar(m-2,y-5,5,earth[6]);bar(m-2,y-4,5,earth[5]);
        for(let j=0;j<=6;j++){
          const w=round(Math.sqrt(49-j*j)*1.3);
          bar(m-w,y-7-j,w*2+1,j===0?earth[6]:j<3?[147,45,31]:ember);
        }
        bar(m-4,y-11,3,white);bar(m+3,y-10,2,white);dot(m,y-13,white);
      }
      disc(x,y-3,6,earth[0]);disc(x,y-4,5,[116,78,80]);
      disc(x+side*3,y-3,4,[162,110,94]);
      dot(x+side*3,y-4,earth[0]);dot(x+side*4,y-5,white);
      bar(x+side*7-1,y-3+bob,3,[245,154,126]);
      for(const dx of [-3,2]) bar(x+dx,y+2,3,earth[6]);
      if(object!=='meal') for(const dx of [-9,-5,0]) {
        disc(x+dx,y+1,3,earth[2]);bar(x+dx,y+1,2,[245,154,126]);
      }
    }
  }

  function camp({level,design,side,detail},region,t,object) {
    const p=region.light.palette, clothColor=cloth[design], wind=t*region.light.flow;
    const fireX=48+side*3, ground=level ? 39 : 34;
    function stake(x,y,h) {
      for(let j=0;j<h;j++) {
        const w=Math.min(2,j);
        bar(x-w,y+j,w*2+1,wood[1]);
        bar(x-w,y+j,w+1,j<4 ? wood[6] : wood[3]);
      }
    }
    for(let x=4;x<94;x+=6) {
      const y=20+(x+detail)%5;
      stake(x,y,32-y);
    }
    function tent(x,y,h,dir,trim) {
      const span=round(h*.84);
      bar(x-span,y,2*span+6,wood[0]);
      for(let i=0;i<h;i++) {
        const w=round(span*i/h), row=y-h+i, ridge=x-dir*round(w*.33);
        for(let j=-w;j<=w;j++) {
          const back=(x+j-ridge)*dir>0;
          let c=back ? dither(j+w,row,.65,wood[3],wood[2]) : trim;
          if(abs(j)===w || x+j===ridge) c=wood[1];
          if(abs(x+j-ridge)<(i-h*.4)*.55) c=wood[0];
          dot(x+j,row,c);
        }
      }
      const patch=x+dir*round(h*.34);
      for(let j=0;j<4;j++) bar(patch-2,y-8+j,4,j===0 ? wood[1] : trim);
      dot(patch,y-6,wood[3]);
      for(let j=0;j<5;j++) dot(x,y-h-j,wood[1]);
    }
    const pole=48-side*(level?22:15), high=level?12:15;
    tent(48+side*(level?24:16),31,14,-side,cloth[(design+2)%6]);
    tent(pole,33,33-high,side,clothColor);
    // Dyed pennant and contrasting repair follow the same tent into camp.
    for(let i=0;i<13;i++) {
      const y=high-5+round(sin(wind*.39-i*.47)*i*.13);
      const x=pole+i*side, height=5-floor(i/3);
      dot(x,y-1,wood[1]); dot(x,y+height,wood[1]);
      for(let j=0;j<height;j++) dot(x,y+j,i===3 ? wood[2] : clothColor);
    }
    if(level) {
      for(const [offset,y] of [[19,38],[29,38],[24,30]]) {
        const x=44+side*offset;
        for(let j=0;j<8;j++) {
          bar(x,y-7+j,10,wood[1]);
          if(j>0 && j<7) bar(x+1,y-7+j,8,wood[3]);
          bar(x+1+j,y-7+j,2,wood[5]);
        }
        bar(x,y-7,10,wood[6]);
      }
    } else {
      for(let i=0;i<4;i++) for(const d of [-1,1]) {
        const x=48+d*(24+i*6),y=17+(i*7+detail)%6;
        stake(x,y,42-y);
        bar(x-3,31,6,wood[5]); bar(x-3,33,6,wood[2]);
      }
    }
    const r=level?9:6;
    for(let i=0;i<14;i++) {
      const x=fireX+round(r*cos(i*.45)), y=ground+round(r*.32*sin(i*.45));
      bar(x-1,y,4,wood[0]); bar(x-1,y-1,3,wood[4]);
    }
    for(let i=0;i<11;i++) {
      const age=(t+i*3)%33, x=fireX+round(sin(age*.31+detail)*2+age*.18*side);
      const y=ground-7-age;
      if(y<5) continue;
      if(i%3===0 && age<13) dot(x,y,gold);
      else if(i%3) {
        bar(x-1,y,2+age%3,p[3]);
        bar(x,y-1,2+age%3,p[5]);
      }
    }
    for(let i=-1;i<=1;i++) {
      const h=(level?9:6)+round(2*sin(t*.83+i*2))-abs(i)*2;
      for(let j=0;j<h;j++) {
        const x=fireX+i*3+round(sin(j*.7+t*.61+i)*j*.25);
        disc(x,ground-1-j,j<h*.6?2:1,j>h*.6 ? ember : gold);
      }
    }
    disc(fireX,ground-2,2,white);
    if(object==='kettle'||object==='cup'||object==='tracks') {
      const x=fireX+(object==='kettle'?0:14),y=object==='kettle'?ground-12:ground-4;
      const copper=[205,105,52];
      for(let i=-4;i<=4;i++) dot(x+i,y-9+round(i*i/4),wood[0]);
      for(let j=0;j<6;j++) bar(x-6-j,y-j,4,j===5?gold:copper);
      disc(x,y,6,wood[0]);disc(x,y,5,copper);
      bar(x-3,y-2,2,white);bar(x-3,y-1,1,gold);
      const lid=y-5-(object==='kettle'&&t%4===0?1:0);
      bar(x-4,lid,9,gold);bar(x-1,lid-1,3,wood[0]);
      if(object==='kettle') for(let j=0;j<10;j++) {
        dot(x-10+round(sin((j+t)*.7)),y-6-j,j<5?white:p[6]);
      }
      if(object==='tracks') for(const dx of [-4,2]) bar(x+dx,y+6,4,gold);
    }
  }
  return {warrens,wild_camp:camp};
}

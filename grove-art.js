import { copseLights, shelfCount } from './portrait-details.js';
import { candleStyle } from './shelves.js';
// The same tree lean, bark markings and arrangement of lights follow a site.
const {sin,cos,abs,round,floor,hypot,PI}=Math;
const ink=[8,12,21], shade=[22,25,32], bark=[53,35,32], ridge=[94,58,38];
const silver=[[23,24,51],[52,53,86],[97,105,139],[163,184,196],[220,239,228]];
const frost=[249,255,246], dew=[173,247,234];
const glows=[[94,217,192],[119,188,255],[199,152,255],[255,197,131],[174,238,149],[255,167,213]];

export function createGroveArt({dot,bar,disc,dither,noise,fungus,candles}) {
  function clearing({level,side,detail},region,t,magic) {
    const p=region.light.palette;
    for(let x=0;x<96;x++) {
      const ground=31+round(1.5*sin(x*.26+detail));
      for(let y=0;y<48;y++) {
        const dx=abs(x-48+side*(y-25)*.56);
        const beam=dx<7-level+sin(t*.09)*1.4;
        const light=magic ? y/120+(beam ? .09 : 0) : (y+4)/41-level*.14+(beam ? .27 : 0);
        let c=dither(x,y,light,magic?silver[0]:p[1],p[magic?4:6]);
        if(y>=ground) {
          c=dither(x,y,(y-ground)/12,p[2],ink);
          if(noise(x,y)>.82) c=p[3];
          if(dx<4+(y-ground)*.6 && noise(x,y)>.48) c=magic?silver[3]:p[4];
        }
        dot(x,y,c);
      }
    }
    // Distant columns fade into the light shaft.
    for(let i=0;i<12;i++) {
      const x=i*8+floor(noise(detail,i)*6);
      if(abs(x-48)<7) continue;
      for(let y=0;y<32;y++) {
        const dx=x+round(sin(i+detail)*(y-30)*.14);
        bar(dx,y,2+i%3,p[2]);
        dot(dx+(x<48 ? 2+i%3 : -1),y,p[magic?3:4]);
      }
    }
  }

  function fern(x,y,dir,h,t,c,tip) {
    for(let i=0;i<h;i++) {
      const dx=x+dir*round(i*i/h*.72+sin(t*.23+x)*i*.16);
      dot(dx,y-i,c);
      if(i%2) {
        const w=i<h-2?2:1;
        bar(dx-w,y-i-1,w,tip); bar(dx+1,y-i-1,w,c);
      }
    }
  }

  const amber=[255,185,67],iris=[206,137,255],sky=[92,206,255],silk=[255,238,183];
  function spark(x,y,color) {
    bar(x-1,y,3,color);dot(x,y-1,color);dot(x,y+1,color);dot(x,y,frost);
  }
  function lanterns(t,story,level) {
    // A repaired string crosses the hollow. A communal lighting adds two swags.
    if(story.lit) for(let row=0;row<(level===2&&story.chorus?3:1);row++) {
      for(let i=0;i<=36;i++) {
        const x=30+i,y=5+row*6+round((6+row*2)*sin(i*PI/36));
        dot(x,y,silver[3]);
        if((i+row*2)%6===0) {
          const glow=sin(t*.3+i*.22+row)>.3;
          disc(x,y+2,2,glow?ridge:shade);
          if(glow) spark(x,y+2,amber);
          else {dot(x,y+1,amber);dot(x,y+2,silk);}
        }
      }
    }
    if(story.id!=='moth'&&story.id!=='resin') return;
    const y=24+round(sin(t*.27)),fold=round(sin(t*.4)*2);
    for(const d of [-1,1]) {
      // Speckled forewings and a luminous club on each antenna.
      for(let i=3;i<=14+fold;i++) {
        const h=round(5*sin((i-3)*PI/(12+fold)));
        for(let j=-h;j<=h;j++) {
          const c=abs(j)===h?ink:j===-h+1?silk:noise(i,j+6)>.68?ridge:bark;
          dot(48+d*i,y+4-floor(i/3)+j,c);
        }
      }
      disc(48+d*10,y,2,amber);disc(48+d*10,y,1,ink);
      for(let i=0;i<6;i++) dot(48+d*(2+floor(i*.8)),y-5-i,silk);
      spark(48+d*7,y-11,amber);
      for(let i=0;i<3;i++) bar(47+d*(5+i),y+5+2*i,3,silk);
    }
    disc(48,y+5,6,ink);disc(48,y+5,5,ridge);
    for(let i=-4;i<=4;i++) bar(46-abs(i%2),y+5+i,5+abs(i%2)*2,i%3?amber:ridge);
    for(let i=-5;i<=5;i++) disc(48+i,y+1+abs(i)%2,2,i%2?silk:frost);
    disc(48,y-3,5,ink);disc(48,y-3,4,ridge);
    for(const d of [-1,1]) {
      disc(48+3*d,y-3,2,ink);dot(48+3*d,y-4,frost);
    }
    dot(48,y-1,amber);
  }
  function blossom(voice,lit,t) {
    const color={low:amber,middle:sky,high:iris}[voice];
    const x=48+round(sin(t*.2)),y=23;
    for(let i=0;i<19;i++) {
      bar(x-1,y+i,3,ink);dot(x,y+i,dew);
      if(i>6&&i<14) for(const d of [-1,1]) bar(x+d*(15-i),y+i,2,[68,160,122]);
    }
    if(voice==='low') {
      // A bowed amber cup with a free clapper.
      for(let i=0;i<10;i++){
        const w=3+floor(i*i/13);
        bar(x-w-1,y+i-6,w*2+3,ink);bar(x-w,y+i-6,w*2+1,i===9?silk:color);
        bar(x-w+1,y+i-6,2,silk);bar(x+w-2,y+i-6,2,[203,93,43]);
      }
      disc(x,y+5,2,amber);
    } else if(voice==='middle') {
      for(const d of [-1,0,1]){
        const a=x+6*d,b=y-10+abs(d)*4;
        for(let i=b;i<=y+5;i++){bar(a-2,i,5,ink);bar(a-1,i,3,color);dot(a-1,i,dew);}
        bar(a-3,b,7,frost);bar(a-2,b+1,5,silver[1]);
      }
    } else {
      for(let i=0;i<5;i++){
        const a=i*PI*2/5-PI/2;
        for(let j=10;j>1;j--) {
          const px=x+round(cos(a)*j),py=y+round(sin(a)*j),r=round(3*sin(PI*j/11));
          disc(px,py,r+1,ink);disc(px,py,r,color);dot(px,py,frost);
        }
      }
      disc(x,y,3,amber);dot(x,y,frost);
    }
    if(lit) for(let i=0;i<7;i++){
      const a=i*PI*2/7+t*.08;
      spark(x+round(14*cos(a)),y+round(13*sin(a)),color);
    }
  }
  function glasswing(t,duet) {
    // Let the clearing show through the panes between the veins.
    const y=22+round(2*sin(t*.19)),span=13+round(4*sin(t*.43));
    for(const d of [-1,1]) {
      for(let i=1;i<=span;i++) {
        const x=48+d*i,u=i/span;
        const top=-round(14*Math.sqrt(u)-12*u**9);
        const tail=round(10*sin(PI*u));
        for(let j=top;j<=tail;j++){
          if(j===top||j===tail||j===0||j===round(top*.55)||j===round(tail*.6))
            dot(x,y+j,j===top?frost:j>0?iris:dew);
          else if((x+j)%4===0) dot(x,y+j,silver[2]);
        }
      }
      for(let j=0;j<=5;j++) dot(48+d*j,y-5-j,amber);
      if(duet) spark(48+d*(span+3),y-2,{low:amber,middle:sky,high:iris}[duet]);
    }
    bar(47,y-5,3,ink);for(let i=-4;i<=6;i++) bar(47,y+i,3,ink);
    for(let i=-4;i<=5;i++) dot(48,y+i,silk);
  }

  function growth(site,region,t,story) {
    const {design,level,detail,side}=site, p=region.light.palette;
    clearing(site,region,t,false);
    for(const d of [-1,1]) {
      const base=48+d*(26-level*2+(d===side?design%3:0));
      const width=8+level+(d===side?3:0);
      for(let y=0;y<39;y++) {
        const x=base+round(sin(y*.16+detail)*1.3+d*(y-30)*.1);
        const w=width+round(Math.max(0,y-28)*.7+Math.max(0,13-y)*.83);
        for(let i=-w;i<=w;i++) {
          const k=i+round(1.6*sin(y*.18+i*.34+detail));
          const groove=noise(k+45,design);
          let c=groove<.27 ? shade : groove<.71 ? bark : ridge;
          const edge=w+i*d;
          if(edge<2) c=p[4];
          if(edge<4+3*sin(y*.35+design) && noise(x+i,y)>.35) c=p[3];
          if((y+floor(groove*17)+detail)%19<2 && edge>3) c=shade;
          dot(x+i,y,c);
        }
      }
      for(let root=0;root<3;root++) {
        const length=15+root*5;
        for(let i=0;i<length;i++) {
          const x=base-d*i,y=32+root*4+round(i*.23-(3+level)*sin(i*PI/length));
          bar(x-1,y+1,3,ink); dot(x,y,bark); dot(x,y-1,i%5?p[3]:ridge);
        }
      }
    }
    if(level===1) {
      // A slack web glints in sequence as the opening above shifts.
      for(let i=0;i<=26;i++) {
        const x=48+side*(i-13), y=9+round(6*sin(i*PI/26));
        dot(x,y+1,shade);
        dot(x,y,sin(i*.36-t*.31)>.3?frost: silver[3]);
        if(i<16) dot(x,y+round(5*sin(i*PI/16)),dew);
      }
    }
    if(level===2) {
      // A broken mossy bole lies across the foot of the columns.
      const end=48+side*6;
      for(let i=0;i<32;i++) {
        const x=end-side*i,y=36-floor(i*.13);
        for(let j=-5;j<=5;j++) dot(x,y+j,j< -2 ? p[noise(i,j+6)>.5?4:3] : j%3 ? bark : ridge);
      }
      disc(end,36,6,shade); disc(end,36,5,ridge); disc(end,36,4,ink);
      for(let i=0;i<5;i++) fern(end-side*(8+i*4),31-i,side,5+i%3,t,p[4],p[5]);
    }
    // The brackets face the clearing. Leave the opposite pillar wild.
    const style=candleStyle(detail);
    const mount=d=>48+d*(26-level*2+(d===side ? design%3 : 0)-6);
    const tree=style==='wild' ? side : -side;
    for(let i=0;i<shelfCount(site);i++) {
      const y=13+detail%3+i*7;
      fungus(mount(tree)+tree*(i%2)*3,y,-tree,7+(detail+i*3)%5);
    }
    if(style!=='wild') candles(mount(side)+side*5,22+design%4,-side,style,design,t);
    for(let i=0;i<7;i++) {
      const age=(i*13+floor(t*.55))%26;
      if(sin(t*.35+i)>0) dot(48+round(9*sin(i*5+t*.12)),6+age,p[7]);
    }
    if(story) lanterns(t,story,level);
  }

  function copse(site,region,t,story) {
    const {level,design,side,detail}=site, glow=glows[design];
    clearing(site,region,t,true);
    for(const d of [-1,1]) for(let n=0;n<3;n++) {
      const base=48+d*(19+10*n+design%3), height=34+n*3;
      for(let y=height;y>=0;y--) {
        const bend=(height-y)/height;
        const x=base-d*round((4+level*6)*bend**3+sin(y*.16+detail+n)*2);
        const w=2+(n===2?1:0)+(y>height-4?1:0);
        bar(x-w,y,2*w+1,silver[2]);
        bar(x-w+1,y,2*w-1,silver[3]); dot(x-d*w,y,silver[4]);
        const notch=noise(y+detail,n+design);
        if(notch>.78) bar(x+(notch>.91?-w:0),y,w+1,silver[0]);
        if(y<18 && y>7 && n<2) {
          const length=18-y;
          bar(x-d*length,y,2,silver[3]);
        }
      }
    }
    // A pair of silver boughs meet overhead as the canopy closes.
    if(level) for(let i=-21;i<=21;i++) {
      const x=48+i,y=6+round(i*i*.026);
      dot(x,y,silver[4]); dot(x,y+1,silver[2]);
      if(i%4===0) bar(x-1,y-1,3,glow);
    }
    for(const d of [-1,1]) for(let i=0;i<6;i++)
      fern(48+d*(12+i*4),41-i%3,-d,6+(i+detail)%6,t,silver[2],dew);
    // Wandering lights settle into a site-specific constellation.
    const count=copseLights(site);
    for(let i=0;i<count;i++) {
      const angle=i*PI*2/count+side*.4;
      const x=48+round(cos(angle)*(14-level*2)+(2-level)*sin(t*.17+i));
      const y=22+round(sin(angle)*7+(2-level)*cos(t*.21+i*3));
      const bright=sin(t*.34+i*1.7)>.25;
      disc(x,y,bright?2:1,silver[1]);
      if(bright) { bar(x-1,y,3,glow); dot(x,y-1,glow); dot(x,y+1,glow); }
      dot(x,y,frost);
    }
    if(story?.id==='flower') return blossom(story.voice,story.active,t);
    if(story?.id==='wing') return glasswing(t,story.duet);
    if(story?.id==='stone') {
      for(let i=-7;i<=7;i++) {
        const w=round(14*Math.sqrt(1-(i/8)**2));
        bar(48-w,30+i,w*2+1,i<-4?silver[3]:i>4?silver[0]:silver[1]);
      }
      for(let i=0;i<3;i++) {
        const x=40+i*8;
        disc(x,30,3,ink);
        if(i<story.song) spark(x,30,amber);
      }
    }
    if(level===2) {
      const r=4+round(sin(t*.32));
      for(let j=-r;j<=r;j++) {
        const w=abs(j)<=1 ? 2-abs(j) : 0;
        bar(48-w,22+j,2*w+1,glow);
      }
      bar(45,22,7,glow); disc(48,22,1,frost);
    }
  }
  return {old_growth:growth,enchanted_copse:copse};
}

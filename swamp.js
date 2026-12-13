// A continuous 144-pixel panorama. Draw on the cylinder before cropping the
// player's 96-pixel window so that a turn carries trees, reflections and lights together.
const W = 144, H = 48, shore = 27;
const wrap = x => ((x % W) + W) % W;
const sin = Math.sin;
const round = Math.round;

export function createSwamp(setPx,hash) {
  const ink = new Uint8Array(W*H);
  function dot(x,y,c) {
    if (y >= 0 && y < H) ink[y*W+wrap(x)] = c;
  }
  function line(x,y,length,c) {
    for (let i=0; i<length; i++) dot(x+i,y,c);
  }
  function crown(x,y,w,h,c) {
    for (let i=-w; i<=w; i++) {
      const rise = round(h*Math.sqrt(1-(i/w)**2)+hash(i,x)*1.5);
      for (let j=-rise; j<=rise/2; j++) dot(x+i,y+j,c);
    }
  }
  function cypress(x,base,height,size,c,t) {
    const top = base-height;
    const lean = x%2 ? 1 : -1;
    for (let i=0;i<height;i++) {
      const mid = x + lean*round(i/height*size*1.6+sin(i*.26)*.45);
      const width = Math.floor(size*(.78-i/height*.45+1.3*Math.max(0,1-i/6)));
      line(mid-width,base-i,2*width+1,c);
      if (width && i%8!==0) dot(mid+width,base-i,c+1);
      if (i<5) {
        dot(x+size*2-i,base-i,c);
        dot(x-size*2+i,base-i,c);
      }
    }
    for (const dir of [-1,1]) {
      for (let i=0;i<=size*5;i++) {
        const y = top+size*4-round(i*.62+sin(i*.48));
        line(x+dir*i,y,2,c);
        if (i>2 && hash(i,x)>.72) {
          const length = 3+round(hash(x,i)*size*3);
          for (let j=0;j<length;j++) dot(x+dir*i+round(sin(t*.18+x+i)*j*.08),y+j,c+1);
        }
      }
      crown(x+dir*size*4,top+size,size*4,size*2,c);
    }
    crown(x+lean*size,top,size*5,size*2,c);
  }
  function ring(x,y,age,c) {
    if (age<0 || age>8) return;
    const r = 1+age;
    const d = age<3 ? 0 : 1;
    line(x-r,y,2,c);
    line(x+r-1,y,2,c);
    if (age<7) {
      line(x-age+1,y-d,age*2,c);
      line(x-age+1,y+d,age*2,c);
    }
  }
  function life(effect,t) {
    if (effect==='echo') {
      for (const [x,y,phase] of [[48,37,0],[112,33,12],[8,41,20]]) {
        const age = (t+phase+5)%29;
        ring(x,y,age,7);
        ring(x,y,age-4,6);
      }
    }
    if (effect==='rain') {
      for (let i=0;i<34;i++) {
        const age = (t+i*7)%15;
        const x = wrap(i*31+Math.floor((t+i*7)/15)*17);
        const y = 28+i%17;
        if (age<9) {
          const row = y-5*(9-age);
          dot(x,row,6);
          dot(x,row+1,5);
          dot(x+1,row-1,5);
        } else ring(x,y,age-9,5);
      }
    }
    const count = {lanterns:13,gnats:25,bubbles:9,leaves:12,flies:32,spores:24,echo:6}[effect] ?? 0;
    for (let i=0;i<count;i++) {
      const phase = t+i*23;
      let x = i*37+22, y = 14+i*7%16;
      if (effect==='bubbles') {
        const age = phase%25;
        y = 31+i*7%13;
        if (age<4) {
          line(x-1,y,3,2);
          dot(x,y-1,7);
          dot(x+1,y,5);
        } else ring(x,y,age-4,5);
      } else if (effect==='leaves') {
        y = phase%46;
        x += round(phase*.65+sin(phase*.44)*3);
        const row = Math.min(y,30+i%11);
        dot(x,row,7);
        dot(x+1,row+(y<30 ? i%2 : 0),6);
      } else if (effect==='spores') {
        y = 34-phase%32;
        x += round(sin(phase*.32)*4);
        dot(x,y,y<9 ? 5 : 8);
        dot(x,y+1,6);
      } else if (effect==='flies' || effect==='gnats') {
        const dark = effect==='flies';
        x = i%4*36+12+round(sin(phase*.63)*6+sin(t*.12)*4);
        y = 21+i%5+round(sin(phase*.84)*3);
        dot(x,y,dark ? 0 : 8);
      } else {
        x += round(sin(phase*.22)*4);
        y += round(sin(phase*.36)*2);
        const pulse = sin(phase*.35);
        if (pulse<-.3) continue;
        if (pulse>.48) {
          for (const d of [-1,1]) { dot(x+d,y,5); dot(x,y+d,5); }
        }
        dot(x,y,pulse>.2 ? 8 : 6);
        if (y>17) line(x-1,shore*2-y+1,3,5);
      }
    }
  }

  return function drawSwamp(pan,step,t,scene) {
    const {palette,flow,mist,effect} = scene.atmosphere.light;
    const wind = flow ? t : 0;
    const echo = effect==='echo';
    for (let x=0;x<W;x++) {
      const dx = x-56;
      const distant = 16+round(2*sin(x*.25)+hash(x,1)*4);
      for (let y=0;y<shore;y++) {
        const dy = y-11;
        const r = dx*dx+dy*dy;
        const sky = 3+Math.min(4,Math.floor((y+((x+y)%2)*2)/5));
        let c = sky;
        if (r<=(echo ? 36 : 17)) c=8;
        else if (r<110 && (x+y)%2===0) c=Math.min(7,sky+1);
        if (y>=distant) c = 4;
        if (y>=distant+4) c = 3;
        dot(x,y,c);
      }
    }
    for (const x of [3,23,38,70,84,101,127,139]) cypress(x,26,10+x%7,1,3,wind);
    for (const x of [11,31,77,115]) cypress(x,26,15+x%9,1,2,wind);
    // Low banks of moving vapor, with gaps between them.
    for (let x=0;x<W;x++) {
      const a = (x+wind*.8)*Math.PI/72;
      const h = 21+round(2*sin(a*3)+sin(a*5));
      for (let j=-mist;j<=mist;j++) {
        const y=h+j;
        if (y>=shore) continue;
        const v=(1-Math.abs(j)/mist)*(.65+.35*sin(a*4+j*.3));
        if (v>.24+((x+y)%2)*.35) dot(x,y, v>.72 ? 7 : 5);
      }
    }
    cypress(15,26,21,2,1,wind);
    cypress(88,26,24,2,1,wind);
    cypress(123,26,19,2,1,wind);
    // Reflect the actual skyline. Stagnant water keeps a still mirror.
    for (let y=shore;y<H;y++) {
      const d=y-shore;
      for (let x=0;x<W;x++) {
        const wave = sin(x*Math.PI/18+d*1.37+t*.49*flow);
        const shift = round(wave*(1+d*.13)*flow);
        const mx = wrap(x+shift);
        const src = ink[(shore-1-d)*W+mx];
        let c = Math.max(1,src-2);
        if (wave>.72 && flow) c = Math.min(5,c+1);
        if (effect==='lanterns') {
          c = d<4 || (wave>.55 && d<12) ? 2 : 1;
          if (wave>.86 && d%3===0) c=3;
        }
        if (effect!=='lanterns' && Math.abs(mx-56)<2+d*.26 && (wave>.2 || !flow)) c = echo ? 7 : 5;
        if (d>11 && hash(x,y)>.78) c=1;
        dot(x,y,c);
      }
    }
    life(effect,t);
    // A near bank of sedges frames the open channel.
    for (let x=0;x<W;x++) {
      const wx = wrap(x+step*5);
      const bank = sin(wx*Math.PI/36+1.1)+sin(wx*Math.PI/12)*.23;
      if (bank<.1) continue;
      const h = round(bank*(2+hash(wx,5)*10));
      const sway = round(sin(wind*.26+x*.06)*1.4);
      for (let j=0;j<h;j++) dot(x+round(j*sway/10),47-j,j>h-3 && x%3===1 ? 2 : 0);
      if (h>10) line(x+sway,47-h,1,5);
    }
    const offset = round(pan);
    for (let y=0;y<H;y++) for (let x=0;x<96;x++) setPx(x,y,palette[ink[y*W+wrap(x+offset)]]);
  };
}

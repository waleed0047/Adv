// Still wet pavement photo plus fine rain and small impact details.
export function createWetGround(source) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 155; // source rows 745-900
  const pavement = canvas.getContext('2d');

  const rainDrops=Array.from({length:320},()=>({x:Math.random()*1800,y:Math.random()*900,z:.4+Math.random()*.6,g:770+Math.random()*125}));
  const splashes=[];
  let lastRain=0;

  function update(_time, src = source) {
    if (!pavement || !src) return false;
    try {
      pavement.clearRect(0, 0, canvas.width, canvas.height);
      pavement.drawImage(src, 0, 745, 1600, 155, 0, 0, 1600, 155);
      return true;
    } catch {
      return false;
    }
  }

  function rain(ctx){
    const now=performance.now(), dt=Math.min((now-lastRain)/1000,.05); lastRain=now;
    for(const d of rainDrops){
      const len=18+30*d.z, speed=900+900*d.z;
      d.y+=speed*dt; d.x-=speed*dt*.15;
      if(d.y>=d.g){
        const edge=Math.abs(d.x-800);
        if(d.g<840 && Math.random()<(520-edge)/200) splashes.push({x:d.x,y:d.g,t:0});
        d.y=-Math.random()*200; d.x=Math.random()*1800; d.g=770+Math.random()*125;
      }
      ctx.strokeStyle=`rgba(200,215,232,${.12+.25*d.z})`; ctx.lineWidth=.8+1.2*d.z;
      ctx.beginPath(); ctx.moveTo(d.x,d.y); ctx.lineTo(d.x+len*.15,d.y-len); ctx.stroke();
    }
    for(let i=splashes.length-1;i>=0;i--){
      const s=splashes[i]; s.t+=dt*6;
      if(s.t>=1){splashes.splice(i,1); continue;}
      const up=Math.sin(s.t*Math.PI)*8;
      ctx.fillStyle=`rgba(235,244,255,${(1-s.t)*.85})`;
      ctx.fillRect(s.x-s.t*7,s.y-up,2.2,2.2);
      ctx.fillRect(s.x+s.t*8,s.y-up*.7,2.2,2.2);
      ctx.fillRect(s.x+s.t*2,s.y-up*1.3,2,2);
    }
  }

  update(0, source);
  return { canvas, update, rain };
}

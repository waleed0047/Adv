// Wet pavement (WebGL) + rain for a 1600x900 storefront. Stone stays still; only water and reflections move.
export function createWetGround(source) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600; canvas.height = 155;            // covers rows 745-900
  const gl = canvas.getContext('webgl');
  const R = Math.random, ground = () => 765 + R() * 130;
  const drops = Array.from({ length: 260 }, () => ({ x: R() * 1750, y: R() * 900 - 100, l: 14 + R() * 30, v: 16 + R() * 12, g: ground() }));
  const hits = [];
  let uTime, uploaded = false;

  if (gl) {
    const vs = 'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
    const fs = `precision highp float;
uniform sampler2D img; uniform float t;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 tex(vec2 p){return texture2D(img,clamp(p/vec2(1600.,900.),0.,1.)).rgb;}
vec2 rings(vec2 q){ vec2 n=vec2(0.), c=floor(q);
  for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
    vec2 id=c+vec2(i,j); float h=hash(id), age=fract(t*(.8+h*.5)+h*7.);
    vec2 d=q-id-.2-.6*vec2(hash(id+3.1),hash(id+9.7));
    float r=length(d), e=r-age*.8;
    n+=step(hash(id+5.),.55)*d/(r+.001)*sin(e*32.)*smoothstep(.16,0.,abs(e))*(1.-age)*(1.-age);
  }
  return n;}
void main(){
  vec2 p=vec2(gl_FragCoord.x, 900.-gl_FragCoord.y);
  vec3 base=tex(p);                       // photo is never bent or shifted
  // flat top of the footpath only: fades out before the edge (y 828) and the side corners
  float sides=smoothstep(80.,380.,p.x)*(1.-smoothstep(1220.,1520.,p.x));
  float top=smoothstep(758.,770.,p.y)*(1.-smoothstep(808.,825.,p.y))*sides;
  float puddle=smoothstep(.4,.7,noise(p/vec2(150.,22.))*.7+noise(p/vec2(48.,10.))*.3);
  vec2 rip=rings(p/vec2(36.,13.));
  float shimmer=(noise(vec2(p.x/11.,p.y/2.5-t*2.4))-.5)*7.+rip.x*4.;
  vec2 m=vec2(p.x+shimmer, 745.-(p.y-745.)*3.4+rip.y*6.);
  vec3 refl=vec3(0.);
  for(int k=0;k<6;k++) refl+=tex(m+vec2(0.,float(k)*11.-27.));
  refl/=6.;
  vec3 col=base+max(refl-.16,0.)*top*(.05+.3*puddle);
  col+=max(0.,rip.x*.3-rip.y)*.2*top*puddle;
  // water in the road: small moving glints, brighter where the photo is already bright
  float road=smoothstep(860.,872.,p.y)*sides;
  float glint=smoothstep(.68,.92,noise(vec2(p.x/24.-t*1.8,p.y/2.6)));
  col+=glint*road*dot(base,vec3(.3,.6,.1))*.45;
  gl_FragColor=vec4(col,1.);
}`;
    const prog = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    uTime = gl.getUniformLocation(prog, 't');
  }

  // t = seconds. src = 1600x900 image or canvas to reflect; pass null to keep the last one.
  function update(t, src = uploaded ? null : source) {
    if (!gl) return false;
    if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); uploaded = true; }
    if (!uploaded) return false;
    gl.uniform1f(uTime, t % 600); gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  // ctx uses 1600x900 coordinates; clear it first if it is a separate overlay
  function rain(ctx) {
    ctx.strokeStyle = 'rgba(190,210,230,.2)'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const d of drops) {
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * .15, d.y + d.l);
      d.y += d.v; d.x -= d.v * .15;
      if (d.y + d.l >= d.g) {
        if (R() < .5) hits.push({ x: d.x - d.l * .15, y: d.g, a: 0 });
        d.y = -50 - R() * 100; d.x = R() * 1750; d.g = ground();
      }
    }
    ctx.stroke();
    for (let i = hits.length - 1; i >= 0; i--) {
      const s = hits[i]; s.a += .16;
      if (s.a >= 1) { hits.splice(i, 1); continue; }
      const up = Math.sin(s.a * 3.14) * 5;
      ctx.fillStyle = `rgba(215,228,240,${(1 - s.a) * .45})`;
      ctx.fillRect(s.x - s.a * 5, s.y - up, 1.4, 1.4); ctx.fillRect(s.x + s.a * 6, s.y - up * .7, 1.4, 1.4);
    }
  }

  return { canvas, update, rain };
}

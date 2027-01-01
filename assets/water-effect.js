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
    n+=d/(r+.001)*sin(e*32.)*smoothstep(.16,0.,abs(e))*(1.-age)*(1.-age);
  }
  return n;}
void main(){
  vec2 p=vec2(gl_FragCoord.x, 900.-gl_FragCoord.y);
  vec3 base=tex(p), col=base;
  // footpath top: edge (y 826-857) and the far corners stay untouched
  float sides=smoothstep(60.,240.,p.x)*(1.-smoothstep(1360.,1540.,p.x));
  float top=smoothstep(755.,767.,p.y)*(1.-smoothstep(812.,827.,p.y))*sides;
  float puddle=smoothstep(.42,.62,noise(p/vec2(170.,26.))*.75+noise(p/vec2(55.,11.))*.25);
  float wet=top*(.35+.65*puddle);
  vec2 rip=rings(p/vec2(34.,13.))+rings(p/vec2(47.,19.)+17.3);
  vec2 flow=vec2(noise(vec2(p.x/40.-t*1.7,p.y/7.))-.5, noise(vec2(p.x/19.-t*2.8,p.y/4.+5.))-.5);
  vec2 off=rip*vec2(5.,7.)+flow*vec2(5.,4.);
  vec2 m=vec2(p.x+off.x, 750.-(p.y-750.)*2.6+off.y*2.)+(vec2(noise(p/vec2(5.,2.)),noise(p/vec2(9.,3.)+4.))-.5)*vec2(9.,14.);
  vec3 refl=(tex(m)+tex(m+vec2(2.,13.))+tex(m-vec2(2.,13.))+tex(m+vec2(-1.,27.)))/4.;
  col=mix(base, base*.55+refl*.72, wet*.72);
  float lum=dot(refl,vec3(.3,.6,.1));
  col+=max(0.,rip.x*.35-rip.y)*(.07+lum*.3)*(.35+.65*puddle)*top;
  // road below the edge: flowing water
  float road=smoothstep(858.,868.,p.y)*sides;
  vec3 water=tex(vec2(p.x+flow.x*14.+rip.x*4., max(857.,p.y+flow.y*9.+rip.y*4.)));
  col=mix(col, water+max(0.,flow.y)*dot(water,vec3(.3,.6,.1))*.7, road);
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

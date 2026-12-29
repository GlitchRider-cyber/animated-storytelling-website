{
const $ = s => document.querySelector(s), cv = $('#film'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const phone = Math.min(innerWidth, innerHeight) < 600 || /Mobi|Android/i.test(navigator.userAgent);

/* ---------- words ---------- */
const box = $('#cues');
const cues = CUES.map(([a, b, cls, html, sub]) => {
  const el = document.createElement('div'); el.className = 'cue ' + cls; const place = cls === 'place';
  el.innerHTML = place ? `${sub}<b>${html}</b>` : html.replace(/\n/g, '<br>');
  const words = [];
  (function split(n) { for (const c of [...n.childNodes]) if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return f.append(' '); const s = document.createElement('span'); s.textContent = w; words.push(s); f.append(s); }); c.replaceWith(f); } else split(c); })(el);
  box.append(el); return { el, a, b, words, place, y: /place/.test(cls) ? 0 : -50, x: /(^| )c( |$)/.test(cls) ? -50 : 0, on: false };
});
function words(T) {
  const tall = innerWidth <= innerHeight;
  for (const c of cues) {
    const on = T > c.a && T < c.b; if (on !== c.on) { c.on = on; c.el.style.visibility = on ? 'visible' : 'hidden'; } if (!on) continue;
    const L = c.b - c.a, k = (T - c.a) / L, n = c.words.length, inn = c.a < 0 ? 1 : clamp((T - c.a) / Math.min(2.6, L * .42)), out = c.b > 900 ? 0 : clamp((T - (c.b - 1.5)) / 1.5);
    const s = c.b > 900 ? 1 : mix(.94, 1.05, k) + out * out * .22; // the line drifts towards the reader, then passes
    const flat = tall && !c.place && !c.el.classList.contains('mid'); c.el.style.transform = `translate(${tall ? 0 : c.x}%,${flat ? 0 : c.y}%) scale(${s.toFixed(4)})`; c.el.style.opacity = (1 - out).toFixed(3);
    c.words.forEach((w, i) => { const t = clamp(inn * (1 + n * .16) - i * .16), e = 1 - (1 - t) ** 3; w.style.opacity = e.toFixed(3); w.style.transform = `perspective(600px) translateZ(${((1 - e) * -160).toFixed(1)}px)`; w.style.color = t < 1 ? `rgb(${246 - 13 * (1 - t)},${mix(150, 234, t) | 0},${mix(60, 210, t) | 0})` : ''; });
  }
}

/* ---------- map ---------- */
const svg = $('#mapsvg'), Y = l => 60 - l * 1.22, pt = s => s.split(' ').map(p => { const [x, y] = p.split(','); return x + ',' + Y(+y).toFixed(2); }).join(' ');
const soft = s => { const p = pt(s).split(' ').map(v => v.split(',').map(Number)), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = 'M' + m(p[p.length - 1], p[0]); p.forEach((a, i) => d += 'Q' + a + ' ' + m(a, p[(i + 1) % p.length])); return d + 'Z'; };
const path = 'M' + ROUTE.map(p => p[0] + ' ' + Y(p[1]).toFixed(2)).join('L');
svg.innerHTML = SEAS.map((s, i) => `<path class="sea" d="${soft(s)}"/>` + (i ? '' : `<polygon points="${pt(ITALY)}" fill="#0b0706" stroke="#6f8587" stroke-width=".1"/>`)).join('') + `<path class="gh" d="${path}"/><path class="rt" id="rt" d="${path}" pathLength="1" stroke-dasharray="1 1"/><circle id="me" r=".55" fill="#fff3d6" stroke="#b3301f" stroke-width=".28"/><g id="names"></g>`;
const rt = $('#rt'), me = $('#me'), rl = rt.getTotalLength(), names = []; let acc = 0;
ROUTE.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - ROUTE[i - 1][0], (p[1] - ROUTE[i - 1][1]) * 1.22); if (p[2]) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); const up = /Opis|Issus|Samark|Gauga/.test(p[2]); g.innerHTML = `<circle r=".22" fill="#f6ead2"/><text dy="${up ? '-.62em' : '1.35em'}" text-anchor="middle">${p[2]}</text>`; g.setAttribute('transform', `translate(${p[0]} ${Y(p[1])})`); $('#names').append(g); names.push([g, acc / rl]); } });
const map = $('#map'); let open = false;
const legs = [[0, 1], [18, 1], [19, 0], [33, 0], [45, .045], [54, .155], [63, .16], [70, .50], [72, .22], [80, .285], [82, .5], [90, .72], [94, .82], [101, .845], [128, .85], [148, 1], [999, 1]]; // where the army is, by beat
const at = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; return mix(K[i][1], K[i + 1][1], clamp((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); };
function drawMap(T) {
  const v = ss(63, 64.6, T) * (1 - ss(68.6, 69.8, T)); map.style.opacity = v; map.style.visibility = v > .001 ? 'visible' : 'hidden'; if (v < .001 && !open) return;
  const w = open ? 1 : ss(63.4, 68.2, T), q = open ? at(legs, T) : mix(.0, .50, ss(63.8, 68, T)), wide = innerWidth / innerHeight > 1.1;
  const p = rt.getPointAtLength(q * rl); rt.setAttribute('stroke-dashoffset', 1 - q); me.setAttribute('cx', p.x); me.setAttribute('cy', p.y);
  const W = open ? 64 : mix(15, wide ? 50 : 40, w), H = W * (wide ? .56 : 1), cx = open ? 48 : mix(24, 40, w), cy = open ? (wide ? 24 : 20) : mix(13, 20, w); svg.setAttribute('viewBox', `${cx - W / 2} ${cy - H / 2} ${W} ${H}`); const u = W / (wide ? Math.max(innerWidth, open ? 700 : innerHeight * W / H) : innerWidth), Z = clamp(innerWidth / 1280, .8, 1.3); svg.style.setProperty('--u', u * Z); me.setAttribute('r', 7 * u * Z); svg.setAttribute('preserveAspectRatio', open || !wide ? 'xMidYMid meet' : 'xMidYMid slice');
  for (const [g, k] of names) g.style.opacity = open ? (k <= q + .001 ? 1 : .45) : ss(k - .015, k + .01, q);
}

/* ---------- renderer ---------- */
const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
const HEAD = `#version 300 es\nprecision highp float;\n`;
const SRC = {
  layer: [HEAD + `layout(location=0) in vec2 a0; uniform float uExt; uniform vec4 uR; uniform vec3 uD; uniform vec4 uC; uniform vec2 uPan,uP; uniform float uAsp,uVa,uS,uQ,uK,uSway,uT; out vec2 q,uv; out float vD;
void main(){ vec2 a=uK<0.&&uExt>0.?a0*1.7-.35:a0; q=a; uv=uR.xy+a*uR.zw; float d; if(uK<0.){ float g=clamp((uv.y-uD.x)/(1.-uD.x),0.,1.); d=1./mix(1./uD.z,1./uD.y,g*g*(1.6-.6*g)); } else { float e=(a.x-.5)*2.; d=uK*(1.+.05*e*e); }
 vec2 im=vec2((uv.x-.5)*uAsp,.5-uv.y); im.x+=uSway*(1.-a.y)*sin(uT*.8+uK*9.); vec2 p=(im*d-uC.xy)/max(d-uC.z,.04); vD=d-uC.z; vec2 n=(p-uPan)*2.*uS*uC.w/vec2(uVa,1.); n=uP+(n-uP)*uQ; gl_Position=vec4(n,0.,1.); }`,
    HEAD + NOISE + `in vec2 q,uv; in float vD; uniform sampler2D uX; uniform float uK,uBlur,uL,uT,uSky,uMist,uOval,uHor; uniform vec3 uDust; out vec4 o;
void main(){ vec2 c=q; if(uK<0.&&uSky>0.){ float s=smoothstep(uHor*.75,0.,uv.y); c+=vec2(sin(uT*.05)*uSky*.18*s,0.); } vec4 t=texture(uX,c,uBlur); 
 if(uOval>0.){ vec2 e=(uv-vec2(.5,.5))/vec2(.492,.492); float r=length(e); t.a=smoothstep(1.,.90,r); t.rgb*=1.; }
 vec3 col=t.rgb*uL; if(uK<0.&&uMist>0.){ float n=fbm(uv*vec2(5.,9.)+vec2(-uT*.05,uT*.02)); float b=smoothstep(uHor-.08,uHor+.12,uv.y); col=mix(col,uDust*uL,uMist*b*smoothstep(.35,.8,n)); }
 float al=t.a; if(uK>0.) al*=smoothstep(.10,.34,vD); o=vec4(col*al,al); }`],
  sea: [HEAD + `out vec2 n; void main(){ n=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(n,0.,1.); }`,
    HEAD + NOISE + `in vec2 n; uniform sampler2D uX; uniform vec2 uP; uniform float uQ,uVa,uTh,uZ,uT,uH,uYaw; uniform vec3 uDust; out vec4 o;
vec3 sky(vec3 r){ float y=max(r.y,0.); vec2 u=vec2(.56+r.x*.40,.455-y*.86); u.x=1.-abs(1.-abs(u.x)); u.y=max(u.y,.005); vec3 c=texture(uX,u).rgb; c=mix(c,vec3(.98,.70,.46),exp(-y*17.)*.62); vec3 s=normalize(vec3(.34,.055,-1.)); float g=max(dot(r,s),0.); return c+vec3(1.,.66,.34)*(pow(g,900.)*1.3+pow(g,60.)*.30+pow(g,9.)*.10); }
void main(){ vec2 k=uP+(n-uP)/uQ; vec3 r=normalize(vec3(k.x*uTh*uVa+uYaw,k.y*uTh+.045,-1.)); vec3 c; if(r.y>0.) c=sky(r); else { float d=uH/max(-r.y,.0004); vec2 p=vec2(r.x,r.z)*d+vec2(0.,uZ); float f=exp(-d*.010),t=uT;
  vec2 g=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*.21+t*.8)*.075+vec2(-.45,.9)*cos(dot(p,vec2(-.45,.9))*.38+t*1.1)*.085+vec2(.2,.98)*cos(dot(p,vec2(.2,.98))*.9-t*1.7)*.05*f; vec2 w=p*vec2(.55,.8)+vec2(t*.25,t*.45),e=vec2(.14,0.); float n0=fbm(w); g+=vec2(fbm(w+e.xy)-n0,fbm(w+e.yx)-n0)/.14*.30*(.25+.75*f); w=p*2.7-t*.6; float n1=vn(w); g+=(vec2(vn(w+e.xy),vn(w+e.yx))-n1)/.14*.05*f;
  vec3 N=normalize(vec3(-g.x,1.,-g.y)); float fr=.02+.98*pow(1.-max(dot(N,-r),0.),4.2); vec3 R=reflect(r,N); R.y=abs(R.y)+.01; c=mix(vec3(.020,.052,.062)+vec3(.03,.07,.07)*n0*(.6+g.y*3.),sky(R)*.86,clamp(fr,0.,1.)); c+=vec3(.9,.78,.66)*smoothstep(.70,.86,n0+g.y*.5)*.5*f; c=mix(c,sky(vec3(r.x,.012,r.z)),1.-exp(-pow(d*.0042,1.5))); }
 o=vec4(c,1.); }`],
  ship: [HEAD + `layout(location=0) in vec2 a; uniform vec4 uW; uniform vec2 uP; uniform float uQ,uVa,uTh,uH,uFlip,uRef,uT,uYaw; out vec2 q; void main(){ q=vec2(uFlip>0.?1.-a.x:a.x,a.y); vec2 s=vec2(41.6,27.7)*uW.w; float y=(.724-a.y)*s.y+sin(uT*.7+uW.x)*.25*uW.w; if(uRef>0.) y*=-.7; vec3 p=vec3(uW.x+(a.x-.5)*s.x,y-uH,uW.z); float d=max(-p.z,.1); vec2 n=vec2((p.x/d-uYaw)/uTh/uVa,(p.y/d-.045)/uTh); n=uP+(n-uP)*uQ; gl_Position=vec4(n,0.,1.); }`,
    HEAD + `in vec2 q; uniform sampler2D uX; uniform vec4 uW; uniform float uRef,uT; out vec4 o; void main(){ vec2 c=q; if(uRef>0.) c.x+=sin(q.y*70.+uT*2.5)*.010*(1.-q.y); vec4 t=texture(uX,c); if(q.y>.74) t.a*=1.-smoothstep(.74,.80,q.y); float f=1.-exp(uW.z*.0062); vec3 k=mix(t.rgb*1.5+vec3(.015,.010,.012),vec3(.86,.56,.38),f); float a=t.a*(uRef>0.?.42*smoothstep(.1,.72,q.y):1.)*smoothstep(6.,16.,-uW.z); o=vec4(k*a,a); }`],
  comp: [HEAD + `out vec2 n; void main(){ n=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(n,0.,1.); }`,
    HEAD + NOISE + `in vec2 n; uniform sampler2D uA,uB; uniform float uM,uVa,uT,uZ,uFade,uVig,uHaze,uFocus; uniform vec2 uP; uniform vec3 uDust,uSunA,uSunB; out vec4 o;
vec3 rays(vec3 s){ if(s.z<=0.) return vec3(0.); vec2 d=(n-s.xy)*vec2(uVa,1.); float r=length(d),a=atan(d.y,d.x); float k=vn(vec2(a*5.+uT*.05,1.))*.6+vn(vec2(a*13.-uT*.07,4.))*.4; return vec3(1.,.70,.38)*s.z*(smoothstep(.35,.85,k)*exp(-r*1.25)*.34+exp(-r*3.2)*.22); }
void main(){ vec2 u=n*.5+.5; vec2 dp=(n-uP)*vec2(uVa,1.); float r=length(dp); vec3 c; 
 if(uM<=0.) c=texture(uA,u).rgb+rays(uSunA); else { float nz=fbm(dp*1.9+vec2(uT*.06,-uZ*.12)); float w=sin(3.14159*uM); vec3 a=vec3(0.); vec2 st=(u-(uP*.5+.5))*.030*w; for(int i=0;i<6;i++) a+=texture(uA,u-st*float(i)).rgb; a=a/6.+rays(uSunA)*(1.-uM); vec3 b=texture(uB,u).rgb+rays(uSunB)*uM;
  float R=pow(uM,1.45)*(length(vec2(uVa,1.))*1.35+.6)-.12; float e=r+(nz-.5)*.75-R; float m=1.-smoothstep(-.20,.16,e); c=mix(a,b,m); float band=exp(-e*e*9.)*w; c=mix(c,uDust*(.55+.8*nz),clamp(band*.85+w*w*.28*smoothstep(.3,.7,nz),0.,.94)); c+=uDust*band*band*.25; }
 float dz=fbm(vec2(n.x*uVa*1.1+uT*.04,n.y*1.6+uZ*.25)); c=mix(c,uDust*.9,uHaze*smoothstep(.42,.85,dz)*smoothstep(.55,-1.,n.y)); 
 float v=length(n*vec2(.78,.86)); c*=1.-uVig*smoothstep(.45,1.35,v); c=mix(c,c*vec3(1.05,1.,.93),.6); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.06); c=c/(1.+max(c-.85,0.)*.7); c+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)*.045; o=vec4(c*uFade,1.); }`],
  dust: [HEAD + `layout(location=0) in vec4 a; uniform float uZ,uT,uH,uVa,uUp,uSz; out float al; void main(){ vec3 b=vec3(5.,3.2,6.); vec3 p=a.xyz*b; p.x+=sin(uT*.23+a.w*40.)*.25+uT*.05; p.y+=uT*uUp*(.3+a.w)+sin(uT*.3+a.w*20.)*.08; p.z+=uZ*.55; p=mod(p,b)-b*.5; float d=3.2-p.z; gl_Position=vec4(p.x/d*2.2/uVa,p.y/d*2.2,0.,1.); al=smoothstep(.2,1.,d)*smoothstep(6.2,3.,d)*(.25+.75*a.w*a.w); gl_PointSize=clamp(uSz*uH/d*(.4+a.w*a.w*1.4),1.,60.); }`,
    HEAD + `in float al; uniform vec4 uCl; out vec4 o; void main(){ float r=length(gl_PointCoord*2.-1.); float a=smoothstep(1.,0.,r)*al*uCl.a; o=vec4(uCl.rgb*a,a*.25); }`],
};
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const tex = {}, prog = {}; let W = 0, H = 0, fbo = [], scale = Math.min(devicePixelRatio || 1, phone ? 1.4 : 1.5), quad, grid, nGrid, pts, nPts = phone ? 260 : 620;
function compile([v, f]) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u }; }
function set(P, o) { for (const k in o) { const e = P.u[k]; if (!e) continue; const [l, t] = e, v = o[k]; t === gl.FLOAT ? gl.uniform1f(l, v) : t === gl.FLOAT_VEC2 ? gl.uniform2fv(l, v) : t === gl.FLOAT_VEC3 ? gl.uniform3fv(l, v) : t === gl.FLOAT_VEC4 ? gl.uniform4fv(l, v) : gl.uniform1i(l, v); } }
function use(k, o) { gl.useProgram(prog[k].p); set(prog[k], o); return prog[k]; }
function vao(data, n) { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); return a; }
function bind(t, i = 0) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
function upload(name, src) {
  const t = gl.createTexture(); bind(t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const wr = /-bg/.test(name) ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr); tex[name] = t;
}
function size() {
  const w = Math.max(2, Math.round(cv.clientWidth * scale)), h = Math.max(2, Math.round(cv.clientHeight * scale)); if (w === W && h === H) return; W = cv.width = w; H = cv.height = h;
  fbo.forEach(f => { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.t); });
  fbo = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); bind(t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; });
}
// drawn textures: pyramids lost in haze, and spears too close to be sharp
function painted() {
  let c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1400; c.height = 760;
  const pyr = (cx, w, h, lt, dk) => { const y0 = 740, tri = (x1, x2, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(cx, y0 - h); x.lineTo(x1, y0); x.lineTo(x2, y0); x.fill(); }; tri(cx - w / 2, cx + w * .16, dk); tri(cx + w * .15, cx + w / 2, lt); x.save(); x.beginPath(); x.moveTo(cx, y0 - h); x.lineTo(cx - w / 2, y0); x.lineTo(cx + w / 2, y0); x.clip(); for (let y = y0 - h, i = 0; y < y0; y += 5 + (i % 3), i++) { x.fillStyle = `rgba(40,18,14,${.05 + .09 * Math.abs(Math.sin(i * 12.9))})`; x.fillRect(0, y, 1400, 2); } for (let i = 0; i < 260; i++) { const p = Math.abs(Math.sin(i * 78.2) * 999) % 1, q = Math.abs(Math.sin(i * 39.4) * 777) % 1; x.fillStyle = `rgba(${p > .5 ? '255,200,150' : '40,18,14'},.07)`; x.fillRect(cx - w / 2 + p * w, y0 - h * q, 10 + 26 * q, 4); } x.restore(); };
  x.filter = 'blur(1.6px)'; pyr(1150, 400, 262, '#c08a68', '#8f6054'); pyr(330, 640, 420, '#c98e66', '#7d5149'); pyr(800, 820, 545, '#d0915f', '#6b423d'); x.filter = 'none';
  x.globalCompositeOperation = 'destination-in'; let g0 = x.createLinearGradient(0, 180, 0, 700); g0.addColorStop(0, 'rgba(0,0,0,.66)'); g0.addColorStop(.45, 'rgba(0,0,0,.50)'); g0.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g0; x.fillRect(0, 0, 1400, 760); upload('pyr', c);
  for (let i = 0; i < 4; i++) { c = document.createElement('canvas'); x = c.getContext('2d'); c.width = 256; c.height = 1024; x.filter = `blur(${i > 1 ? 7 : 3}px)`; x.translate(128, 1024); x.rotate((i % 2 ? 1 : -1) * .07); x.translate(-64, -1000); const g = x.createLinearGradient(56, 0, 74, 0); g.addColorStop(0, '#1a0c07'); g.addColorStop(.7, '#6d4120'); g.addColorStop(1, '#140905'); x.fillStyle = g; x.fillRect(58, 190, 11, 1000); const b = x.createLinearGradient(44, 0, 84, 0); b.addColorStop(0, '#120906'); b.addColorStop(.55, '#22120c'); b.addColorStop(.62, '#a88668'); b.addColorStop(1, '#3c261a'); x.fillStyle = b; x.beginPath(); x.moveTo(64, 18); x.quadraticCurveTo(84, 96, 82, 128); x.quadraticCurveTo(78, 168, 69, 204); x.lineTo(58, 204); x.quadraticCurveTo(48, 168, 46, 128); x.quadraticCurveTo(46, 90, 64, 18); x.fill(); upload('spear' + i, c); }
}
const SPEARS = Array.from({ length: 26 }, (_, i) => { const r = n => { const s = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return s - Math.floor(s); }; const d = .55 + r(1) * 2.3, side = i % 2 ? 1 : -1; return { d, x: .535 + side * (.045 + r(2) * .75), top: .34 + r(3) * .26, i: (d < 1.2 ? 2 : 0) + (r(4) > .5 ? 1 : 0) }; }).sort((a, b) => b.d - a.d);

const camOf = (s, k) => { const e = k, c = [0, 1, 2, 3].map(i => mix(s.cam[0][i], s.cam[1][i], e)); const f2 = s.focus2 || s.focus, wide = innerWidth / innerHeight > 1; let p = mix(s.pull[0], s.pull[1], ss(0, 1, k)); return { c, f: [!wide && s.pf ? mix(s.pf[0], s.pf[1], ss(0, .8, k)) : mix(s.focus[0], f2[0], k), mix(s.focus[1], f2[1], k)], px: wide ? p * .75 : 1, py: p }; };
const bgDepth = (s, v) => { const g = clamp((v - s.hor) / (1 - s.hor)); return 1 / mix(1 / s.far, 1 / s.near, g * g * (1.6 - .6 * g)); };
function frame(s, T) { // camera set-up shared by drawing and by the portal maths
  const k = clamp((T - s.a) / (s.b - s.a)), asp = s.w / s.h, va = W / H, C = camOf(s, k), S = Math.max(1, va / asp) * (s.oval ? (va > asp ? asp / va : va / asp * 1.15) : 1), z = S * C.c[3];
  const d = bgDepth(s, C.f[1]), hw = va / (2 * z), hh = 1 / (2 * z), grow = d / (d - C.c[2]); let x = (C.f[0] - .5) * asp * C.px, y = (.5 - C.f[1]) * C.py; const lx = Math.max(0, asp / 2 - hw - .012), ly = Math.max(0, .5 - hh - .012);
  if (!s.oval) { x = clamp(x, -lx, lx); y = clamp(y, -ly, ly); } else { x *= .8; y *= .8; }
  return { k, asp, va, S, c: C.c, pan: [x, y], z };
}
const project = (s, F, uv, d = bgDepth(s, uv[1])) => { const p = [((uv[0] - .5) * F.asp * d - F.c[0]) / (d - F.c[2]), ((.5 - uv[1]) * d - F.c[1]) / (d - F.c[2])]; return [(p[0] - F.pan[0]) * 2 * F.z / F.va, (p[1] - F.pan[1]) * 2 * F.z]; };
const lightOf = (s, k) => Array.isArray(s.light) ? mix(s.light[0], s.light[1], ss(.2, .95, k)) : s.light;
const zoomTo = (P, q, p) => [P[0] + (p[0] - P[0]) * q, P[1] + (p[1] - P[1]) * q];

function drawScene(s, T, target, P, Q, time) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, W, H); gl.clearColor(...s.dust.map(v => v * (s.oval ? .35 : .8)), 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (s.sea) return drawSea(s, T, P, Q, time);
  if (!tex[s.img + '-bg']) return; const F = frame(s, T), L = lightOf(s, F.k), still = s.still ? ss(.18, .5, F.k) * (1 - ss(.86, 1, F.k)) : 0;
  use('layer', { uAsp: F.asp, uVa: F.va, uS: F.S, uC: F.c, uPan: F.pan, uP: P, uQ: Q, uT: time, uD: [s.hor, s.near, s.far], uHor: s.hor, uDust: s.dust, uX: 0, uSky: calm ? 0 : .06, uSway: 0, uOval: s.oval ? 1 : 0, uMist: s.oval || s.id === 'stood' || s.id === 'eyes' ? 0 : .22, uBlur: still * 3.2, uL: L * (1 - still * .72), uK: -1, uExt: s.oval ? 0 : 1, uR: [0, 0, 1, 1] });
  bind(tex[s.img + '-bg']); gl.bindVertexArray(grid); gl.drawArrays(gl.TRIANGLES, 0, nGrid);
  const lay = (t, r, d, l = L, sway = 0) => { if (!tex[t]) return; set(prog.layer, { uR: r, uK: d, uL: l, uBlur: 0, uOval: 0, uSway: calm ? 0 : sway }); bind(tex[t]); gl.drawArrays(gl.TRIANGLES, 0, nGrid); };
  for (const [t, x, y, w, h, d] of s.layers) lay(t, [x / s.w, y / s.h, w / s.w, h / s.h], d, t === 'pyr' ? 1 : L);
  if (s.spears) for (const p of SPEARS) lay('spear' + p.i, [p.x - .06, p.top, .12, 1.1], p.d, 1, .006);
}
const FLEET = [[-150, -330, 1, 0, 0], [70, -300, 1, 1, 0], [-60, -262, 1, 2, 0], [150, -235, 1, 0, 1], [-112, -200, 1, 1, 0], [34, -188, 1, 2, 1], [-44, -138, 1, 2, 0], [58, -112, 1, 2, 1], [-27, -74, 1, 2, 0], [96, -160, 1, 0, 0], [-230, -290, 1, 2, 1], [230, -320, 1, 2, 0]].sort((a, b) => a[1] - b[1]);
function drawSea(s, T, P, Q, time) {
  if (!tex['03-bg']) return; const k = (T - s.a) / (s.b - s.a), z = -k * 105, th = W / H > 1 ? .46 : .62, h = 3.4 + Math.sin(time * .5) * .12, o = { uP: P, uQ: Q, uVa: W / H, uTh: th, uH: h, uT: time, uX: 0, uYaw: W / H > 1 ? 0 : .17 };
  use('sea', { ...o, uZ: z, uDust: s.dust }); bind(tex['03-bg']); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  use('ship', o); gl.bindVertexArray(quad); for (const [x, zz, sc, i, f] of FLEET) { const d = zz - z; if (d > -5 || !tex['ship' + (i + 1)]) continue; bind(tex['ship' + (i + 1)]); for (const r of [1, 0]) { set(prog.ship, { uW: [x, 0, d, sc], uFlip: f, uRef: r }); gl.drawArrays(gl.TRIANGLES, 3, 6); } }
}
const sunOf = (s, F, P, Q) => { if (!s.sun) return [0, 0, 0]; const p = zoomTo(P, Q, project(s, F, s.sun, s.far)); return [...p, s.sun[2] * (s.id === 'sunset' ? 1 - ss(.45, 1, F.k) * .85 : 1)]; };
function render(T, time) {
  size(); let i = 0; while (i < SCENES.length - 1 && T >= SCENES[i + 1].a) i++;
  let B = SCENES[i], A = i && T < SCENES[i - 1].b ? SCENES[i - 1] : null, inner = null, outer = B, P = [0, 0], m = 0, qi = 1, qo = 1;
  if (A) {
    const t = clamp((T - B.a) / (A.b - B.a)); m = B.out ? 1 - t : t; inner = B.out ? A : B; outer = B.out ? B : A;
    P = outer.sea ? [.12, -.02] : project(outer, frame(outer, T), outer.portal); P = P.map(v => clamp(v, -.7, .7)); qi = calm ? 1 : 1 - .45 * (1 - m) ** 2.2; qo = calm ? 1 : 1 + .55 * m * m;
  }
  drawScene(outer, T, fbo[0].f, P, qo, time); if (inner) drawScene(inner, T, fbo[1].f, P, qi, time);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND);
  const dust = inner ? outer.dust.map((v, j) => mix(v, inner.dust[j], m)) : outer.dust, dark = s => s.oval || s.still || s.id === 'stood';
  use('comp', { uA: 0, uB: 1, uM: m, uP: P, uVa: W / H, uT: time, uZ: T, uDust: dust, uSunA: outer.sea ? [0, 0, 0] : sunOf(outer, frame(outer, T), P, qo), uSunB: inner && !inner.sea ? sunOf(inner, frame(inner, T), P, qi) : [0, 0, 0], uFade: fade * (1 - ss(196, 200, T) * .25), uVig: mix(.72, .95, dark(outer) ? 1 : 0), uHaze: dark(outer) || outer.sea ? .04 : .34 });
  bind(fbo[0].t); bind(fbo[1].t, 1); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const near = m > .5 ? inner : outer, sn = near.snow, em = near.embers || near.id === 'wounds' || near.id === 'stood' || near.id === 'danger';
  use('dust', { uZ: T, uT: calm ? 0 : time, uH: H, uVa: W / H, uUp: sn ? -.32 : em ? .16 : .02, uSz: sn ? .011 : em ? .007 : .010, uCl: sn ? [.95, .96, 1, .75] : em ? [1, .48, .14, .85] : [1, .84, .60, .34] }); gl.bindVertexArray(pts); gl.drawArrays(gl.POINTS, 0, nPts);
}

/* ---------- sound: wind, drone and drums made in the browser ---------- */
let au = null; const snd = $('#snd');
function sound() {
  if (!au) {
    const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = c.createBufferSource(); w.buffer = n; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 340; wf.Q.value = .6; const wg = c.createGain(); wg.gain.value = .1; w.connect(wf).connect(wg).connect(out); w.start();
    const dg = c.createGain(); dg.gain.value = .10; const df = c.createBiquadFilter(); df.frequency.value = 420; df.connect(dg).connect(out); [73.4, 110, 146.8, 73.9, 174.6].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; g.gain.value = [.5, .4, .22, .5, .10][i]; o.connect(g).connect(df); o.start(); });
    au = { c, out, wf, wg, dg, on: false, next: 0, lv: 0 };
  }
  au.on = !au.on; if (au.on) au.c.resume(); au.out.gain.setTargetAtTime(au.on ? .8 : 0, au.c.currentTime, .4); snd.setAttribute('aria-pressed', au.on); snd.querySelector('span').textContent = au.on ? 'Sound on' : 'Sound off'; $('#wave').setAttribute('d', au.on ? 'M13 7.5q2 2.5 0 5M15.5 5.5q3.5 4.5 0 9' : 'M13 7.5l4 5M17 7.5l-4 5');
}
function mixSound(T) {
  if (!au || !au.on) return; const c = au.c, t = c.currentTime, war = Math.max(ss(44, 48, T) * (1 - ss(70, 74, T)), ss(101, 104, T) * (1 - ss(112, 118, T)), .5 * ss(28, 32, T) * (1 - ss(34, 37, T))), end = 1 - ss(184, 199, T), hush = ss(144, 149, T) * (1 - ss(158, 164, T));
  au.wf.frequency.setTargetAtTime(T > 33 && T < 48 ? 620 : T > 79 && T < 94 ? 900 : 340, t, .8); au.wg.gain.setTargetAtTime((T > 33 && T < 48 || T > 79 && T < 94 ? .2 : .09) * (1 - hush * .7), t, .6); au.dg.gain.setTargetAtTime(.10 * end * (1 - hush * .6), t, .6);
  if (war > .1 && t > au.next) { [0, .28, .56, .7].forEach((o, i) => { const s = c.createOscillator(), g = c.createGain(), w = t + .05 + o; s.frequency.setValueAtTime(i ? 95 : 72, w); s.frequency.exponentialRampToValueAtTime(38, w + .3); g.gain.setValueAtTime(war * (i ? .28 : .5), w); g.gain.exponentialRampToValueAtTime(.001, w + .5); s.connect(g).connect(au.out); s.start(w); s.stop(w + .55); }); au.next = t + 1.12; }
}

/* ---------- scroll drives everything ---------- */
const track = $('#track'), state = { t: 0 }; let fade = 0, started = false, viaGsap = false;
const lay = () => { track.style.height = END * (phone ? 11 : 13.5) + 100 + 'vh'; }; lay();
const want = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * END;
if (window.gsap && window.ScrollTrigger) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); gsap.to(state, { t: END, ease: 'none', scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: calm ? true : .55 } }); viaGsap = true; }
const go = t => { scrollTo({ top: t / END * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }); };
const chap = $('#chap'); chap.innerHTML = CHAPTERS.map((c, i) => `<li><button data-i="${i}">${c[0]}</button></li>`).join('');
const toggle = v => { open = v; map.classList.toggle('open', v); $('#mapbtn').setAttribute('aria-expanded', v); $('#mapbtn').lastChild.textContent = v ? 'Close map' : 'Map'; if (v) { const i = CHAPTERS.findLastIndex(c => state.t >= c[1] - .5); chap.querySelectorAll('button').forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); } drawMap(state.t); };
$('#mapbtn').onclick = () => toggle(!open); chap.onclick = e => { const b = e.target.closest('button'); if (b) { go(CHAPTERS[b.dataset.i][1]); state.t = CHAPTERS[b.dataset.i][1]; toggle(false); } };
addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggle(false); }); snd.onclick = sound; $('#again').onclick = () => scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });

let last = 0, slow = 0, stuck = 0, shown = false;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; const w = want();
  if (!viaGsap) state.t += (w - state.t) * (calm ? 1 : 1 - Math.exp(-dt * 7)); else { stuck = Math.abs(w - state.t) > 2 ? stuck + dt : 0; if (stuck > 2.5) viaGsap = false; }
  if (started) fade = Math.min(1, fade + dt * .7); paint(state.t, calm ? 0 : now / 1000);
  if (started && !document.hidden) { slow = dt > .030 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && scale > .7) { scale *= .82; slow = 0; } }
}
function paint(T, time) { if (gl && prog.comp) render(T, time); words(T); drawMap(T); mixSound(T); $('#bar i').style.transform = `scaleX(${T / END})`; $('#scrollhint').style.opacity = 1 - ss(.3, 2, T); $('#scrollhint').style.visibility = T > 2 ? 'hidden' : 'visible'; $('#end').style.opacity = ss(196, 199, T); $('#end').style.visibility = T > 196 ? 'visible' : 'hidden'; }

/* ---------- loading: opening scenes first, the rest while you read ---------- */
async function pic(name) { try { const r = await fetch(`img/${name}.webp`), b = await r.blob(); let i = await createImageBitmap(b, { premultiplyAlpha: 'none' }); if (phone && i.width > 1100) { const j = await createImageBitmap(b, { premultiplyAlpha: 'none', resizeWidth: Math.round(i.width * .6), resizeQuality: 'high' }); i.close(); i = j; } upload(name, i); i.close(); } catch (e) { console.warn('picture missing', name, e); } }
async function boot() {
  if (gl) {
    for (const k in SRC) prog[k] = compile(SRC[k]);
    quad = vao([-1, -1, 1, -1, -1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2); const g = [], N = 28; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i / N, b = j / N, c = (i + 1) / N, d = (j + 1) / N; g.push(a, b, c, b, c, d, a, b, c, d, a, d); } grid = vao(g, 2); nGrid = g.length / 2;
    const p = []; for (let i = 0; i < nPts * 4; i++) p.push(Math.random()); pts = vao(p, 4); painted();
    const order = []; for (const s of SCENES) { if (s.sea) order.push('03-bg', 'ship1', 'ship2', 'ship3'); else { order.push(s.img + '-bg'); for (const l of s.layers) if (l[0] !== 'pyr') order.push(l[0]); } } const all = [...new Set(order)], first = all.slice(0, 7); let n = 0;
    await Promise.all(first.map(f => pic(f).then(() => { $('#load i').style.transform = `scaleX(${++n / first.length})`; })));
    window.filmReady = (async () => { for (let i = 7; i < all.length; i += 3) await Promise.all(all.slice(i, i + 3).map(pic)); })();
  } else document.getElementById('stage').style.background = 'linear-gradient(#2a1710,#0b0706 70%)';
  if (document.fonts) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  started = true; $('#load').classList.add('done'); requestAnimationFrame(tick);
}
window.film = { paint: (T, t = 3) => { fade = 1; paint(T, t); gl.finish(); }, state };
boot().catch(e => { console.error(e); $('#loadt').textContent = 'This browser could not start the film. Try the latest Chrome, Edge, Firefox or Safari.'; });
}

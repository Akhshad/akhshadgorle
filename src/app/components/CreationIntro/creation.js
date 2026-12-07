// Scroll-driven WebGL "Creation of Adam" intro, ported from the standalone creation-spark page.
// startCreation() wires the canvas to the scroll track and returns a cleanup function.

const HERO_SRC = '/images/hero.webp';
const BG_SRC = '/images/creation/bg.webp', ADAM_SRC = '/images/creation/adam.webp', GOD_SRC = '/images/creation/god.webp';
// Layout in background-image pixels (2000×1126). The two fingertips meet at TOUCH.
const TOUCH = [800, 560];
const ADAM = { tip: [1229, 927], scale: 0.64 }, GOD = { tip: [34, 868], scale: 0.6 };

// ---------- shaders ----------
const VS=`#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const FS=`#version 300 es
precision highp float;
uniform sampler2D uBg, uAd, uGd, uH; uniform vec2 uRes, uSizeA, uO, uSizeH;
uniform vec2 uAdSize, uGdSize, uAdOff, uGdOff; uniform float uAdS, uGdS, uSepA, uSepG;
uniform float uP, uSpark, uZoom, uT, uMotion, uR, uHold;
uniform vec2 uPar, uParBg, uBob; uniform float uPanX;
in vec2 vUv; out vec4 o;
vec2 coverS(vec2 img){ float ra=uRes.x/uRes.y, ri=img.x/img.y; return ra>ri ? vec2(1., ri/ra) : vec2(ra/ri, 1.); }
vec2 toImg(vec2 suv, vec2 img){ vec2 uv=(suv-.5)*coverS(img)+.5; return vec2(uv.x,1.-uv.y); }
// hero photo framed exactly like the hero section's <Image> (object-fit: cover; object-position: center 40%)
vec2 toHero(vec2 suv){ vec2 s=coverS(uSizeH); vec2 uv=toImg(suv,uSizeH); uv.y-=(1.-s.y)*.1; return uv; }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.1; a*=.5; } return v; }
float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
vec2 toWorld(vec2 suv){ vec2 uv=(suv-.5)*coverS(uSizeA)+.5; uv.x+=uPanX; return vec2(uv.x,1.-uv.y)*uSizeA; }
// Sample unconditionally, then mask: an early return before texture() leaves the 2×2 pixel quads
// on the layer's edge without valid derivatives, and mobile GPUs then pick a garbage mip level,
// drawing a thin line along the edge of God's image.
vec4 layer(sampler2D t, vec2 w, vec2 off, float s, vec2 size, float lod){
  vec2 uv=(w-off)/s/size;
  vec4 c = lod<0. ? texture(t,uv) : textureLod(t,uv,lod);   // wrap is CLAMP_TO_EDGE
  float inside = step(0.,uv.x)*step(0.,uv.y)*step(uv.x,1.)*step(uv.y,1.);
  return c*inside;
}
// straight-alpha sky, premultiplied figures; God behind Adam
vec3 comp(vec2 w, float lod){
  vec2 bu=((w-uParBg*uSizeA)/uSizeA-.5)*.97+.5;   // sky sits slightly zoomed so it can drift
  vec3 c= lod<0. ? texture(uBg,bu).rgb : textureLod(uBg,bu,lod).rgb;
  vec4 g=layer(uGd,w,uGdOff+vec2(uSepG,0.)+uPar+uBob,uGdS,uGdSize,lod); c=c*(1.-g.a)+g.rgb;
  vec4 a=layer(uAd,w,uAdOff-vec2(uSepA,0.)+uPar,uAdS,uAdSize,lod); c=c*(1.-a.a)+a.rgb;
  return c;
}

void main(){
  float asp=uRes.x/uRes.y; float p=uP;
  vec2 d=(vUv-uO)*vec2(asp,1.); float dist=length(d);

  // ---- three painted layers (sky + hill, God, Adam), zoomed toward the touch point
  vec2 w=toWorld(uO+(vUv-uO)/uZoom);
  vec3 a=comp(w,-1.);
  a+=(hash(floor(vUv*uRes/2.)+floor(uT*10.)*uMotion)-.5)*.014;
  float la=lum(comp(w,3.5));
  float bands=la*9.;
  float line=1.-smoothstep(.4,1.5, abs(fract(bands+.5)-.5)/max(fwidth(bands),1e-4));
  vec3 am=comp(w,1.);
  float edgeA=smoothstep(.03,.16,length(vec2(dFdx(lum(am)),dFdy(lum(am))))*6.);
  vec3 lines=vec3(.06,.07,.1)+a*.08 + vec3(.9,.9,.92)*clamp(line*.55+edgeA*.9,0.,1.);
  vec3 outside=mix(a, lines, smoothstep(.12,.42,p));
  outside*=mix(1., .55, smoothstep(.2,.8,p));

  // ---- the rift: a noisy ring growing from the gap
  float R=uR;
  vec2 flow=vec2(uT*.22,-uT*.17)*uMotion;   // keeps the portal edge boiling while it hovers
  float n=fbm(d*3.2+7.+flow)-.5, n2=fbm(d*14.+3.-flow*2.)-.5;
  float field=dist + (n*.55+n2*.18)*max(min(R,.6),.05*uHold);
  float e=R-field;                     // >0 inside
  float m=smoothstep(0.,.004,e);
  float ringW=min(max(R*.16,.008), mix(.05,.018,smoothstep(0.,.9,R)));   // thin rim on a small portal
  float ring=exp(-abs(e)/ringW) * step(.0001,R);

  // the portal is a window onto the hero section: the photo at its real size and position, no scaling
  vec3 b=texture(uH,toHero(vUv)).rgb;
  // freshly torn sky is washed with light near the rim
  vec3 inner=mix(b, vec3(1.), exp(-max(e,0.)/(ringW*1.2))*.8*(1.-smoothstep(.85,1.,p)));
  vec3 col=mix(outside, inner, m);

  float rimFade=1.-smoothstep(.82,1.,p);
  col+=vec3(1.,.97,.92)*ring*1.4*rimFade;
  col+=vec3(1.,.55,.25)*exp(-abs(e+ringW*2.)/(ringW*1.2))*.35*(1.-m)*rimFade*step(.0001,R);   // warm fringe just outside

  // glitter caught on the rim
  vec2 g=vUv*uRes/6.; vec2 id=floor(g), f=fract(g)-.5;
  float h=hash(id);
  vec2 jit=(vec2(hash(id+1.3),hash(id+7.7))-.5)*.6;
  float dotv=smoothstep(.28,.0,length(f-jit))*step(.78,h);
  float tw=.55+.45*sin(uT*7.*uMotion+h*60.);
  float band=exp(-abs(e-ringW*.5)/(ringW*5.));
  col+=vec3(1.,.96,.9)*dotv*band*tw*1.5*rimFade*step(.0001,R);

  // ---- the spark before the rift opens
  float s=uSpark;
  float core=.006/(dist+.006);
  float rays=exp(-abs(d.y)*420.)*exp(-abs(d.x)*9.) + exp(-abs(d.x)*420.)*exp(-abs(d.y)*14.);
  float flick=.85+.15*sin(uT*23.*uMotion);
  col+=vec3(1.,.96,.9)*(core*core*1.6 + core*.35 + rays*.9)*s*flick;
  col+=vec3(1.,.8,.6)*exp(-dist*9.)*.25*s;

  // soft bloom around the hovering portal
  col+=vec3(1.,.95,.88)*exp(-max(-e,0.)/.035)*.28*uHold*(1.-m);
  col+=vec3(1.,.9,.8)*exp(-dist*4.)*.08*uHold;

  col=mix(col, texture(uH,toHero(vUv)).rgb, smoothstep(.97,1.,p));
  o=vec4(col,1.);
}`;

export function startCreation({ track, stage, canvas, err, handoffClass }) {
  const cv = canvas;
  const gl = cv.getContext('webgl2', { antialias: false });
  if (!gl) { err.hidden = false; return () => {}; }

  function sh(t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aP = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uBg', 'uAd', 'uGd', 'uH', 'uSizeH', 'uRes', 'uSizeA', 'uO', 'uP', 'uSpark', 'uZoom', 'uT', 'uMotion', 'uAdSize', 'uGdSize', 'uAdOff', 'uGdOff', 'uAdS', 'uGdS', 'uSepA', 'uSepG', 'uR', 'uHold', 'uPar', 'uParBg', 'uBob', 'uPanX'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  gl.uniform1i(U.uBg, 0); gl.uniform1i(U.uAd, 2); gl.uniform1i(U.uGd, 3); gl.uniform1i(U.uH, 4);
  function tex(unit, src, premul) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return [src.naturalWidth || src.width, src.naturalHeight || src.height];
  }
  let sizeA = [2000, 1126], sizeAd = [1410, 1882], sizeGd = [2000, 1787], sizeH = [1, 1]; let ready = false, alive = true;
  const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  Promise.all([load(BG_SRC), load(ADAM_SRC), load(GOD_SRC), load(HERO_SRC)]).then(([bgI, adI, gdI, heroI]) => {
    if (!alive) return;
    sizeA = tex(0, bgI); sizeAd = tex(2, adI, true); sizeGd = tex(3, gdI, true); sizeH = tex(4, heroI); ready = true;
  });

  // ---------- scroll → timeline ----------
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  let target = 0, cur = 0; const t0 = performance.now();
  // Measured against the stage's own height (100vh), not innerHeight: on phones the address bar
  // makes the two differ, and the stage is what pins and hands off.
  const readScroll = () => { const r = track.getBoundingClientRect(); target = clamp(-r.top / (r.height - stage.offsetHeight)); };
  // pointer parallax: the figures drift with the cursor, the sky drifts the other way
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  const onMove = (e) => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; };
  const onLeave = () => { tmx = 0; tmy = 0; };
  // Pixel budget: the painted scene stays soft, so 1.5x density is plenty even on 3x phones.
  // Without a real GPU the shader runs on the CPU and would freeze the page, so go to half resolution.
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  const resize = () => { const dpr = software ? 0.5 : Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); gl.viewport(0, 0, cv.width, cv.height); readScroll(); };
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  addEventListener('resize', resize); resize();

  // On narrow (portrait) screens the cover fit only shows a thin slice of the painting's centre,
  // and the fingertips sit left of centre, so pan the view sideways to centre them.
  // Wide screens get no pan, so the desktop framing is unchanged.
  function panX() {
    const ra = cv.width / cv.height, ri = sizeA[0] / sizeA[1];
    if (ra >= ri) return 0;
    const visible = ra / ri, room = (1 - visible) / 2;
    const k = ss(1.0, 0.75, ra);                 // ease in between square and portrait
    return clamp(TOUCH[0] / sizeA[0] - .5, -room, room) * k;
  }
  function gapOnScreen(par) { // image-space gap → screen uv (y up), honouring cover fit and pan
    const ra = cv.width / cv.height, ri = sizeA[0] / sizeA[1]; const gx = (TOUCH[0] + par[0]) / sizeA[0], gy = (TOUCH[1] + par[1]) / sizeA[1]; const s = ra > ri ? [1, ri / ra] : [ra / ri, 1];
    const x = (gx - .5 - panX()) / s[0] + .5, yDown = (gy - .5) / s[1] + .5; return [x, 1 - yDown];
  }
  let raf = 0, lastDraw = -1e9;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    // skip drawing once the track is fully scrolled past or not yet reached
    const r = track.getBoundingClientRect();
    // Hand-off: the real hero section sits under the last screen of this track. Once the track
    // is scrolled to its end, both are in the same spot showing the same photo, so fade the stage out.
    stage.classList.toggle(handoffClass, r.bottom <= stage.offsetHeight + 1);
    if (r.bottom < 0 || r.top > innerHeight) return;
    cur += (target - cur) * (reduced ? 1 : 0.09);
    const s = cur;
    const zoom = 1 + 0.2 * ss(0, .4, s);
    const close = 1 - ss(0, .3, s), sepG = 720 * close, sepA = 60 * close;
    const t = (now - t0) / 1000, mo = reduced ? 0 : 1;
    const spark = ss(.28, .35, s) * (1 - ss(.37, .45, s));          // flash at the touch
    const open = ss(.34, .44, s), expand = ss(.6, .96, s);          // portal forms, hovers, then tears open
    const hold = open * (1 - expand);
    const R = (0.078 + (0.006 * Math.sin(t * 2.1) + 0.004 * Math.sin(t * 3.7)) * mo) * open + Math.pow(expand, 1.6) * 1.9;
    const p = expand;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const par = [mx * 16 * mo, my * 10 * mo];
    // Idle (no scroll or cursor movement in progress) only the slow drift and grain animate,
    // so draw at 30fps, or a few times a second without a GPU; while moving, every frame.
    const moving = Math.abs(target - cur) > 5e-4 || Math.abs(tmx - mx) > 2e-3 || Math.abs(tmy - my) > 2e-3;
    const minGap = moving ? (software ? 66 : 0) : (software ? 250 : 30);
    if (ready && now - lastDraw >= minGap) {
      lastDraw = now;
      const O = gapOnScreen(par);
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2f(U.uSizeA, sizeA[0], sizeA[1]); gl.uniform2f(U.uSizeH, sizeH[0], sizeH[1]);
      gl.uniform2f(U.uO, O[0], O[1]); gl.uniform1f(U.uPanX, panX()); gl.uniform1f(U.uP, p); gl.uniform1f(U.uSpark, spark); gl.uniform1f(U.uZoom, zoom); gl.uniform1f(U.uSepG, sepG); gl.uniform1f(U.uSepA, sepA);
      gl.uniform1f(U.uR, R); gl.uniform1f(U.uHold, hold); gl.uniform2f(U.uPar, par[0], par[1]);
      gl.uniform2f(U.uParBg, -mx * 0.006 * mo, -my * 0.004 * mo); gl.uniform2f(U.uBob, 0, Math.sin(t * 0.9) * 5 * mo);
      gl.uniform2f(U.uAdSize, sizeAd[0], sizeAd[1]); gl.uniform2f(U.uGdSize, sizeGd[0], sizeGd[1]);
      gl.uniform1f(U.uAdS, ADAM.scale); gl.uniform1f(U.uGdS, GOD.scale);
      gl.uniform2f(U.uAdOff, TOUCH[0] - 2 - ADAM.tip[0] * ADAM.scale, TOUCH[1] - ADAM.tip[1] * ADAM.scale);
      gl.uniform2f(U.uGdOff, TOUCH[0] + 2 - GOD.tip[0] * GOD.scale, TOUCH[1] - GOD.tip[1] * GOD.scale);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uMotion, mo);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  raf = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    removeEventListener('scroll', readScroll);
    removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    removeEventListener('resize', resize);
  };
}

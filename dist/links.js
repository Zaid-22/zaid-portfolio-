// Two rounded rectangular links swept along closed paths. Render only on changes.
(() => {
  const art = document.querySelector('.hero-art');
  const canvas = art.querySelector('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return;

  const vertex = `#version 300 es
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 grain;
    uniform vec2 tilt;
    uniform float aspect, side;
    out vec3 N, P;
    out vec2 brush;
    mat2 turn(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 pose(vec3 p, float pos) {
      p.xy = turn(side<0. ? .61 : .18)*p.xy;
      p.yz = turn(side*.69) * p.yz;
      p.x += side * .77 * pos;
      p.xz = turn(-.31+tilt.x)*p.xz;
      p.yz = turn(-.04+tilt.y)*p.yz;
      p.xy = turn(-.36)*p.xy;
      return p;
    }
    void main() {
      P=pose(point,1.); N=pose(normal,0.); brush=grain;
      float w=1.-P.z*.056;
      gl_Position=vec4(P.xy/vec2(max(2.58,aspect*2.21),max(2.21,2.58/aspect)), -P.z*.25, w);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec3 N, P;
    in vec2 brush;
    uniform float side, lightMode;
    out vec4 color;
    float band(float x,float w){return exp(-x*x/(w*w));}
    // Studio strip lights reflected by the curved bevels and broad faces.
    float studio(vec3 r) {
      float u = r.y + .29*r.x;
      return .09+.24*abs(r.x)+.16*r.y
        + .85*band(u-.42,.24)+.32*band(r.x+.45,.17)+.58*band(u-.61,.045)
        + .65*band(r.x+.82,.13)+.8*band(r.x-.74,.05)
        + .58*band(u+.69,.14)+.36*band(r.z+.82,.055);
    }
    void main() {
      vec3 n=normalize(N), v=normalize(vec3(0.,0.,17.85)-P);
      vec3 r=reflect(-v,n);
      float edge=pow(1.-abs(dot(n,v)),3.);
      float s=studio(r+.21*P);
      float occlusion=smoothstep(.0,1.15,length(P.xy)+P.z*.48);
      vec3 c;
      if(side<0.) {
        float grain=fract(sin(dot(floor(brush*vec2(3.,680.)),vec2(12.9898,78.233)))*43758.5453);
        c=vec3(.94,.92,.89)*(.14+.69*s+.053*(grain-.5)+.12*n.y);
        c+=vec3(.27,.40,.03)*band(P.x-.05,.66)*max(n.x,.0);
        c+=vec3(.36)*edge;
      } else {
        vec3 t=refract(-v,n,.67);
        float glow=studio(t+P*.44);
        float caustic=band(dot(n,vec3(.7,.27,.4))+.21*P.x,.105);
        vec3 tint=mix(vec3(.21,.42,.015),vec3(.76,1.,.026),smoothstep(.02,1.2,glow));
        c=tint*(.15+.52*s+.59*glow+.48*caustic)+vec3(.66,.68,.42)*edge;
        c+=vec3(.6)*smoothstep(1.28,1.74,s);
        c*=1.-lightMode*.1;
      }
      c*=mix(.55,1.,occlusion);
      color=vec4(c,1.);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  // Position and outward normal of a rounded square, starting at the top right.
  function perimeter(radius, bevel, steps) {
    const points = [];
    for (let i = 0; i < 4; i++) {
      const cx = (i === 0 || i === 3 ? 1 : -1) * (radius - bevel);
      const cy = (i < 2 ? 1 : -1) * (radius - bevel);
      for (let j = 0; j <= steps; j++) {
        const theta = ((i + j / steps) * Math.PI) / 2;
        const x = Math.cos(theta),
          y = Math.sin(theta);
        points.push([cx + bevel * x, cy + bevel * y, x, y]);
      }
    }
    return points;
  }
  const path = perimeter(1.14, 0.42, 32);
  const profile = perimeter(0.213, 0.058, 12);
  const vertices = [],
    indices = [];
  let length = 0;
  for (let i = 0; i <= path.length; i++) {
    const [x, y, nx, ny] = path[i % path.length];
    if (i) length += Math.hypot(x - path[i - 1][0], y - path[i - 1][1]);
    let across = 0;
    for (let j = 0; j <= profile.length; j++) {
      const [dr, z, nr, nz] = profile[j % profile.length];
      if (j) across += Math.hypot(dr - profile[j - 1][0], z - profile[j - 1][1]);
      const k = vertices.length / 8,
        l = k + profile.length + 1;
      vertices.push(x + nx * dr, y + ny * dr, z, nx * nr, ny * nr, nz, length, across);
      if (i < path.length && j < profile.length) indices.push(k, l, k + 1, l, l + 1, k + 1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (const [index, size, offset] of [
    [0, 3, 0],
    [1, 3, 12],
    [2, 2, 24],
  ]) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, 32, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const tilt = uniform('tilt'),
    aspect = uniform('aspect'),
    side = uniform('side'),
    light = uniform('lightMode');
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    frame = 0;
  function draw() {
    frame = 0;
    if (gl.isContextLost()) return;
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(tilt, x, y);
    gl.uniform1f(aspect, canvas.width / canvas.height);
    gl.uniform1f(light, document.documentElement.dataset.theme === 'light' ? 1 : 0);
    for (const sign of [1, -1]) {
      gl.uniform1f(side, sign);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }
    if (Math.abs(x - targetX) + Math.abs(y - targetY) > 0.0005) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const scale = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(art.clientWidth * scale);
    canvas.height = Math.round(art.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover:hover) and (pointer:fine)');
  function reset() {
    targetX = targetY = 0;
    if (!motion.matches) x = y = 0;
    schedule();
  }
  motion.addEventListener('change', reset);
  art.addEventListener('pointermove', (e) => {
    if (!motion.matches || e.pointerType === 'touch') return;
    const rect = art.getBoundingClientRect();
    targetX = (0.5 - (e.clientX - rect.left) / rect.width) * 0.51;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.42;
    schedule();
  });
  art.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  new ResizeObserver(resize).observe(art);
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  canvas.addEventListener('webglcontextlost', () => {
    art.classList.remove('ready');
    canvas.hidden = true;
  });
  resize();
  canvas.hidden = false;
  art.classList.add('ready');
})();

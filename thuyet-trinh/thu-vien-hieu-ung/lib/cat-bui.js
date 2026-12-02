/* CatBui: chữ (hoặc hình) vỡ thành hạt cát bị gió cuốn, và hạt bay về ghép thành chữ.
 * Vẽ bằng WebGL (gl.POINTS), mọi chuyển động tính trong vertex shader nên nhẹ, chạy được hàng chục nghìn hạt.
 *   const cb = new CatBui(canvas);                       // canvas 1920×1080 (hoặc nhỏ hơn, toạ độ vẫn theo 1920×1080)
 *   const set = cb.fromText('HOÀ TAN', { font: '400 300px Anton', x: 960, y: 540, color: '#fff' });
 *   cb.draw([{ set, u: 0 }]);   // u = 0: nguyên vẹn · u = 1: đã bay hết
 */
(function () {
  const VS = `
    attribute vec2 home; attribute vec4 rnd; attribute vec3 col;
    uniform float u; uniform vec2 res; uniform float ps; uniform vec2 wind;
    varying vec4 vCol;
    void main() {
      // hạt bên trái bay trước (gió thổi từ trái sang): trễ theo x + một chút ngẫu nhiên
      float delay = (home.x / res.x) * 0.55 + rnd.x * 0.25;
      float t = clamp((u * 1.8 - delay) / 0.9, 0.0, 1.0);
      float e = t * t;                                   // nhanh dần như bị gió cuốn
      vec2 dir = normalize(wind + vec2(rnd.y - 0.5, rnd.z - 0.8) * 1.4);
      float dist = (300.0 + rnd.w * 900.0) * e;
      float swirl = sin(t * 6.2831 * (0.5 + rnd.y) + rnd.z * 6.2831) * 40.0 * t;
      vec2 p = home + dir * dist + vec2(-dir.y, dir.x) * swirl;
      vec2 clip = (p / res) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      gl_PointSize = ps * (1.0 - 0.5 * t);
      vCol = vec4(col, 1.0 - smoothstep(0.55, 1.0, t));
    }`;
  const FS = `
    precision mediump float; varying vec4 vCol;
    void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vCol; }`;

  class CatBui {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.W = opts.W || 1920; this.H = opts.H || 1080; this.step = opts.step || 3;
      const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('Trình duyệt không hỗ trợ WebGL');
      this.gl = gl;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      this.p = p;
      this.loc = { home: gl.getAttribLocation(p, 'home'), rnd: gl.getAttribLocation(p, 'rnd'), col: gl.getAttribLocation(p, 'col'),
        u: gl.getUniformLocation(p, 'u'), res: gl.getUniformLocation(p, 'res'), ps: gl.getUniformLocation(p, 'ps'), wind: gl.getUniformLocation(p, 'wind') };
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    // lấy mẫu điểm ảnh từ một hàm vẽ 2D → bộ hạt
    fromDraw(paint) {
      const c = document.createElement('canvas'); c.width = this.W; c.height = this.H;
      const g = c.getContext('2d'); paint(g, this.W, this.H);
      const d = g.getImageData(0, 0, this.W, this.H).data, s = this.step;
      const home = [], rnd = [], col = [];
      for (let y = 0; y < this.H; y += s) for (let x = 0; x < this.W; x += s) {
        const i = (y * this.W + x) * 4;
        if (d[i + 3] < 128) continue;
        home.push(x, y); rnd.push(Math.random(), Math.random(), Math.random(), Math.random()); col.push(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255);
      }
      const gl = this.gl, mk = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; };
      return { n: home.length / 2, home: mk(home), rnd: mk(rnd), col: mk(col) };
    }
    fromText(text, o = {}) {
      return this.fromDraw((g, W) => {
        g.font = o.font || '400 300px sans-serif'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
        if (o.gradient) { const gr = g.createLinearGradient(0, o.y - 160, 0, o.y + 160); o.gradient.forEach(([s, c]) => gr.addColorStop(s, c)); g.fillStyle = gr; }
        else g.fillStyle = o.color || '#fff';
        (Array.isArray(text) ? text : [text]).forEach((line, k) => g.fillText(line, o.x ?? W / 2, (o.y ?? 540) + k * (o.lh || 0)));
      });
    }
    draw(items, wind = [1, -0.35]) {
      const gl = this.gl, L = this.loc;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(this.p);
      gl.uniform2f(L.res, this.W, this.H);
      gl.uniform1f(L.ps, (this.step + 0.6) * (this.canvas.width / this.W));
      gl.uniform2f(L.wind, wind[0], wind[1]);
      for (const { set, u } of items) {
        if (!set || u >= 1) continue;
        gl.uniform1f(L.u, u);
        gl.bindBuffer(gl.ARRAY_BUFFER, set.home); gl.enableVertexAttribArray(L.home); gl.vertexAttribPointer(L.home, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, set.rnd); gl.enableVertexAttribArray(L.rnd); gl.vertexAttribPointer(L.rnd, 4, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, set.col); gl.enableVertexAttribArray(L.col); gl.vertexAttribPointer(L.col, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, set.n);
      }
    }
  }
  window.CatBui = CatBui;
})();

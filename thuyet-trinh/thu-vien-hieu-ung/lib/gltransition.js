/* GLTransition: chạy shader chuyển cảnh theo định dạng gl-transitions (https://gl-transitions.com)
 * giữa hai ảnh trên một canvas WebGL 1.
 *   const gt = new GLTransition(canvas);
 *   gt.render(transitionObj, imgFrom, imgTo, progress);   // transitionObj = { name, glsl, defaultParams, paramsTypes }
 * Ảnh nên cùng kích thước với canvas (ví dụ 1600×900) để khỏi phải tính lại tỉ lệ.
 */
(function () {
  const VERT = 'attribute vec2 _p; varying vec2 _uv; void main(){ gl_Position = vec4(_p, 0.0, 1.0); _uv = vec2(0.5, 0.5) * (_p + vec2(1.0, 1.0)); }';
  const HEAD = [
    'precision highp float;',
    'varying vec2 _uv;',
    'uniform sampler2D from, to;',
    'uniform float progress, ratio, _fromR, _toR;',
    'vec4 getFromColor(vec2 uv) { return texture2D(from, uv); }',
    'vec4 getToColor(vec2 uv) { return texture2D(to, uv); }',
    '',
  ].join('\n');
  const FOOT = '\nvoid main() { gl_FragColor = transition(_uv); }';

  class GLTransition {
    constructor(canvas) {
      const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: false, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('Trình duyệt không hỗ trợ WebGL');
      this.gl = gl; this.canvas = canvas;
      this.progs = new Map(); this.texs = new Map();
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    }
    static usable(t) {
      // bỏ các shader cần thêm ảnh phụ (sampler2D) như displacement, luma
      return !Object.values(t.paramsTypes || {}).some((ty) => ty === 'sampler2D');
    }
    texture(img) {
      if (this.texs.has(img)) return this.texs.get(img);
      const gl = this.gl, tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.texs.set(img, tex);
      return tex;
    }
    program(t) {
      if (this.progs.has(t.name)) return this.progs.get(t.name);
      const gl = this.gl;
      const sh = (type, src) => {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(t.name + ': ' + gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + t.glsl + FOOT));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(t.name + ': ' + gl.getProgramInfoLog(p));
      this.progs.set(t.name, p);
      return p;
    }
    render(t, a, b, progress, params) {
      const gl = this.gl, p = this.program(t);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(p);
      const loc = gl.getAttribLocation(p, '_p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texture(a)); gl.uniform1i(gl.getUniformLocation(p, 'from'), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.texture(b)); gl.uniform1i(gl.getUniformLocation(p, 'to'), 1);
      gl.uniform1f(gl.getUniformLocation(p, 'progress'), progress);
      gl.uniform1f(gl.getUniformLocation(p, 'ratio'), this.canvas.width / this.canvas.height);
      gl.uniform1f(gl.getUniformLocation(p, '_fromR'), a.width / a.height);
      gl.uniform1f(gl.getUniformLocation(p, '_toR'), b.width / b.height);
      const all = Object.assign({}, t.defaultParams || {}, params || {});
      for (const [k, v] of Object.entries(all)) {
        const ty = (t.paramsTypes || {})[k], u = gl.getUniformLocation(p, k);
        if (!u) continue;
        if (ty === 'float') gl.uniform1f(u, v);
        else if (ty === 'int' || ty === 'bool') gl.uniform1i(u, +v);
        else if (ty === 'vec2') gl.uniform2fv(u, v);
        else if (ty === 'vec3') gl.uniform3fv(u, v);
        else if (ty === 'vec4') gl.uniform4fv(u, v);
        else if (ty === 'ivec2') gl.uniform2iv(u, v);
        else if (ty === 'ivec3') gl.uniform3iv(u, v);
        else if (ty === 'ivec4') gl.uniform4iv(u, v);
        else if (ty === 'bvec2') gl.uniform2iv(u, v.map((x) => +x));
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  }
  window.GLTransition = GLTransition;
})();

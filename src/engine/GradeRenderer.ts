import { PARAMS, type GradeParams } from '../grading/params'
import { FRAGMENT_SHADER, VERTEX_SHADER } from './shaders'

export interface RenderOptions {
  time: number
  compare: boolean
  split: number
}

// Kleiner WebGL2-Renderer: lädt pro Frame das aktuelle Bild (Video oder Canvas) als Textur
// und zeichnet es mit den Farbkorrektur-Uniforms.
export class GradeRenderer {
  private gl: WebGL2RenderingContext
  private program: WebGLProgram
  private texture: WebGLTexture
  private vao: WebGLVertexArrayObject
  private uniforms = new Map<string, WebGLUniformLocation | null>()

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true })
    if (!gl) throw new Error('WebGL2 is not available in this browser.')
    this.gl = gl

    this.program = this.createProgram(VERTEX_SHADER, FRAGMENT_SHADER)

    // Vollbild-Dreieck
    const vao = gl.createVertexArray()
    const buf = gl.createBuffer()
    if (!vao || !buf) throw new Error('Could not create WebGL buffers.')
    this.vao = vao
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(this.program, 'a_pos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const tex = gl.createTexture()
    if (!tex) throw new Error('Could not create WebGL texture.')
    this.texture = tex
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  }

  render(source: TexImageSource, width: number, height: number, params: GradeParams, opts: RenderOptions) {
    const { gl, canvas } = this
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    gl.viewport(0, 0, width, height)
    gl.useProgram(this.program)
    gl.bindVertexArray(this.vao)

    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)

    gl.uniform1i(this.u('u_tex'), 0)
    gl.uniform2f(this.u('u_resolution'), width, height)
    gl.uniform1f(this.u('u_time'), opts.time)
    gl.uniform1f(this.u('u_compare'), opts.compare ? 1 : 0)
    gl.uniform1f(this.u('u_split'), opts.split)
    for (const p of PARAMS) gl.uniform1f(this.u(`u_${p.id}`), params[p.id])

    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // Gibt den WebGL-Kontext frei (Browser erlauben nur wenige gleichzeitig)
  dispose() {
    const { gl } = this
    gl.deleteTexture(this.texture)
    gl.deleteProgram(this.program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  private u(name: string) {
    if (!this.uniforms.has(name)) this.uniforms.set(name, this.gl.getUniformLocation(this.program, name))
    return this.uniforms.get(name) ?? null
  }

  private createProgram(vsSource: string, fsSource: string): WebGLProgram {
    const gl = this.gl
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)
      if (!s) throw new Error('Could not create shader.')
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error(`Shader compile error: ${gl.getShaderInfoLog(s)}`)
      }
      return s
    }
    const program = gl.createProgram()
    if (!program) throw new Error('Could not create program.')
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(program)}`)
    }
    return program
  }
}

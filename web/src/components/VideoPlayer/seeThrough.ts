/* A film without a background, on whatever colour is behind it. No one video format with transparency plays in every
   browser, so the file holds two pictures: the film on black, and what is solid, in white, below it or on its right.
   The graphics card puts them together on a canvas, only when the video has a new frame. */

const VERTEX = `attribute vec2 at; varying vec2 uv;
void main() { uv = vec2(at.x, 1.0 - at.y); gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0); }`
// part: how much of the file one of the pictures is, across and down.
const FRAGMENT = `precision highp float; varying vec2 uv; uniform sampler2D film; uniform vec2 part;
void main() { vec2 at = uv * part; gl_FragColor = vec4(texture2D(film, at).rgb, texture2D(film, at + 1.0 - part).g); }`

/**
 * Draws `video` on `canvas` from now on. `isBeside` says whether the file's two pictures stand side by side; `onShown`
 * hears whether the canvas holds a frame of the video it has now. Returns how to stop, or null without WebGL.
 */
export function seeThrough(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  isBeside: (video: HTMLVideoElement) => boolean,
  onShown: (shown: boolean) => void,
): (() => void) | null {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl || gl.isContextLost()) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, 'at')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const part = gl.getUniformLocation(program, 'part')

  let shown = false
  const draw = () => {
    if (video.readyState < 2 || !video.videoWidth) return
    const [across, down] = isBeside(video) ? [0.5, 1] : [1, 0.5]
    const wide = video.videoWidth * across
    const high = video.videoHeight * down
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide
      canvas.height = high
      gl.viewport(0, 0, wide, high)
    }
    gl.uniform2f(part, across, down)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (shown) return
    // Safari can hand over an empty frame before a video has played: the poster stays until there is something to see.
    // The whole picture counts, since a film can have nothing in its middle.
    const picture = new Uint8Array(wide * high * 4)
    gl.readPixels(0, 0, wide, high, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    for (let i = 3; i < picture.length && !shown; i += 4) shown = picture[i] > 0
    if (shown) onShown(true)
  }
  const empty = () => {
    shown = false
    onShown(false)
  }

  // A new frame arrives while it plays. A browser that does not say when gets one drawing per screen frame, also only
  // while it plays; a jump while it is paused draws once.
  const perFrame = !!video.requestVideoFrameCallback
  let next = 0
  const loop = () => {
    draw()
    if (perFrame) next = video.requestVideoFrameCallback(loop)
    else if (!video.paused) next = requestAnimationFrame(loop)
  }
  const play = () => {
    cancelAnimationFrame(next)
    loop()
  }
  loop()
  if (!perFrame) video.addEventListener('playing', play)
  video.addEventListener('loadeddata', draw)
  video.addEventListener('seeked', draw)
  video.addEventListener('emptied', empty)
  return () => {
    if (perFrame) video.cancelVideoFrameCallback(next)
    else cancelAnimationFrame(next)
    video.removeEventListener('playing', play)
    video.removeEventListener('loadeddata', draw)
    video.removeEventListener('seeked', draw)
    video.removeEventListener('emptied', empty)
  }
}

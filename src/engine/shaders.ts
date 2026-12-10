// WebGL2-Shader für die Farbkorrektur. Ein Vollbild-Dreieck, ein Fragment-Shader.
// Reihenfolge der Schritte grob wie in einem Farbkorrektur-Programm:
// Belichtung + Weißabgleich (linear) → Kontrast → Split Toning → Sättigung → Sepia → Fade → Vignette → Grain

export const VERTEX_SHADER = /* glsl */ `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

export const FRAGMENT_SHADER = /* glsl */ `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_tex;
uniform vec2 u_resolution;
uniform float u_time;

uniform float u_exposure;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_temperature;
uniform float u_tint;
uniform float u_fade;
uniform float u_shadowsTint;
uniform float u_highlightsTint;
uniform float u_sepia;
uniform float u_vignette;
uniform float u_grain;

uniform float u_compare; // 1.0 = Vorher/Nachher-Ansicht
uniform float u_split;   // 0..1, links davon das Original

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// -1 = kühl (teal), +1 = warm (orange)
vec3 toneShift(float v) {
  vec3 warm = vec3(0.10, 0.03, -0.08);
  vec3 cool = vec3(-0.08, 0.02, 0.09);
  return v >= 0.0 ? warm * v : cool * -v;
}

vec3 grade(vec3 c, vec2 uv) {
  // grob sRGB → linear
  c = pow(max(c, 0.0), vec3(2.2));
  c *= exp2(u_exposure);
  // Weißabgleich: 0.5 pro Einheit, damit der Regler über den ganzen Bereich sichtbar wirkt
  // (bei 0.2 war selbst der Anschlag kaum zu sehen)
  c *= vec3(1.0 + 0.5 * u_temperature, 1.0 - 0.12 * u_tint, 1.0 - 0.5 * u_temperature);
  // zurück → sRGB
  c = pow(max(c, 0.0), vec3(1.0 / 2.2));

  c = (c - 0.5) * (1.0 + u_contrast) + 0.5;

  float l = clamp(luma(c), 0.0, 1.0);
  c += toneShift(u_shadowsTint) * (1.0 - l) * (1.0 - l) * 1.5;
  c += toneShift(u_highlightsTint) * l * l * 1.5;

  c = mix(vec3(luma(c)), c, 1.0 + u_saturation);

  vec3 sep = vec3(
    dot(c, vec3(0.393, 0.769, 0.189)),
    dot(c, vec3(0.349, 0.686, 0.168)),
    dot(c, vec3(0.272, 0.534, 0.131))
  );
  c = mix(c, sep, u_sepia);

  float lift = u_fade * 0.22;
  c = lift + c * (1.0 - lift);

  float d = distance(uv, vec2(0.5));
  c *= 1.0 - u_vignette * smoothstep(0.3, 0.85, d);

  float n = hash(uv * u_resolution + fract(u_time) * 100.0) - 0.5;
  c += n * u_grain * 0.12;

  return clamp(c, 0.0, 1.0);
}

void main() {
  vec3 src = texture(u_tex, v_uv).rgb;
  vec3 col = grade(src, v_uv);

  if (u_compare > 0.5) {
    if (v_uv.x < u_split) col = src;
    float px = 1.0 / u_resolution.x;
    if (abs(v_uv.x - u_split) < px * 1.5) col = vec3(1.0);
  }

  outColor = vec4(col, 1.0);
}
`

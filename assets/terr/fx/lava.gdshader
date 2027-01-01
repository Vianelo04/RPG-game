shader_type canvas_item;
render_mode unshaded;

uniform sampler2D mascara : filter_linear, repeat_disable;
uniform sampler2D ruido : filter_linear, repeat_enable;
uniform vec2 area = vec2(4096.0);
uniform float vel = 1.0;

vec2 camada(vec2 p, vec2 f, float t) {
	vec2 w = (texture(ruido, p / 520.0 + vec2(t * 0.004, -t * 0.003)).rg - 0.5) * 60.0;
	float n = texture(ruido, (p + w - f * t * 17.0) / 480.0).r;
	float b = texture(ruido, (p + w * 0.8 - f * t * 22.0) / 560.0).b;
	return vec2(n, b);
}

vec3 rampa(float v) {
	vec3 a = vec3(0.16, 0.05, 0.06);
	vec3 b = vec3(0.45, 0.09, 0.06);
	vec3 c = vec3(0.86, 0.24, 0.06);
	vec3 d = vec3(1.0, 0.52, 0.12);
	vec3 e = vec3(1.0, 0.84, 0.36);
	vec3 g = vec3(1.0, 0.98, 0.78);
	if (v < 0.2) return mix(a, b, v / 0.2);
	if (v < 0.42) return mix(b, c, (v - 0.2) / 0.22);
	if (v < 0.64) return mix(c, d, (v - 0.42) / 0.22);
	if (v < 0.84) return mix(d, e, (v - 0.64) / 0.2);
	return mix(e, g, clamp((v - 0.84) / 0.16, 0.0, 1.0));
}

varying vec2 pos;

void vertex() {
	pos = VERTEX;
}

void fragment() {
	vec2 p = floor(pos / 2.0) * 2.0 + 1.0;
	vec2 m = p / area;
	float d = texture(mascara, vec2(min(m.x * 0.5, 0.4985), m.y)).r;
	vec2 f = (texture(mascara, vec2(max(0.5 + m.x * 0.5, 0.5015), m.y)).rg * 255.0 - 128.0) / 64.0;
	float t = TIME * vel;
	float t1 = fract(t * 0.09);
	float t2 = fract(t * 0.09 + 0.5);
	vec2 l = mix(camada(p, f, t1 * 11.0), camada(p + 230.0, f, t2 * 11.0), abs(t1 - 0.5) * 2.0);
	float pulsa = 0.5 + 0.5 * sin(t * 1.3 + p.x * 0.006 + p.y * 0.009);
	float placa = smoothstep(0.03, 0.24, l.y);
	float frio = smoothstep(0.34, 0.62, l.x);
	float v = mix(0.86, 0.4, placa) - frio * placa * 0.4 + (l.x - 0.5) * 0.35 + pulsa * 0.07;
	float meio = smoothstep(0.0, 0.3, d);
	v -= (1.0 - meio) * 0.3;
	float beira = d * 160.0 + (l.x - 0.5) * 10.0;
	if (beira < 4.0) v = 0.7 + 0.12 * pulsa;
	float fino = texture(ruido, (p - f * t * 12.0) / 150.0).r;
	v += (fino - 0.5) * 0.16;
	v = floor(clamp(v, 0.0, 1.0) * 11.0 + 0.5) / 11.0;
	COLOR = vec4(rampa(v), 1.0);
}

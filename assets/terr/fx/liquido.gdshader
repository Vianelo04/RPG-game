shader_type canvas_item;

uniform sampler2D mascara : filter_linear, repeat_disable;
uniform sampler2D ruido : filter_linear, repeat_enable;
uniform vec2 area = vec2(4096.0);
uniform vec3 c0 : source_color;
uniform vec3 c1 : source_color;
uniform vec3 c2 : source_color;
uniform vec3 c3 : source_color;
uniform vec3 c4 : source_color;
uniform float vel = 1.0;
uniform float brilho = 1.0;
uniform float raso = 1.0;
uniform float malha = 1.0;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 camadas(vec2 p, vec2 f, float t) {
	vec2 w = (texture(ruido, p / 620.0 + vec2(t * 0.006, -t * 0.004)).rg - 0.5) * 46.0;
	float n = texture(ruido, (p + w - f * t * 20.0) / 512.0 + vec2(t * 0.008, t * 0.005)).r;
	float a = texture(ruido, (p + w * 1.3 - f * t * 34.0) / 300.0 + vec2(-t * 0.010, t * 0.008)).b;
	float b = texture(ruido, (p * vec2(1.0, 1.15) - w - f * t * 26.0) / 410.0 + vec2(t * 0.011, -t * 0.006)).b;
	return vec3(n, a, b);
}

varying vec2 pos;

void vertex() {
	pos = VERTEX;
}

void fragment() {
	vec2 p = floor(pos / 2.0) * 2.0 + 1.0;
	vec2 m = p / area;
	vec4 k = texture(mascara, vec2(min(m.x * 0.5, 0.4985), m.y));
	vec2 f = (texture(mascara, vec2(max(0.5 + m.x * 0.5, 0.5015), m.y)).rg * 255.0 - 128.0) / 64.0;
	float t = TIME * vel;
	float corre = smoothstep(0.08, 0.5, length(f));
	float t1 = fract(t * 0.16);
	float t2 = fract(t * 0.16 + 0.5);
	vec3 l1 = camadas(p, f, t1 * 6.0);
	vec3 l2 = camadas(p + 190.0, f, t2 * 6.0);
	vec3 calmo = camadas(p, vec2(0.0), t);
	vec3 rio = mix(l1, l2, abs(t1 - 0.5) * 2.0);
	vec3 l = mix(calmo, rio, corre);
	float d = k.r;
	float prof = smoothstep(0.0, 0.85, d);
	float v = 0.62 - prof * 0.34 * raso + (l.x - 0.5) * 0.9;
	v = floor(v * 9.0 + 0.5) / 9.0;
	vec3 c = v < 0.33 ? mix(c0, c1, clamp(v / 0.33, 0.0, 1.0)) : mix(c1, c2, clamp((v - 0.33) / 0.45, 0.0, 1.0));
	float zona = smoothstep(0.4, 0.68, texture(ruido, p / 780.0 + vec2(t * 0.006, t * 0.002)).r);
	float rasga = smoothstep(0.34, 0.62, texture(ruido, p / 210.0 + vec2(-t * 0.012, t * 0.01)).g);
	float fio = 0.12 * zona * rasga * malha * (1.0 - corre * 0.6);
	float teia = min(l.y, l.z * 1.35);
	if (teia < fio) c = mix(c, c3, 0.5);
	if (teia < fio * 0.5) c = mix(c, c3, 0.95);
	if (teia < fio * 0.2) c = mix(c, c4, 0.7);
	float crista = texture(ruido, (p * vec2(1.0, 2.6) + vec2(0.0, l.x * 60.0)) / 330.0 + vec2(t * 0.02, t * 0.014)).r;
	if (abs(crista - 0.56) < 0.012 && zona < 0.5) c = mix(c, c3, 0.6);
	if (corre > 0.05) {
		vec2 dir = normalize(f);
		float r1 = 0.0;
		float r2 = 0.0;
		for (int i = 0; i < 9; i++) {
			vec2 o = dir * (float(i) - 4.0) * 11.0;
			r1 += texture(ruido, (p + o - f * t1 * 230.0) / 128.0).r;
			r2 += texture(ruido, (p + o + 71.0 - f * t2 * 230.0) / 128.0).r;
		}
		float r = mix(r1, r2, abs(t1 - 0.5) * 2.0) / 9.0;
		if (r > 0.57) c = mix(c, c3, 0.32 * corre);
		if (r < 0.43) c = mix(c, c1, 0.4 * corre);
		float fila = smoothstep(0.42, 0.6, texture(ruido, (p - f * t * 60.0) / 260.0).g);
		if (abs(r - 0.5) < 0.02 * fila) c = mix(c, c4, 0.75 * corre);
		if (abs(r - 0.62) < 0.022 * fila) c = mix(c, c4, 0.85 * corre);
	}
	float margem = d * 160.0 + (l.x - 0.5) * 9.0;
	float vai = 5.0 + 2.6 * sin(t * 1.7 + p.x * 0.021 + p.y * 0.016);
	if (margem < vai) c = mix(c4, c3, step(vai - 2.2, margem) * 0.5);
	float anel = vai + 9.0 + 3.0 * sin(t * 1.1 + p.x * 0.03);
	if (abs(margem - anel) < 1.4 && l.x > 0.44) c = mix(c, c4, 0.6);
	vec2 cel = floor(p / 46.0);
	float h = hash(cel);
	if (h > 0.62 && d > 0.1) {
		vec2 o = p - (cel + 0.22 + 0.56 * vec2(hash(cel + 7.0), hash(cel + 13.0))) * 46.0;
		float pisca = sin(t * (0.9 + h) + h * 60.0);
		float r = pisca * 7.0 * brilho;
		if (abs(o.x) + abs(o.y) * 1.0 < r * 0.4 || (abs(o.y) < 1.1 && abs(o.x) < r) || (abs(o.x) < 1.1 && abs(o.y) < r)) c = mix(c4, vec3(1.0), 0.6);
	}
	COLOR = vec4(c * mix(1.0, brilho, 0.35), 1.0);
}

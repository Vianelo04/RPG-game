shader_type canvas_item;

uniform sampler2D mascara : filter_linear, repeat_disable;
uniform sampler2D ruido : filter_linear, repeat_enable;
uniform sampler2D espelho : filter_nearest, repeat_disable, hint_default_transparent;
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
uniform float reflexo = 0.0;

varying vec2 pos;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float trama(vec2 p) {
	vec2 q = mod(floor(p / 2.0), 4.0);
	float a = mod(q.x + q.y * 2.0, 4.0);
	float b = mod(floor(q.x / 2.0) + floor(q.y / 2.0) * 2.0 + q.x * q.y, 4.0);
	return (a * 4.0 + b) / 16.0 - 0.47;
}

vec3 rampa(float v) {
	return v < 0.45 ? mix(c0, c1, clamp(v / 0.45, 0.0, 1.0)) : mix(c1, c2, clamp((v - 0.45) / 0.55, 0.0, 1.0));
}

void vertex() {
	pos = VERTEX;
}

void fragment() {
	vec2 p = floor(pos / 2.0) * 2.0 + 1.0;
	vec2 m = p / area;
	float d = texture(mascara, vec2(min(m.x * 0.5, 0.4985), m.y)).r;
	vec2 f = (texture(mascara, vec2(max(0.5 + m.x * 0.5, 0.5015), m.y)).rg * 255.0 - 128.0) / 64.0;
	float t = TIME * vel;
	float corre = smoothstep(0.08, 0.5, length(f));
	float t1 = fract(t * 0.16);
	float t2 = fract(t * 0.16 + 0.5);
	float troca = abs(t1 - 0.5) * 2.0;

	vec2 w = (texture(ruido, p / 620.0 + vec2(t * 0.007, -t * 0.005)).rg - 0.5) * 2.0;
	float swell = texture(ruido, (p * vec2(0.8, 1.5) + w * 46.0) / 560.0 + vec2(t * 0.010, t * 0.007)).r;
	float miudo = texture(ruido, (p * vec2(0.75, 1.9) + w * 22.0) / 230.0 + vec2(-t * 0.016, t * 0.012)).g;
	if (corre > 0.01) {
		float a = texture(ruido, (p * vec2(0.9, 1.3) + w * 20.0 - f * t1 * 190.0) / 330.0).r;
		float b = texture(ruido, (p * vec2(0.9, 1.3) + w * 20.0 + 151.0 - f * t2 * 190.0) / 330.0).r;
		swell = mix(swell, mix(a, b, troca), corre);
	}

	float prof = smoothstep(0.0, 0.9, d);
	float onda = (swell - 0.5) * 0.62 + (miudo - 0.5) * 0.3;
	float v = 0.74 - prof * 0.5 * raso + onda;
	v = floor(v * 11.0 + 0.5 + trama(p) * 0.55) / 11.0;
	vec3 c = rampa(v);

	if (reflexo > 0.0) {
		float s = sin(p.y * 0.19 + t * 2.3 + w.x * 7.0) * (1.5 + d * 9.0) + (miudo - 0.5) * 20.0;
		vec4 e = texture(espelho, (p + vec2(floor(s / 2.0) * 2.0, (swell - 0.5) * 10.0)) / area);
		float corta = smoothstep(0.28, 0.44, miudo);
		c = mix(c, mix(e.rgb * (c2 * 0.55 + 0.45), c1, 0.28), e.a * reflexo * (0.55 + 0.45 * corta) * (1.0 - corre * 0.45));
	}

	vec2 q = p * vec2(1.0, 1.35) + w * 34.0;
	float g1 = texture(ruido, q / 390.0 + vec2(t * 0.013, t * 0.006)).b;
	float g2 = texture(ruido, (q.yx + 77.0) / 470.0 + vec2(-t * 0.010, t * 0.012)).b;
	float luz = 1.0 - smoothstep(0.0, 0.2, g1 + g2 * 0.6 - 0.06);
	float zona = smoothstep(0.42, 0.66, texture(ruido, p / 900.0 + vec2(t * 0.008, -t * 0.003)).r + (1.0 - prof) * 0.08);
	luz *= zona * malha * (1.0 - corre * 0.55);
	if (luz > 0.24 + trama(p) * 0.16) c = mix(c, c3, 0.3);
	if (luz > 0.56 + trama(p) * 0.1) c = mix(c, c3, 0.55);
	if (luz > 0.86) c = mix(c, c4, 0.6);

	float crista = swell * 0.62 + miudo * 0.38;
	float fita = abs(crista - 0.53);
	float quebra = texture(ruido, p * vec2(0.5, 2.0) / 300.0 + vec2(t * 0.02, 0.0)).g;
	if (fita < 0.012 && quebra > 0.5) c = mix(c, c3, 0.55);
	if (crista > 0.585 && crista < 0.6 && quebra < 0.42) c = mix(c, c0, 0.35);

	if (corre > 0.05) {
		vec2 dir = normalize(f);
		float r1 = 0.0;
		float r2 = 0.0;
		for (int i = 0; i < 5; i++) {
			vec2 o = dir * (float(i) - 2.0) * 19.0 + w * 9.0;
			r1 += texture(ruido, (p + o - f * t1 * 230.0) / 128.0).r;
			r2 += texture(ruido, (p + o + 71.0 - f * t2 * 230.0) / 128.0).r;
		}
		float r = mix(r1, r2, troca) / 5.0;
		float fila = smoothstep(0.42, 0.62, texture(ruido, (p - f * t * 60.0) / 260.0).g);
		if (r > 0.58) c = mix(c, c3, 0.34 * corre);
		if (r < 0.42) c = mix(c, c1, 0.4 * corre);
		if (abs(r - 0.5) < 0.016 * fila) c = mix(c, c4, 0.7 * corre);
		if (abs(r - 0.63) < 0.02 * fila) c = mix(c, c4, 0.85 * corre);
	}

	float beira = d * 160.0;
	float vai = 4.5 + 3.0 * sin(t * 1.3 + w.x * 5.0 + p.x * 0.012) + (miudo - 0.5) * 9.0;
	float seg = 13.0 + 6.0 * sin(t * 0.8 + w.y * 6.0) + (swell - 0.5) * 16.0;
	if (beira < 15.0) c = mix(c, c2, 0.35 * (1.0 - beira / 15.0));
	if (beira < vai) c = mix(c, c4, beira > vai - 2.4 ? 0.9 : 0.42);
	if (abs(beira - seg) < 1.3 && quebra > 0.44) c = mix(c, c4, 0.5);

	vec2 ca = floor(p / 210.0);
	float ha = hash(ca + 3.0);
	float ciclo = t * 0.17 + ha * 9.0;
	float vez = floor(ciclo);
	float anda = fract(ciclo) * 4.0;
	if (anda < 1.0 && d > 0.2 && corre < 0.3) {
		vec2 o = p - (ca + 0.25 + 0.5 * vec2(hash(ca + vez), hash(ca + vez + 31.0))) * 210.0;
		float raio = length(o * vec2(1.0, 1.9));
		float e1 = abs(raio - anda * 46.0);
		float e2 = abs(raio - anda * 30.0);
		if (e1 < 1.6 || e2 < 1.2) c = mix(c, c4, (1.0 - anda) * 0.7);
	}

	vec2 cel = floor(p / vec2(38.0, 26.0));
	float h = hash(cel);
	if (h > 0.56 && d > 0.08) {
		vec2 o = p - (cel + 0.25 + 0.5 * vec2(hash(cel + 7.0), hash(cel + 13.0))) * vec2(38.0, 26.0);
		float pisca = sin(t * (0.9 + h) + h * 60.0) * smoothstep(0.38, 0.6, swell + zona * 0.12);
		float r = pisca * 9.0 * brilho;
		if (h > 0.9) {
			if (abs(o.x) + abs(o.y) < r * 0.35 || (abs(o.y) < 1.1 && abs(o.x) < r) || (abs(o.x) < 1.1 && abs(o.y) < r)) c = mix(c4, vec3(1.0), 0.6);
		} else if (abs(o.y) < 1.1 && abs(o.x) < r) {
			c = mix(c, c4, 0.75);
		}
	}
	COLOR = vec4(c * mix(1.0, brilho, 0.35), 1.0);
}

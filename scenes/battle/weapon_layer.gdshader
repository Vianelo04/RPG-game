shader_type canvas_item;

uniform sampler2D art : filter_linear, repeat_disable;
uniform vec2 tex_size = vec2(1.0);
uniform vec2 guard_t = vec2(0.0);
uniform float ppu = 4.0;
uniform vec2 hilt = vec2(0.0);
uniform vec2 dir = vec2(0.0, -1.0);
uniform float mir = 1.0;
uniform float clip = -99.0;
uniform vec2 srange = vec2(-9999.0, 9999.0);
uniform vec4 ink : source_color = vec4(0.15, 0.07, 0.16, 1.0);
uniform float shine = -999.0;
uniform int mode = 0;
uniform float halo_i = 0.0;
uniform float halo_k = 1.0;
uniform float whiten = 0.0;
uniform vec4 tint : source_color = vec4(1.0);
uniform float flash = 0.0;
uniform vec4 flash_color : source_color = vec4(1.0);
uniform float silhouette = 0.0;
uniform vec4 silhouette_color : source_color = vec4(0.02, 0.02, 0.06, 1.0);

varying vec2 lp;

void vertex() {
	lp = VERTEX;
}

vec2 sd(vec2 q) {
	vec2 r = q - hilt;
	return vec2(dot(r, dir), (-r.x * dir.y + r.y * dir.x) * mir);
}

vec4 cell(vec2 c) {
	vec2 ctr = (c + 0.5) * 0.5;
	float sa = 0.0;
	vec3 sc = vec3(0.0);
	for (int j = 0; j < 3; j++) {
		for (int i = 0; i < 3; i++) {
			vec2 k = sd(ctr + (vec2(float(i), float(j)) - 1.0) / 6.0);
			if (k.x < clip) {
				continue;
			}
			vec2 uv = (guard_t + vec2(k.y, -k.x) * ppu) / tex_size;
			if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
				continue;
			}
			vec4 t = texture(art, uv);
			sa += t.a;
			sc += t.rgb * t.a;
		}
	}
	float on = sa / 9.0 >= 0.42 ? 1.0 : 0.0;
	return vec4(sc / max(sa, 0.0001) * on, on);
}

vec4 finish(vec4 c) {
	c.rgb *= tint.rgb;
	c.rgb = mix(c.rgb, silhouette_color.rgb, silhouette);
	c.rgb = mix(c.rgb, flash_color.rgb, flash);
	c.a *= tint.a;
	return c;
}

vec4 halo() {
	vec2 ctr = floor(lp) + 0.5;
	vec2 r = ctr - hilt;
	float q = clamp(dot(r, dir) / 50.0, 0.05, 1.0);
	vec2 e = r - q * 50.0 * dir;
	float d = length(e);
	float a = atan(e.y, e.x);
	float w = 2.2 * sin(a * 5.0 + halo_i * 1.05) + 1.6 * sin(a * 3.0 - halo_i * 0.8 + q * 9.0);
	vec4 o = vec4(0.0);
	vec3 cols[3] = vec3[3](vec3(1.0, 0.769, 0.275), vec3(1.0, 0.863, 0.471), vec3(1.0, 0.965, 0.804));
	float als[3] = float[3](0.18, 0.314, 0.588);
	float rs[3] = float[3](16.0, 11.0, 7.0);
	for (int i = 0; i < 3; i++) {
		if (d < (rs[i] + w * rs[i] / 11.0) * halo_k) {
			float al = als[i];
			o.rgb = cols[i] * al + o.rgb * (1.0 - al);
			o.a = al + o.a * (1.0 - al);
		}
	}
	if (o.a <= 0.0) {
		discard;
	}
	o.rgb /= o.a;
	return o;
}

void fragment() {
	if (mode == 1) {
		COLOR = finish(halo());
	} else {
		vec2 c0 = floor(lp * 2.0);
		vec2 k = sd((c0 + 0.5) * 0.5);
		if (k.x < srange.x || k.x > srange.y) {
			discard;
		}
		vec4 m = cell(c0);
		vec4 o = vec4(0.0);
		if (m.a > 0.0) {
			vec3 b = vec3(0.0);
			float z = 0.0;
			for (int j = -1; j <= 1; j++) {
				for (int i = -1; i <= 1; i++) {
					vec4 n = (i == 0 && j == 0) ? m : cell(c0 + vec2(float(i), float(j)));
					b += n.rgb;
					z += n.a;
				}
			}
			vec3 c = clamp(m.rgb + (m.rgb - b / max(z, 1.0)) * 0.75, 0.0, 1.0);
			c = round(c * 255.0 / 12.0) * 12.0 * 0.999 / 255.0;
			if (shine > -900.0) {
				float q = k.x + k.y * mir * 0.9 - shine;
				if (k.x > 3.0 && ((q >= 0.0 && q < 2.4) || (q >= 4.0 && q < 5.0))) {
					c = vec3(1.0);
				}
			}
			o = vec4(mix(c, vec3(1.0), whiten), 1.0);
		} else {
			float e = cell(c0 + vec2(1.0, 0.0)).a + cell(c0 - vec2(1.0, 0.0)).a + cell(c0 + vec2(0.0, 1.0)).a + cell(c0 - vec2(0.0, 1.0)).a;
			if (e <= 0.0) {
				discard;
			}
			o = vec4(mix(ink.rgb, vec3(1.0), whiten), 1.0);
		}
		COLOR = finish(o);
	}
}

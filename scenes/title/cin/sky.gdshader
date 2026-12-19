shader_type canvas_item;

uniform vec2 size = vec2(640.0, 360.0);
uniform vec4 top_col : source_color = vec4(0.027, 0.035, 0.11, 1.0);
uniform vec4 bot_col : source_color = vec4(0.1, 0.13, 0.3, 1.0);
uniform vec4 c1 : source_color = vec4(0.373, 0.89, 0.631, 1.0);
uniform vec4 c2 : source_color = vec4(0.65, 0.486, 1.0, 1.0);
uniform vec4 c3 : source_color = vec4(1.0, 0.851, 0.541, 1.0);
uniform vec4 ash_top : source_color = vec4(0.165, 0.165, 0.2, 1.0);
uniform vec4 ash_bot : source_color = vec4(0.42, 0.42, 0.47, 1.0);
uniform float t = 0.0;
uniform float aurora = 1.0;
uniform float desat = 0.0;
uniform float ashen = 0.0;
uniform float stars = 1.0;
uniform float band = 0.3;
uniform float amp = 1.0;
uniform float focus_x = 0.5;
uniform float narrow = 0.0;
uniform float bands = 14.0;
uniform float gold = 0.0;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float bayer2(vec2 a) {
	a = floor(a);
	return fract(dot(a, vec2(0.5, a.y * 0.75)));
}

float bayer4(vec2 a) {
	return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

void fragment() {
	vec2 p = floor(UV * size);
	vec2 uv = p / size;
	float d = bayer4(p);
	float gy = clamp(uv.y + (d - 0.5) / bands, 0.0, 1.0);
	gy = floor(gy * bands) / bands;
	vec3 sky = mix(top_col.rgb, bot_col.rgb, gy);
	vec3 asky = mix(ash_top.rgb, ash_bot.rgb, gy);
	sky = mix(sky, asky, ashen);
	float h = hash(p);
	float tw = 0.5 + 0.5 * sin(t * (1.5 + h * 3.0) + h * 40.0);
	float st = step(0.9965, h) * (0.35 + 0.65 * tw) * stars * (1.0 - uv.y * 0.8);
	float big = step(0.99965, hash(floor(p / 2.0) + 7.0)) * stars * (0.6 + 0.4 * tw);
	sky += vec3(max(st, big * 0.9)) * (1.0 - ashen * 0.85);
	vec3 acc = vec3(0.0);
	float x = uv.x;
	float fx = x - focus_x;
	float nm = mix(1.0, exp(-fx * fx * 900.0), narrow);
	for (int k = 0; k < 3; k++) {
		float fk = float(k);
		float yk = band + fk * 0.05 + amp * (0.075 * sin(x * 4.1 + t * 0.23 + fk * 2.1) + 0.03 * sin(x * 9.7 - t * 0.41 + fk * 4.0));
		yk = mix(yk, band, narrow);
		float dy = uv.y - yk;
		float a = dy < 0.0 ? exp(dy * (7.0 + fk * 3.0)) : exp(-dy * 60.0);
		float ray = 0.5 + 0.5 * sin(x * (70.0 + fk * 23.0) + 2.5 * sin(x * 11.0 + t * 0.6 + fk) + t * 0.5);
		a *= (0.35 + 0.65 * ray) * (0.8 - fk * 0.2);
		vec3 col = mix(c1.rgb, c2.rgb, clamp(-dy * 5.0 + fk * 0.3, 0.0, 1.0));
		col = mix(col, c3.rgb, clamp(dy * 30.0, 0.0, 1.0) * (0.35 + gold));
		acc += col * a;
	}
	acc *= nm;
	float lum = dot(acc, vec3(0.3, 0.59, 0.11));
	acc = mix(acc, vec3(lum) * vec3(0.86, 0.86, 0.95), desat);
	float lvl = clamp(max(acc.r, max(acc.g, acc.b)) * aurora, 0.0, 1.2);
	float q = floor(lvl * 5.0 + d) / 5.0;
	vec3 aur = lvl > 0.001 ? acc / max(max(acc.r, max(acc.g, acc.b)), 0.0001) * q : vec3(0.0);
	COLOR = vec4(sky + aur * 0.85, 1.0);
}

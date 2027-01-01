shader_type canvas_item;

uniform vec2 size = vec2(320.0, 180.0);
uniform vec4 ambient : source_color = vec4(0.02, 0.02, 0.07, 1.0);
uniform float darkness = 0.7;
uniform vec4 l0 = vec4(0.0);
uniform vec4 l1 = vec4(0.0);
uniform vec4 l2 = vec4(0.0);
uniform vec4 lc0 : source_color = vec4(1.0, 0.6, 0.3, 1.0);
uniform vec4 lc1 : source_color = vec4(0.5, 1.0, 0.7, 1.0);
uniform vec4 lc2 : source_color = vec4(0.8, 0.8, 1.0, 1.0);
uniform float tint = 0.22;
uniform float steps = 5.0;

float bayer2(vec2 a) {
	a = floor(a);
	return fract(dot(a, vec2(0.5, a.y * 0.75)));
}

float bayer4(vec2 a) {
	return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

float lf(vec4 l, vec2 p) {
	if (l.z <= 0.0) {
		return 0.0;
	}
	float d = length(p - l.xy) / l.z;
	return clamp(1.0 - d, 0.0, 1.0) * l.w;
}

void fragment() {
	vec2 p = floor(UV * size);
	float d = bayer4(p);
	float a0 = lf(l0, p);
	float a1 = lf(l1, p);
	float a2 = lf(l2, p);
	float L = clamp(a0 + a1 + a2, 0.0, 1.0);
	float bands = max(steps * 3.0, 8.0);
	L = clamp(floor(L * bands + 0.5 + (d - 0.5) * 0.15) / bands, 0.0, 1.0);
	L = L * L * (3.0 - 2.0 * L);
	vec3 lc = (lc0.rgb * a0 + lc1.rgb * a1 + lc2.rgb * a2) / max(a0 + a1 + a2, 0.0001);
	vec3 col = mix(ambient.rgb, lc, L);
	float alpha = mix(darkness, tint * min(a0 + a1 + a2, 1.0), L);
	COLOR = vec4(col, alpha);
}

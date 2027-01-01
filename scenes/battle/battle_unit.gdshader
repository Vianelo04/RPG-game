shader_type canvas_item;

uniform float flash : hint_range(0.0, 1.0) = 0.0;
uniform vec4 flash_color : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform float dissolve : hint_range(0.0, 1.0) = 0.0;
uniform vec4 edge_color : source_color = vec4(0.85, 0.7, 1.0, 1.0);
uniform vec4 tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform float silhouette : hint_range(0.0, 1.0) = 0.0;
uniform vec4 silhouette_color : source_color = vec4(0.02, 0.02, 0.06, 1.0);
uniform float glow : hint_range(0.0, 1.0) = 0.0;
uniform vec4 glow_color : source_color = vec4(1.0, 0.25, 0.3, 1.0);
uniform float ash : hint_range(0.0, 1.0) = 0.0;
uniform float ash_foot = 0.0;
uniform float ash_height = 64.0;
uniform float ash_grey = 0.9;
uniform vec4 ash_hot : source_color = vec4(1.0, 0.93, 0.62, 1.0);
uniform vec4 ash_mid : source_color = vec4(1.0, 0.5, 0.16, 1.0);
uniform vec4 ash_low : source_color = vec4(0.55, 0.12, 0.08, 1.0);
uniform float sick : hint_range(0.0, 1.0) = 0.0;
uniform float sick_surge : hint_range(0.0, 1.0) = 0.0;
uniform float sick_t = 0.0;
uniform float sick_base = 0.2;
uniform float sick_wave = 0.34;
uniform vec4 sick_dark : source_color = vec4(0.03, 0.11, 0.08, 1.0);
uniform vec4 sick_mid : source_color = vec4(0.36, 0.72, 0.2, 1.0);
uniform vec4 sick_light : source_color = vec4(0.93, 1.0, 0.68, 1.0);
uniform float crack : hint_range(0.0, 1.0) = 0.0;
uniform float crack_top = -1000.0;

varying vec2 lp;

void vertex() {
	lp = VERTEX;
}

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float crack_edge(vec2 p) {
	vec2 g = p / 15.0;
	vec2 cell = floor(g);
	float d1 = 9.0;
	float d2 = 9.0;
	for (int y = -1; y <= 1; y++) {
		for (int x = -1; x <= 1; x++) {
			vec2 n = cell + vec2(float(x), float(y));
			vec2 o = vec2(hash(n), hash(n + 17.0));
			float d = length(g - n - o);
			if (d < d1) {
				d2 = d1;
				d1 = d;
			} else if (d < d2) {
				d2 = d;
			}
		}
	}
	return d2 - d1 + (hash(cell + 5.0) > 0.6 ? 0.2 : 0.0);
}

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	if (glow > 0.0 && c.a < 0.1) {
		vec2 tp = TEXTURE_PIXEL_SIZE;
		float a = texture(TEXTURE, UV + vec2(tp.x, 0.0)).a + texture(TEXTURE, UV - vec2(tp.x, 0.0)).a + texture(TEXTURE, UV + vec2(0.0, tp.y)).a + texture(TEXTURE, UV - vec2(0.0, tp.y)).a;
		if (a > 0.1 && dissolve <= 0.0) {
			COLOR = vec4(glow_color.rgb, glow * tint.a);
		} else {
			COLOR = vec4(0.0);
		}
	} else {
		vec2 px = floor(UV / TEXTURE_PIXEL_SIZE);
		float n = hash(floor(px / 2.0));
		if (dissolve > 0.0) {
			float d = dissolve * 1.15;
			if (n < d - 0.12) {
				c.a = 0.0;
			} else if (n < d) {
				c.rgb = edge_color.rgb;
			}
		}
		if (sick > 0.0) {
			vec2 q = floor(lp / 2.0) * 2.0;
			float wave = 0.5 + 0.5 * sin(q.y * 0.13 + sin(q.x * 0.16 + sick_t) * 1.2 + sick_t * 3.2);
			float amt = sick_base + sick_wave * smoothstep(0.45, 0.8, wave) + 0.4 * sick_surge;
			float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));
			vec3 toxic = lum < 0.5 ? mix(sick_dark.rgb, sick_mid.rgb, lum * 2.0) : mix(sick_mid.rgb, sick_light.rgb, lum * 2.0 - 1.0);
			c.rgb = mix(c.rgb, toxic, clamp(amt, 0.0, 0.9) * sick);
		}
		if (crack > 0.0 && lp.y > crack_top) {
			float e0 = crack_edge(floor(lp));
			float e1 = crack_edge(floor(lp) - vec2(1.0, 1.0));
			if (e0 < 0.075) {
				c.rgb = mix(c.rgb, vec3(0.05, 0.04, 0.1), 0.75 * crack);
			} else if (e1 < 0.075) {
				c.rgb = mix(c.rgb, vec3(0.8, 0.88, 1.0), 0.4 * crack);
			}
		}
		c.rgb *= tint.rgb;
		if (ash > 0.0) {
			vec2 ap = floor(lp);
			float along = clamp((ash_foot - ap.y) / ash_height, 0.0, 1.0);
			float at = along + (hash(floor(ap / 2.0)) - 0.5) * 0.12 + sin(ap.x * 0.35) * 0.03;
			float front = ash * 1.42 - 0.12;
			float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));
			c.rgb = mix(c.rgb, vec3(lum * 0.75 + 0.05) * vec3(0.96, 0.92, 1.05), (1.0 - smoothstep(front, front + 0.45, at)) * ash_grey);
			if (at < front - 0.09) {
				c.a = 0.0;
			} else if (at < front - 0.055) {
				c.rgb = ash_hot.rgb;
			} else if (at < front - 0.02) {
				c.rgb = ash_mid.rgb;
			} else if (at < front + 0.02) {
				c.rgb = mix(c.rgb, ash_low.rgb, 0.8);
			}
		}
		c.rgb = mix(c.rgb, silhouette_color.rgb, silhouette);
		c.rgb = mix(c.rgb, flash_color.rgb, flash);
		COLOR = vec4(c.rgb, c.a * tint.a);
	}
}

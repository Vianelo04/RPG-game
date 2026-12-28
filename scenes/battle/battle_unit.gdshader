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
uniform float sick : hint_range(0.0, 1.0) = 0.0;
uniform float sick_surge : hint_range(0.0, 1.0) = 0.0;
uniform float sick_t = 0.0;

varying vec2 lp;

void vertex() {
	lp = VERTEX;
}

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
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
			float amt = 0.2 + 0.34 * smoothstep(0.45, 0.8, wave) + 0.4 * sick_surge;
			float lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));
			vec3 toxic = lum < 0.5 ? mix(vec3(0.03, 0.11, 0.08), vec3(0.36, 0.72, 0.2), lum * 2.0) : mix(vec3(0.36, 0.72, 0.2), vec3(0.93, 1.0, 0.68), lum * 2.0 - 1.0);
			c.rgb = mix(c.rgb, toxic, clamp(amt, 0.0, 0.9) * sick);
		}
		c.rgb *= tint.rgb;
		c.rgb = mix(c.rgb, silhouette_color.rgb, silhouette);
		c.rgb = mix(c.rgb, flash_color.rgb, flash);
		COLOR = vec4(c.rgb, c.a * tint.a);
	}
}

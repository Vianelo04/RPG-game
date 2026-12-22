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
		c.rgb *= tint.rgb;
		c.rgb = mix(c.rgb, silhouette_color.rgb, silhouette);
		c.rgb = mix(c.rgb, flash_color.rgb, flash);
		COLOR = vec4(c.rgb, c.a * tint.a);
	}
}

shader_type canvas_item;

uniform float t = 0.0;
uniform float shimmer = 1.0;
uniform float sky_line = 0.62;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec3 col = c.rgb;
	float sky = 1.0 - smoothstep(sky_line - 0.08, sky_line, UV.y);
	float green = clamp((col.g - max(col.r, col.b * 0.85)) * 3.0, 0.0, 1.0);
	float violet = clamp((col.b - col.g) * 2.0, 0.0, 1.0) * clamp((col.r - col.g * 0.7) * 3.0, 0.0, 1.0);
	float lum = dot(col, vec3(0.3, 0.59, 0.11));
	float aur = clamp(green + violet, 0.0, 1.0) * smoothstep(0.12, 0.35, lum) * sky;
	float w1 = sin(UV.x * 38.0 + t * 1.3 + sin(UV.y * 9.0 + t * 0.7) * 1.6);
	float w2 = sin(UV.x * 13.0 - t * 0.55 + UV.y * 5.0);
	float wave = 0.5 + 0.5 * (w1 * 0.6 + w2 * 0.4);
	float sweep = exp(-pow(fract(UV.x * 0.5 - t * 0.035) - 0.5, 2.0) * 60.0);
	vec3 tintc = mix(vec3(0.35, 1.0, 0.7), vec3(0.75, 0.5, 1.0), violet);
	col += tintc * aur * (wave * 0.22 + sweep * 0.25) * shimmer;
	col *= 1.0 + aur * (wave - 0.5) * 0.18 * shimmer;
	float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
	float star = smoothstep(0.62, 0.85, lum) * (1.0 - smoothstep(0.08, 0.2, sat)) * sky * (1.0 - aur);
	vec2 cell = floor(UV * vec2(320.0, 180.0));
	float h = hash(cell);
	float tw = 0.5 + 0.5 * sin(t * (2.0 + h * 4.0) + h * 50.0);
	col *= 1.0 + star * (tw - 0.45) * 0.9;
	COLOR = vec4(col, c.a);
}

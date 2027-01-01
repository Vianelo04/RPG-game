shader_type canvas_item;
render_mode unshaded, blend_add;

uniform sampler2D ruido : filter_linear, repeat_enable;
uniform vec2 area = vec2(4096.0);
uniform vec3 cor : source_color;
uniform float forca = 0.3;
uniform int tipo = 0;

void fragment() {
	vec2 p = UV * area;
	float t = TIME;
	float a = 0.0;
	if (tipo == 0) {
		float n = texture(ruido, p / vec2(1900.0, 1100.0) + vec2(t * 0.006, t * 0.001)).r;
		float q = texture(ruido, p / vec2(1100.0, 760.0) - vec2(t * 0.009, 0.0)).r;
		a = smoothstep(0.42, 0.78, n * 0.6 + q * 0.4);
		a = floor(a * 7.0) / 7.0;
	} else if (tipo == 1) {
		float n = texture(ruido, p / 2600.0 + vec2(t * 0.007, t * 0.004)).r;
		float q = texture(ruido, p / 1000.0 + vec2(t * 0.009, t * 0.005)).r;
		a = smoothstep(0.5, 0.57, n * 0.75 + q * 0.25);
	} else {
		float x = p.x + p.y * 0.62;
		float n = texture(ruido, vec2(x / 1500.0 + t * 0.0025, 0.31)).r;
		float q = texture(ruido, vec2(x / 520.0 - t * 0.004, 0.77)).r;
		float s = texture(ruido, p / 1700.0 + vec2(0.0, t * 0.004)).r;
		a = smoothstep(0.52, 0.72, n * 0.55 + q * 0.45) * smoothstep(0.34, 0.62, s);
	}
	COLOR = vec4(cor, a * forca);
}

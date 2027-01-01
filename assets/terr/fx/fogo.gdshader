shader_type canvas_item;
render_mode unshaded;

uniform sampler2D ruido : filter_linear, repeat_enable;
uniform vec2 area = vec2(50.0);
uniform int tipo = 0;
uniform float semente = 0.0;

void fragment() {
	vec2 p = floor(UV * area / 2.0) * 2.0 + 1.0;
	vec2 u = vec2(p.x / area.x * 2.0 - 1.0, 1.0 - p.y / area.y);
	float t = TIME + semente;
	float n = texture(ruido, vec2((p.x + semente * 37.0) / 150.0, (p.y + t * 62.0) / 230.0)).r;
	float q = texture(ruido, vec2((p.x - semente * 11.0) / 80.0, (p.y + t * 96.0) / 150.0)).g;
	float h = n * 0.6 + q * 0.4;
	float v;
	float a = 1.0;
	if (tipo == 0) {
		v = 1.15 - u.y * 1.05 - abs(u.x) * 0.25 + (h - 0.5) * 1.3;
		float arco = max(0.0, u.y - 0.62) * 2.4;
		if (abs(u.x) > 1.0 - arco * arco) a = 0.0;
	} else {
		float x = u.x + sin(t * 6.0 + u.y * 4.0) * 0.22 * u.y;
		v = 1.25 - u.y * 1.05 - abs(x) * (0.9 + u.y * 1.5) + (h - 0.5) * 0.9;
		if (v < 0.34) a = 0.0;
	}
	vec3 c = v < 0.34 ? vec3(0.34, 0.07, 0.07) : v < 0.52 ? vec3(0.78, 0.2, 0.07) : v < 0.72 ? vec3(0.98, 0.46, 0.1) : v < 0.92 ? vec3(1.0, 0.76, 0.26) : vec3(1.0, 0.96, 0.7);
	COLOR = vec4(c, a);
}

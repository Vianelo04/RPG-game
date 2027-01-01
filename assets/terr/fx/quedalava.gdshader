shader_type canvas_item;
render_mode unshaded;

uniform sampler2D ruido : filter_linear, repeat_enable;
uniform vec2 area = vec2(100.0);
uniform vec3 c1 : source_color;
uniform vec3 c2 : source_color;
uniform vec3 c3 : source_color;
uniform vec3 c4 : source_color;
uniform float vel = 1.0;
uniform float semente = 0.0;

void fragment() {
	vec2 p = floor(UV * area / 2.0) * 2.0 + 1.0;
	float t = TIME * vel;
	float y = p.y / area.y;
	float cai = pow(y, 1.25) * area.y;
	float a = texture(ruido, vec2((p.x + semente) / 74.0, (cai - t * 150.0) / 620.0)).r;
	float b = texture(ruido, vec2((p.x + semente) / 40.0 + 0.3, (cai - t * 215.0) / 480.0)).r;
	float v = a * 0.6 + b * 0.4;
	float borda = min(p.x, area.x - p.x);
	float onda = 3.0 + (texture(ruido, vec2(semente / 90.0, (p.y - t * 90.0) / 190.0)).r - 0.4) * 9.0;
	vec3 c = v < 0.4 ? c1 : v < 0.52 ? c2 : v < 0.63 ? c3 : c4;
	if (borda < onda + 3.0) c = c4;
	float alfa = borda < onda ? 0.0 : 1.0;
	if (p.y < 7.0) c = c4;
	else if (p.y < 15.0) c = mix(c, c1, 0.4);
	float canto = max(0.0, 9.0 - borda);
	if (p.y < canto * canto * 0.14) alfa = 0.0;
	float base = area.y - p.y;
	float esp = texture(ruido, vec2((p.x + semente) / 96.0, t * 0.5)).r * 26.0 + 2.0;
	if (base < esp) c = mix(c4, vec3(1.0), 0.4);
	if (base < esp - 15.0) alfa = 0.0;
	COLOR = vec4(c, alfa);
}

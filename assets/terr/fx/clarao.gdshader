shader_type canvas_item;
render_mode blend_add, unshaded;

uniform sampler2D mascara : filter_linear, repeat_disable;
uniform sampler2D ruido : filter_linear, repeat_enable;
uniform vec2 area = vec2(4096.0);
uniform vec3 cor : source_color;
uniform float forca = 0.5;
uniform float ritmo = 1.0;

varying vec2 pos;

void vertex() {
	pos = VERTEX;
}

void fragment() {
	vec2 m = pos / area;
	vec3 k = texture(mascara, vec2(min(m.x * 0.5, 0.4985), m.y)).rgb;
	float g = k.g * k.g * (k.g * 0.6 + 0.4);
	float n = texture(ruido, m * area / 800.0 + vec2(TIME * 0.02, TIME * 0.03) * ritmo).r;
	float pulsa = 0.84 + 0.16 * sin(TIME * 1.3 * ritmo + m.x * 20.0 + m.y * 26.0);
	COLOR = vec4(cor * g * forca * pulsa * (0.7 + n * 0.6), 1.0);
}

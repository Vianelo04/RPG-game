shader_type canvas_item;

uniform sampler2D ruido : filter_linear, repeat_enable;
uniform sampler2D folhas : filter_nearest, repeat_enable;
varying vec2 pos;

void vertex() {
	pos = VERTEX;
}

void fragment() {
	vec2 p = floor(pos) + 0.5;
	float v = texture(ruido, p / 2200.0 + vec2(-TIME * 0.022, TIME * 0.006)).r;
	float a = texture(ruido, p / 300.0).g * 6.283;
	float forca = smoothstep(0.4, 0.75, v);
	vec2 o = vec2(sin(TIME * 1.5 + a), cos(TIME * 1.2 + a) * 0.5) * (0.8 + forca * 3.2);
	vec3 c = texture(folhas, (p + floor(o + 0.5)) / 2048.0).rgb;
	c *= 0.8 + forca * 0.3;
	COLOR = vec4(c, 1.0);
}

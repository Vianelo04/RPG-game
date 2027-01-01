shader_type canvas_item;

uniform float amp = 0.03;
uniform float vel = 1.4;
uniform float onda = 0.012;
uniform float respira = 0.0;
uniform float pulsa = 0.0;
uniform float boia = 0.0;

void vertex() {
	vec2 o = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xy;
	float f = TIME * vel + o.x * onda * 2.0 + o.y * onda * 0.7;
	float h = max(0.0, -VERTEX.y);
	float vento = sin(f) * 0.7 + sin(f * 0.43 + 1.3) * 0.5 + 0.25;
	VERTEX.x += h * amp * vento;
	VERTEX.y += h * respira * sin(f * 1.3);
	VERTEX.x *= 1.0 + respira * 0.8 * sin(f * 1.3 + 3.14159) * step(0.0001, respira);
	VERTEX.y += boia * sin(f);
}

void fragment() {
	vec4 c = COLOR;
	float l = max(c.r, max(c.g, c.b));
	c.rgb += c.rgb * pulsa * (0.5 + 0.5 * sin(TIME * 1.6 + floor(SCREEN_UV.x * 9.0))) * smoothstep(0.35, 0.9, l);
	COLOR = c;
}

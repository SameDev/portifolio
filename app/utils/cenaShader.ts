export const cenaVertice = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

export const cenaFragmento = `
precision highp float;
uniform vec2 uTela;
uniform float uTempo;
uniform float uDia;
uniform float uNasce;
uniform vec3 uQuadro;
uniform float uAnel[6];
uniform vec3 uCores[6];
uniform vec3 uGotas[4];

const float RAIO = 1.1;
const vec3 OLHO = vec3(0.0, 1.25, -6.0);
vec3 centro;

float acaso(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
}
float nuvem(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * ruido(p); p = p * 2.03 + 7.1; a *= 0.5; }
    return v;
}

vec3 noite(vec3 d) {
    float h = max(d.y, 0.0);
    vec3 c = mix(vec3(0.008, 0.035, 0.1), vec3(0.002, 0.005, 0.013), smoothstep(0.0, 0.45, h));
    c += vec3(0.03, 0.2, 0.55) * exp(-h * 11.0) * 0.6;
    for (int i = 0; i < 4; i++) {
        float k = float(i);
        float y = d.y - (0.03 + 0.1 * k) - d.x * (0.42 - 0.06 * k) - 0.05 * sin(d.x * 2.2 + uTempo * 0.12 + k * 1.7);
        float faixa = y > 0.0 ? exp(-y * 70.0) : exp(y * (7.0 + 2.0 * k));
        c += vec3(0.05, 0.3, 0.85) * faixa * (0.34 - 0.055 * k) * smoothstep(-0.02, 0.12, h);
    }
    return c;
}

vec3 dia(vec3 d) {
    float h = max(d.y, 0.0);
    vec3 c = mix(vec3(0.66, 0.89, 0.98), vec3(0.05, 0.36, 0.82), smoothstep(0.0, 0.62, h));
    vec2 p = d.xz / (h + 0.16) * 0.55;
    float n = nuvem(p + vec2(uTempo * 0.012, 0.0));
    float m = smoothstep(0.47, 0.78, n) * smoothstep(0.03, 0.2, h);
    c = mix(c, mix(vec3(0.78, 0.88, 0.96), vec3(1.0), smoothstep(0.5, 0.8, n)), m * 0.94);
    vec3 sol = normalize(vec3(-0.55, 0.62, 0.7));
    c += vec3(1.0, 0.93, 0.75) * pow(max(dot(d, sol), 0.0), 60.0) * 0.55;
    float a = d.x / max(d.z, 0.25);
    float morro = 0.05 + 0.034 * sin(a * 2.6 + 0.6) + 0.016 * sin(a * 6.1 + 2.0);
    float grama = nuvem(vec2(a * 34.0, d.y * 260.0));
    vec3 verde = mix(vec3(0.16, 0.42, 0.05), vec3(0.5, 0.8, 0.2), smoothstep(0.0, morro + 0.01, d.y) * 0.75 + grama * 0.3 - 0.1);
    if (d.z > 0.0) c = mix(c, verde, smoothstep(morro + 0.0025, morro - 0.0025, d.y));
    return c;
}

vec3 ceu(vec3 d) {
    if (uDia <= 0.001) return noite(d);
    if (uDia >= 0.999) return dia(d);
    return mix(noite(d), dia(d), uDia);
}

vec3 anel(vec3 o, vec3 d) {
    float t = (centro.z - o.z) / d.z;
    if (t < 0.0) return vec3(0.0);
    vec3 p = o + d * t;
    if (p.y < 0.0) return vec3(0.0);
    vec2 q = p.xy - centro.xy;
    float r = abs(length(q) - 1.42);
    float volta = (atan(q.x, q.y) / 6.2831853 + 1.0);
    float parte = fract(volta) * 6.0;
    int n = int(floor(parte));
    float borda = min(fract(parte), 1.0 - fract(parte));
    float corte = smoothstep(0.035, 0.06, borda);
    float aceso = 0.0;
    vec3 cor = vec3(0.0);
    for (int i = 0; i < 6; i++) if (i == n) { aceso = uAnel[i]; cor = uCores[i]; }
    float fio = smoothstep(0.034, 0.016, r) * corte;
    float halo = exp(-r * 13.0) * 0.32 * corte;
    vec3 apagado = mix(vec3(0.05, 0.1, 0.18), vec3(0.75, 0.88, 0.97), uDia);
    return fio * mix(apagado, cor * 1.25 + 0.35, aceso) + halo * cor * aceso * (1.0 - 0.55 * uDia);
}

vec2 esfera(vec3 o, vec3 d) {
    vec3 oc = o - centro;
    float b = dot(oc, d), c = dot(oc, oc) - RAIO * RAIO, h = b * b - c;
    if (h < 0.0) return vec2(-1.0);
    h = sqrt(h);
    return vec2(-b - h, -b + h);
}

vec3 ondas(vec2 p, float longe) {
    float t = uTempo;
    vec2 g = vec2(0.0);
    g += 0.030 * vec2(1.0, 0.4) * cos(dot(p, vec2(1.7, 0.7)) + t * 0.8);
    g += 0.024 * vec2(-0.5, 1.0) * cos(dot(p, vec2(-1.1, 2.3)) + t * 1.05);
    g += 0.05 * (vec2(ruido(p * 2.6 + t * 0.35), ruido(p * 2.6 - t * 0.3 + 40.0)) - 0.5);
    g *= mix(1.0, 0.25, longe);
    for (int i = 0; i < 4; i++) {
        float idade = uTempo - uGotas[i].z;
        if (idade > 0.0 && idade < 4.0) {
            vec2 v = p - uGotas[i].xy;
            float r = length(v) + 0.001;
            float frente = r - idade * 1.5;
            g += v / r * sin(frente * 11.0) * exp(-frente * frente * 5.0) * exp(-idade * 1.1) * 0.32;
        }
    }
    vec2 b = p - centro.xz;
    float rb = length(b) + 0.001;
    g += b / rb * 0.035 * sin(rb * 9.0 - t * 2.4) * exp(-rb * 0.75);
    return normalize(vec3(-g.x, 1.0, -g.y));
}

vec3 aguaSimples(vec3 o, vec3 d) {
    float f = 0.04 + 0.96 * pow(1.0 - max(-d.y, 0.0), 5.0);
    vec3 fundo = mix(vec3(0.002, 0.012, 0.03), vec3(0.0, 0.4, 0.55), uDia);
    return mix(fundo, ceu(vec3(d.x, -d.y, d.z)), f);
}

vec3 mundo(vec3 o, vec3 d) { return d.y > 0.0 ? ceu(d) : aguaSimples(o, d); }

vec3 vidro(vec3 o, vec3 d, float t) {
    vec3 p = o + d * t, n = (p - centro) / RAIO;
    float f = 0.05 + 0.95 * pow(1.0 - max(dot(-d, n), 0.0), 4.0);
    vec3 r = reflect(d, n);
    vec3 e = refract(d, n, 1.0 / 1.32);
    vec3 s = p + e * (-2.0 * dot(e, n)) * RAIO;
    vec3 fora = refract(e, -(s - centro) / RAIO, 1.32);
    if (dot(fora, fora) < 0.01) fora = reflect(e, -(s - centro) / RAIO);
    vec3 dentro = mundo(s, fora);
    vec3 tinta = mix(vec3(0.3, 0.62, 1.0), vec3(0.78, 0.97, 1.0), uDia);
    vec3 c = mix(dentro * tinta * mix(1.25, 1.0, uDia), mundo(p, r), f);
    c += mix(vec3(0.02, 0.14, 0.42), vec3(0.0, 0.16, 0.22), uDia) * pow(1.0 - abs(dot(d, n)), 2.0);
    float luzBaixo = pow(max(-n.y, 0.0), 2.2) * (1.0 - f);
    c += mix(vec3(0.04, 0.4, 1.0), vec3(0.45, 1.0, 0.85), uDia) * luzBaixo * mix(0.55, 0.45, uDia);
    vec2 q = vec2(n.x / 0.74, (n.y - 0.5) / 0.4);
    float brilho = smoothstep(1.0, 0.93, length(q)) * smoothstep(0.02, 0.85, n.y) * step(n.z, 0.0);
    c += brilho * mix(vec3(0.07, 0.17, 0.3), vec3(0.42), uDia);
    float ponto = pow(max(dot(n, normalize(vec3(-0.45, 0.72, -0.7))), 0.0), 220.0);
    return c + ponto * 1.3;
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uTela) / uTela.y * uQuadro.z;
    vec3 d = normalize(vec3(uv.x, uv.y - uQuadro.y, 1.7));
    centro = vec3(uQuadro.x * 6.0 / 1.7, mix(-1.7, 1.42, uNasce) + 0.045 * sin(uTempo * 0.9), 0.0);

    vec3 c;
    vec2 e = esfera(OLHO, d);
    float agua = d.y < 0.0 ? -OLHO.y / d.y : 1e5;
    if (e.x > 0.0 && e.x < agua) {
        c = vidro(OLHO, d, e.x);
    } else if (agua < 1e4) {
        vec3 p = OLHO + d * agua;
        float longe = smoothstep(5.0, 40.0, agua);
        vec3 n = ondas(p.xz, longe);
        vec3 r = reflect(d, n);
        r.y = abs(r.y);
        float f = 0.03 + 0.97 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
        vec3 v = p + vec3(0.0, 0.002, 0.0);
        vec2 er = esfera(v, r);
        vec3 refl = er.x > 0.0 ? vidro(v, r, er.x) : ceu(r) + anel(v, r);
        vec3 fundo = mix(vec3(0.001, 0.008, 0.022), mix(vec3(0.0, 0.5, 0.62), vec3(0.0, 0.25, 0.5), longe), uDia);
        float malha = ruido(p.xz * 2.4 + uTempo * 0.25) * ruido(p.xz * 3.1 - uTempo * 0.2);
        fundo += uDia * (1.0 - longe) * vec3(0.3, 0.5, 0.42) * smoothstep(0.28, 0.62, malha) * 0.5;
        c = mix(fundo, refl, clamp(f * 1.35 + 0.1, 0.0, 1.0));
        c = mix(c, ceu(normalize(vec3(d.x, 0.02, d.z))), smoothstep(30.0, 140.0, agua) * 0.6);
    } else {
        c = ceu(d);
    }
    if (e.x < 0.0 || d.y > 0.0) {
        if (e.x < 0.0) c += anel(OLHO, d);
    }
    c = mix(c / (1.0 + c * 0.28), c, uDia);
    c = pow(max(c, 0.0), vec3(mix(0.62, 0.94, uDia)));
    c += (acaso(gl_FragCoord.xy + fract(uTempo)) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
}
`;

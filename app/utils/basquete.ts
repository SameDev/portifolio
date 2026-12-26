export interface Ponto {
    x: number;
    y: number;
}

export interface Bola extends Ponto {
    vx: number;
    vy: number;
    tocou: boolean;
}

export const RAIO_DA_BOLA = 0.115;
export const RAIO_DO_ARO = 0.235;
export const TABELA = { distancia: RAIO_DO_ARO + 0.08, base: -0.06, topo: 0.6 };
export const CHANCES = 3;

const GRAVIDADE = 5;
const ANGULO = 0.94;

export const forcaDe = (segundos: number, cestas: number) => {
    const ciclo = Math.max(0.7, 1.4 - cestas * 0.07);
    const fase = (segundos / ciclo) % 2;
    return fase <= 1 ? fase : 2 - fase;
};

export const arremessar = (mao: Ponto, forca: number): Bola => {
    const velocidade = 1.9 + forca * 2.6;
    return {
        ...mao,
        vx: Math.cos(ANGULO) * velocidade,
        vy: Math.sin(ANGULO) * velocidade,
        tocou: false,
    };
};

export const preverArco = (mao: Ponto, forca: number): Ponto[] => {
    const { vx, vy } = arremessar(mao, forca);
    return Array.from({ length: 7 }, (_, i) => {
        const t = 0.09 + i * 0.075;
        return { x: mao.x + vx * t, y: mao.y + vy * t - (GRAVIDADE * t * t) / 2 };
    });
};

const rebater = (bola: Bola, nx: number, ny: number): Bola => {
    const entrada = bola.vx * nx + bola.vy * ny;
    if (entrada >= 0) return bola;
    return { ...bola, vx: bola.vx - 1.5 * entrada * nx, vy: bola.vy - 1.5 * entrada * ny, tocou: true };
};

const avancar = (antes: Bola, aro: Ponto, passo: number) => {
    let bola: Bola = {
        ...antes,
        x: antes.x + antes.vx * passo,
        y: antes.y + antes.vy * passo,
        vy: antes.vy - GRAVIDADE * passo,
    };
    [-RAIO_DO_ARO, RAIO_DO_ARO].forEach((lado) => {
        const dx = bola.x - aro.x - lado;
        const dy = bola.y - aro.y;
        const distancia = Math.hypot(dx, dy);
        if (distancia > 0 && distancia < RAIO_DA_BOLA) bola = rebater(bola, dx / distancia, dy / distancia);
    });
    const naAltura = bola.y > aro.y + TABELA.base && bola.y < aro.y + TABELA.topo;
    const face = aro.x + TABELA.distancia - RAIO_DA_BOLA;
    if (naAltura && antes.x <= face && bola.x > face) bola = { ...rebater(bola, -1, 0), x: face };
    const cesta = antes.y >= aro.y && bola.y < aro.y && Math.abs(bola.x - aro.x) < RAIO_DO_ARO - 0.04;
    if (cesta) bola = { ...bola, vx: bola.vx * 0.25, vy: bola.vy * 0.6 };
    return { bola, cesta };
};

export const moverBola = (inicio: Bola, aro: Ponto, passo: number) => {
    const partes = 4;
    let bola = inicio;
    let cesta = false;
    for (let i = 0; i < partes; i++) {
        const proximo = avancar(bola, aro, passo / partes);
        bola = proximo.bola;
        cesta ||= proximo.cesta;
    }
    return { bola, cesta };
};

export const pontosDaCesta = (bola: Bola) => (bola.tocou ? 2 : 3);

export const novoAro = (inicio: number, fim: number, sorte: () => number = Math.random): Ponto => ({
    x: inicio + (fim - inicio) * sorte(),
    y: 1.3 + 0.65 * sorte(),
});

export const balancarAro = (aro: Ponto, cestas: number, tempo: number): Ponto =>
    cestas < 6 ? aro : { x: aro.x, y: aro.y + Math.min(0.3, (cestas - 5) * 0.05) * Math.sin(tempo * 1.3) };

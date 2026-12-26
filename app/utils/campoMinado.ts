export const LADO = 9;
export const MINAS = 10;

export interface Casa {
    mina: boolean;
    aberta: boolean;
    bandeira: boolean;
    perto: number;
}

export const campoVazio = (): Casa[] =>
    Array.from({ length: LADO * LADO }, () => ({ mina: false, aberta: false, bandeira: false, perto: 0 }));

export const vizinhas = (indice: number) => {
    const linha = Math.floor(indice / LADO);
    const coluna = indice % LADO;
    return [-1, 0, 1].flatMap((dl) =>
        [-1, 0, 1].flatMap((dc) => {
            const l = linha + dl;
            const c = coluna + dc;
            const fora = l < 0 || c < 0 || l >= LADO || c >= LADO || (dl === 0 && dc === 0);
            return fora ? [] : [l * LADO + c];
        }),
    );
};

export const plantar = (campo: Casa[], primeira: number, sorte: () => number = Math.random): Casa[] => {
    const seguras = new Set([primeira, ...vizinhas(primeira)]);
    const livres = campo.map((_, i) => i).filter((i) => !seguras.has(i));
    const minas = new Set<number>();
    while (minas.size < MINAS && livres.length) {
        const [escolhida] = livres.splice(Math.floor(sorte() * livres.length), 1);
        if (escolhida !== undefined) minas.add(escolhida);
    }
    return campo.map((casa, i) => ({
        ...casa,
        mina: minas.has(i),
        perto: vizinhas(i).filter((v) => minas.has(v)).length,
    }));
};

export const abrirCasas = (campo: Casa[], inicio: number): Casa[] => {
    const novo = campo.map((casa) => ({ ...casa }));
    const fila = [inicio];
    while (fila.length) {
        const indice = fila.pop() ?? 0;
        const casa = novo[indice];
        if (!casa || casa.aberta || casa.bandeira) continue;
        casa.aberta = true;
        if (!casa.mina && casa.perto === 0) fila.push(...vizinhas(indice));
    }
    return novo;
};

export const venceu = (campo: Casa[]) => campo.every(({ mina, aberta }) => mina || aberta);

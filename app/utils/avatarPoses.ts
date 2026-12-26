type Giro = [x: number, y: number, z: number];

export interface Pose {
    ossos: Record<string, Giro>;
    altura: number;
    lado: number;
}

export type Acao = "entrada" | "aceno" | "danca" | "comemora" | "mergulho";

export const duracoes: Record<Acao, number> = { entrada: 1.25, aceno: 2.7, danca: 5.2, comemora: 2.3, mergulho: 2.3 };

const COXA = 0.318;
const PERNA = 0.62;
const QUEDA = 0.5;
const SALTO = 0.34;

const limitar = (valor: number) => Math.min(1, Math.max(0, valor));
export const suavizar = (valor: number) => limitar(valor) ** 2 * (3 - 2 * limitar(valor));

const dedos = (forca: number) =>
    Object.fromEntries(
        ["Index", "Middle", "Ring", "Little"].flatMap((dedo): [string, Giro][] => [
            [`Left${dedo}Proximal`, [0, 0, -0.24 * forca]],
            [`Left${dedo}Intermediate`, [0, 0, -0.36 * forca]],
            [`Left${dedo}Distal`, [0, 0, -0.26 * forca]],
            [`Right${dedo}Distal`, [0, 0, 0.26 * forca]],
            [`Right${dedo}Proximal`, [0, 0, 0.24 * forca]],
            [`Right${dedo}Intermediate`, [0, 0, 0.36 * forca]],
        ]),
    );

const pernas = (lado: number, agacha: number): Record<string, Giro> => {
    const inclina = -lado / PERNA;
    return {
        LeftUpperLeg: [-agacha, 0, inclina + 0.05],
        RightUpperLeg: [-agacha, 0, inclina - 0.05],
        LeftLowerLeg: [agacha * 2, 0, 0],
        RightLowerLeg: [agacha * 2, 0, 0],
        LeftFoot: [-agacha, 0.18, -inclina - 0.05],
        RightFoot: [-agacha, -0.18, -inclina + 0.05],
    };
};

const descer = (agacha: number) => -2 * COXA * (1 - Math.cos(agacha));

const parado = (t: number): Pose => {
    const respira = Math.sin(t * 1.9);
    const lado = 0.024 * Math.sin(t * 0.62);
    return {
        altura: descer(0.05),
        lado,
        ossos: {
            ...dedos(1),
            ...pernas(lado, 0.05),
            Spine: [0.02, 0.05 * Math.sin(t * 0.31), -lado * 1.3],
            Chest: [-0.02 + 0.018 * respira, 0, -lado * 0.8],
            LeftShoulder: [0, 0, 0.02 * respira],
            RightShoulder: [0, 0, -0.02 * respira],
            LeftUpperArm: [0.1, -0.12, -1.26 + 0.03 * respira],
            RightUpperArm: [0.1, 0.12, 1.26 - 0.03 * respira],
            LeftLowerArm: [0, -0.26 - 0.03 * respira, 0],
            RightLowerArm: [0, 0.26 + 0.03 * respira, 0],
        },
    };
};

const poses: Record<Acao, (s: number, base: Pose) => Pose> = {
    entrada: (s, base) => {
        const voando = 1 - suavizar((s - QUEDA) / 0.12);
        const impacto = s < QUEDA ? 0 : Math.sin(limitar((s - QUEDA) / 0.62) ** 0.55 * Math.PI) * 0.72;
        const agacha = 0.05 + impacto + voando * 0.2;
        return {
            lado: 0,
            altura: s < QUEDA ? 2.6 * (1 - (s / QUEDA) ** 2) : descer(agacha),
            ossos: {
                ...base.ossos,
                ...pernas(0, agacha),
                Spine: [impacto * 0.55, 0, 0],
                LeftUpperArm: [0.1, -0.3 * impacto, -1.26 + voando * 1.7 + impacto * 0.75],
                RightUpperArm: [0.1, 0.3 * impacto, 1.26 - voando * 1.7 - impacto * 0.75],
            },
        };
    },
    aceno: (s, base) => ({
        ...base,
        ossos: {
            ...base.ossos,
            ...Object.fromEntries(Object.entries(dedos(0.2)).filter(([nome]) => nome.startsWith("Right"))),
            Chest: [-0.02, 0, -0.07],
            RightShoulder: [0, 0, -0.16],
            RightUpperArm: [-0.5, 0.25, -0.28],
            RightLowerArm: [-0.95, 0, -1.02 + 0.36 * Math.sin(s * 11)],
            RightHand: [0, 0, 0.2 * Math.sin(s * 11 - 0.7)],
        },
    }),
    danca: (s, base) => {
        const batida = s * Math.PI * 2;
        const lado = 0.075 * Math.sin(batida);
        const agacha = 0.24 + 0.12 * Math.cos(batida * 2);
        const esquerda = 0.5 + 0.5 * Math.sin(batida);
        const direita = 1 - esquerda;
        return {
            lado,
            altura: descer(agacha),
            ossos: {
                ...base.ossos,
                ...dedos(4.4),
                ...pernas(lado, agacha),
                Spine: [0.08, 0.2 * Math.sin(batida), -lado * 1.5],
                Chest: [0, 0.12 * Math.sin(batida), -lado * 1.8],
                Head: [0.08 * Math.cos(batida * 2), 0, lado * 1.4],
                LeftUpperArm: [0, -0.1 - esquerda * 0.5, -0.82],
                RightUpperArm: [0, 0.1 + direita * 0.5, 0.82],
                LeftLowerArm: [0, -1.75 - esquerda * 0.45, 0.2],
                RightLowerArm: [0, 1.75 + direita * 0.45, -0.2],
            },
        };
    },
    mergulho: (s, base) => {
        const voo = Math.max(0, s - SALTO);
        const preparo = s < SALTO ? Math.sin((s / SALTO) * Math.PI) * 0.6 : 0;
        const bracos = suavizar(s / 0.4);
        return {
            lado: 0,
            altura: s < SALTO ? descer(preparo) : Math.max(-2.4, 2.45 * voo - 4.54 * voo * voo),
            ossos: {
                ...base.ossos,
                ...pernas(0, preparo),
                LeftUpperArm: [0, -0.2, -1.2 + 2.45 * bracos],
                RightUpperArm: [0, 0.2, 1.2 - 2.45 * bracos],
                LeftLowerArm: [0, -0.2, 0.2],
                RightLowerArm: [0, 0.2, -0.2],
            },
        };
    },
    comemora: (s, base) => {
        const ciclo = (s % 0.92) / 0.92;
        const pulando = s < 1.84;
        const voo = pulando ? limitar((ciclo - 0.3) / 0.5) : 0;
        const noAr = Math.sin(voo * Math.PI);
        const agacha = 0.05 + (pulando ? 0.52 * Math.sin(limitar(ciclo / 0.3) * Math.PI) + 0.4 * noAr : 0);
        const sobe = pulando ? suavizar(ciclo / 0.36) : 1;
        return {
            lado: 0,
            altura: descer(agacha) * (1 - noAr) + 0.3 * noAr,
            ossos: {
                ...base.ossos,
                ...dedos(4.4),
                ...pernas(0, agacha),
                Chest: [-0.1 * sobe, 0, 0],
                Head: [-0.12 * sobe, 0, 0],
                LeftShoulder: [0, 0, 0.2 * sobe],
                RightShoulder: [0, 0, -0.2 * sobe],
                LeftUpperArm: [0, -0.2, -0.5 + 1.35 * sobe],
                RightUpperArm: [0, 0.2, 0.5 - 1.35 * sobe],
                LeftLowerArm: [-1.1, -0.35, 0.4],
                RightLowerArm: [-1.1, 0.35, -0.4],
            },
        };
    },
};

export const segurarBola = (pose: Pose, carga: number, solto: number): Pose => {
    const agacha = 0.08 + carga * 0.42 * (1 - solto);
    const estica = solto;
    return {
        lado: 0,
        altura: descer(agacha) + 0.12 * Math.sin(Math.min(1, solto) * Math.PI),
        ossos: {
            ...pose.ossos,
            ...dedos(0.6),
            ...pernas(0, agacha),
            Spine: [0.04 - carga * 0.06, 0, 0],
            Chest: [-0.06, 0, 0],
            LeftUpperArm: [0, -1.05 - 0.3 * estica, 0.5 + 0.55 * estica],
            RightUpperArm: [0, 1.05 + 0.3 * estica, -0.5 - 0.55 * estica],
            LeftLowerArm: [0, -0.35 * (1 - estica), 1.25 * (1 - estica) + 0.1],
            RightLowerArm: [0, 0.35 * (1 - estica), -1.25 * (1 - estica) - 0.1],
        },
    };
};

export const tocaAgua = (acao: Acao) =>
    acao === "entrada" ? [QUEDA] : acao === "comemora" ? [0.74, 1.66] : acao === "mergulho" ? [0.88] : [];

const misturarPoses = (de: Pose, ate: Pose, peso: number): Pose => {
    const misturar = (a: number, b: number) => a + (b - a) * peso;
    const nomes = new Set([...Object.keys(de.ossos), ...Object.keys(ate.ossos)]);
    return {
        lado: misturar(de.lado, ate.lado),
        altura: misturar(de.altura, ate.altura),
        ossos: Object.fromEntries(
            [...nomes].map((nome): [string, Giro] => {
                const [ax, ay, az] = de.ossos[nome] ?? [0, 0, 0];
                const [bx, by, bz] = ate.ossos[nome] ?? [0, 0, 0];
                return [nome, [misturar(ax, bx), misturar(ay, by), misturar(az, bz)]];
            }),
        ),
    };
};

export const posar = (t: number, acao: Acao | null, s: number): Pose => {
    const base = parado(t);
    if (!acao) return base;
    const entra = acao === "entrada" ? 1 : suavizar(s / 0.32);
    const peso = acao === "mergulho" ? entra : entra * suavizar((duracoes[acao] - s) / 0.38);
    return misturarPoses(base, poses[acao](s, base), peso);
};

export const adormecer = (pose: Pose, t: number, sono: number): Pose => {
    if (sono <= 0) return pose;
    const respira = Math.sin(t * 1.15);
    const coxa = 2.27 * sono;
    const sentado = misturarPoses(
        pose,
        {
            lado: 0,
            altura: 0,
            ossos: {
                ...dedos(1.4),
                Spine: [0.2 + 0.02 * respira, 0, -0.05],
                Chest: [0.1 + 0.03 * respira, 0, -0.06],
                Head: [0.02 + 0.05 * respira, 0.12, -0.36],
                LeftUpperArm: [0, -1.15, -0.5],
                RightUpperArm: [0, 1.15, 0.5],
                LeftLowerArm: [0, -1.05, 0],
                RightLowerArm: [0, 1.05, 0],
            },
        },
        sono,
    );
    return {
        lado: sentado.lado,
        altura: pose.altura * (1 - sono) - COXA * (1 - Math.cos(coxa)),
        ossos: {
            ...sentado.ossos,
            LeftUpperLeg: [-coxa, 0, 0.05],
            RightUpperLeg: [-coxa, 0, -0.05],
            LeftLowerLeg: [coxa, 0, 0],
            RightLowerLeg: [coxa, 0, 0],
            LeftFoot: [0, 0.18, -0.05],
            RightFoot: [0, -0.18, 0.05],
        },
    };
};

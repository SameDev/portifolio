const nomes = [
    "virar",
    "ampliar",
    "restaurar",
    "clique",
    "passo",
    "feito",
    "espera",
    "negado",
    "ligar",
] as const;

export type NomeSom = (typeof nomes)[number];

const CHAVE = "som";
const VOLUME = 0.32;

let contexto: AudioContext | null = null;
let saida: GainNode | null = null;
const faixas = new Map<NomeSom, Promise<AudioBuffer>>();

const abrirContexto = () => {
    if (!contexto) {
        contexto = new AudioContext();
        saida = contexto.createGain();
        saida.gain.value = VOLUME;
        saida.connect(contexto.destination);
    }
    if (contexto.state === "suspended") void contexto.resume();
    return contexto;
};

const carregar = (nome: NomeSom, ctx: AudioContext) => {
    let faixa = faixas.get(nome);
    if (!faixa) {
        faixa = fetch(`/sons/${nome}.mp3`)
            .then((resposta) => resposta.arrayBuffer())
            .then((dados) => ctx.decodeAudioData(dados));
        faixa.catch(() => faixas.delete(nome));
        faixas.set(nome, faixa);
    }
    return faixa;
};

export const isNomeSom = (valor: string | undefined): valor is NomeSom =>
    nomes.some((nome) => nome === valor);

export const useSom = () => {
    const ligado = useState("som-ligado", () => true);

    const preparar = () => {
        if (!ligado.value) return;
        const ctx = abrirContexto();
        nomes.forEach((nome) => void carregar(nome, ctx).catch(() => undefined));
    };

    const tocar = async (nome: NomeSom, velocidade = 1) => {
        if (!ligado.value || !navigator.userActivation?.hasBeenActive) return;
        const pedido = performance.now();
        const ctx = abrirContexto();
        try {
            const faixa = await carregar(nome, ctx);
            if (!saida || performance.now() - pedido > 400) return;
            const fonte = ctx.createBufferSource();
            fonte.buffer = faixa;
            fonte.playbackRate.value = velocidade;
            fonte.connect(saida);
            fonte.start();
        } catch {
            return;
        }
    };

    const notas = (sequencia: { hz: number; em: number; dura: number; volume: number }[]) => {
        if (!ligado.value || !navigator.userActivation?.hasBeenActive) return;
        const ctx = abrirContexto();
        const inicio = ctx.currentTime + 0.03;
        sequencia.forEach(({ hz, em, dura, volume }) => {
            const ganho = ctx.createGain();
            const comeca = inicio + em;
            ganho.gain.setValueAtTime(0.0001, comeca);
            ganho.gain.exponentialRampToValueAtTime(volume, comeca + Math.min(0.4, dura * 0.12));
            ganho.gain.exponentialRampToValueAtTime(0.0001, comeca + dura);
            if (saida) ganho.connect(saida);
            [1, 2.01].forEach((parcial, ordem) => {
                const onda = ctx.createOscillator();
                const peso = ctx.createGain();
                onda.frequency.value = hz * parcial;
                peso.gain.value = ordem ? 0.22 : 1;
                onda.connect(peso).connect(ganho);
                onda.start(comeca);
                onda.stop(comeca + dura + 0.05);
            });
        });
    };

    const tocarAbertura = () =>
        notas([
            { hz: 73.42, em: 0, dura: 3.2, volume: 0.5 },
            { hz: 110, em: 0.25, dura: 2.9, volume: 0.34 },
            { hz: 293.66, em: 0.7, dura: 2, volume: 0.24 },
            { hz: 440, em: 1, dura: 1.9, volume: 0.22 },
            { hz: 659.25, em: 1.35, dura: 2.1, volume: 0.2 },
        ]);

    const tocarConquista = () =>
        notas([
            { hz: 587.33, em: 0, dura: 0.55, volume: 0.3 },
            { hz: 880, em: 0.13, dura: 1.1, volume: 0.32 },
        ]);

    const lerPreferencia = () => {
        try {
            ligado.value = localStorage.getItem(CHAVE) !== "desligado";
        } catch {
            ligado.value = true;
        }
    };

    const alternar = () => {
        ligado.value = !ligado.value;
        try {
            localStorage.setItem(CHAVE, ligado.value ? "ligado" : "desligado");
        } catch {
            return;
        } finally {
            if (ligado.value) void tocar("ligar");
        }
    };

    return { ligado, preparar, tocar, tocarAbertura, tocarConquista, alternar, lerPreferencia };
};

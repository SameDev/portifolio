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

    return { ligado, preparar, tocar, alternar, lerPreferencia };
};

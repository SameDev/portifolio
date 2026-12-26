<script setup lang="ts">
const props = defineProps<{ rodando: boolean; calmo: boolean; claro: boolean; festa: number }>();
const emit = defineEmits<{ pisar: [x: number, y: number]; cumprimento: []; cansou: [] }>();

const tela = ref<HTMLCanvasElement | null>(null);
const pronto = ref(false);
const denovo = ref<HTMLButtonElement | null>(null);
const fase = ref<"fora" | "jogando" | "fim">("fora");
const pontos = ref(0);
const chances = ref(CHANCES);
const ganho = ref("");
const recordeNovo = ref(false);
const dormindo = ref(false);
const { tocar } = useSom();
const { desbloquear } = useConquistas();
const { recordes, registrar } = useRecordes();

let avatar: Awaited<ReturnType<typeof import("~/utils/avatarCena")["criarAvatar"]>> | undefined;
let observador: ResizeObserver | undefined;
let quadro = 0;
let espera = 0;
let desmontado = false;
let chegou = false;

let anterior = 0;
let tempo = 0;
let acao: Acao | null = null;
let inicio = 0;
let toques: number[] = [];
const fila: Acao[] = [];
const olhar = { x: 0, y: 0 };
const alvo = { x: 0, y: 0 };
let ultimoMouse = -100;
let proximaOlhada = 6;
let proximaPiscada = 2;
let cumprimentos = 0;
let sono = 0;
let cochilo = 0;
let dormiuEm = 0;
let insistencia: number[] = [];
let cabecaAlvo = 1;
let cabeca = 1;
let quadra: Quadra | null = null;
let voo: Bola | null = null;
let aroBase: Ponto = { x: 1, y: 1.6 };
let limites = { inicio: 0.4, fim: 1.5 };
let cestas = 0;
let acertou = false;
let carregando = -1;
let soltou = -1;
let volta = 0;

const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const comecar = (nova: Acao) => {
    acao = nova;
    inicio = tempo;
    toques = tocaAgua(nova);
};

const pedir = (nova: Acao) => {
    if (!acao) comecar(nova);
    else if (fila.length < 2 && fila.at(-1) !== nova) fila.push(nova);
};

const pisar = (x = quadra?.pessoa ?? 0) => {
    const area = tela.value?.getBoundingClientRect();
    const ponto = avatar?.naAgua(x);
    if (area && ponto) emit("pisar", area.left + ponto.x, area.top + ponto.y);
};

const terminarJogo = () => {
    fase.value = "fim";
    carregando = -1;
    recordeNovo.value = registrar("basquete", pontos.value);
    if (pontos.value) pedir("comemora");
    setTimeout(() => denovo.value?.focus({ preventScroll: true }), 700);
};

const sairDoJogo = async () => {
    fase.value = "fora";
    quadra = null;
    voo = null;
    fila.length = 0;
    await nextTick();
    avatar?.entrarNaQuadra(false);
    if (!semMovimento()) comecar("entrada");
    alternar();
};

const jogar = async () => {
    if (!avatar || !chegou) return false;
    fase.value = "jogando";
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    await nextTick();
    const { meia } = avatar.entrarNaQuadra(true);
    const pessoa = -Math.min(1.2, meia - 0.48);
    limites = { inicio: pessoa + Math.min(1.6, meia * 0.95), fim: Math.min(1.55, meia - 0.46) };
    fila.length = 0;
    pontos.value = 0;
    chances.value = CHANCES;
    cestas = 0;
    recordeNovo.value = false;
    ganho.value = "";
    voo = null;
    carregando = -1;
    soltou = -1;
    aroBase = { x: limites.fim - 0.2, y: 1.55 };
    quadra = { pessoa, aro: aroBase, bola: null, mira: [], rede: 0 };
    comecar("entrada");
    alternar();
    return true;
};

const carregar = () => {
    if (fase.value !== "jogando" || voo || acao || carregando >= 0 || tempo < volta) return;
    carregando = tempo;
};

const soltar = () => {
    if (carregando < 0 || !avatar) return;
    const forca = forcaDe(tempo - carregando, cestas);
    carregando = -1;
    if (fase.value !== "jogando") return;
    voo = arremessar(avatar.bolaNaMao(), forca);
    soltou = tempo;
    acertou = false;
    void tocar("virar", 1.3);
};

const pontuar = (bola: Bola) => {
    const valor = pontosDaCesta(bola);
    acertou = true;
    cestas += 1;
    pontos.value += valor;
    ganho.value = valor === 3 ? "+3 limpa" : "+2";
    if (quadra) quadra.rede = 1;
    void tocar("feito", valor === 3 ? 1.2 : 1);
    if (pontos.value >= 30) desbloquear("cestinha");
};

const devolverBola = (x: number) => {
    pisar(x);
    voo = null;
    soltou = -1;
    volta = tempo + 0.25;
    if (acertou) {
        aroBase = novoAro(limites.inicio, limites.fim);
        return;
    }
    ganho.value = "";
    chances.value -= 1;
    void tocar("negado");
    if (chances.value <= 0) terminarJogo();
};

const andarJogo = (passo: number) => {
    if (!quadra) return;
    const ritmo = 1 - Math.exp(-passo * 5);
    const destino = voo ? quadra.aro : balancarAro(aroBase, cestas, tempo);
    quadra.aro = {
        x: quadra.aro.x + (destino.x - quadra.aro.x) * ritmo,
        y: quadra.aro.y + (destino.y - quadra.aro.y) * ritmo,
    };
    quadra.rede *= Math.exp(-passo * 4);
    quadra.mira = carregando >= 0 && avatar ? preverArco(avatar.bolaNaMao(), forcaDe(tempo - carregando, cestas)) : [];
    if (voo) {
        const { bola, cesta } = moverBola(voo, quadra.aro, passo);
        voo = bola;
        if (cesta && !acertou) pontuar(bola);
        if (bola.y < 0) devolverBola(bola.x);
    }
    quadra.bola = fase.value === "fim" ? { x: 0, y: -5 } : voo;
    alvo.x = 0;
    alvo.y = 0.1 - (voo ? voo.y : quadra.aro.y) * 0.12;
    ultimoMouse = tempo;
};

const poseDoJogo = (pose: Pose) => {
    if (!quadra || acao || fase.value !== "jogando") return pose;
    const solto = soltou < 0 ? 0 : suavizar((tempo - soltou) / 0.16);
    return segurarBola(pose, carregando < 0 ? 0 : forcaDe(tempo - carregando, cestas), solto);
};

const desenhar = (agora: number) => {
    quadro = requestAnimationFrame(desenhar);
    if ((props.calmo || dormindo.value) && agora - anterior < 30) return;
    const passo = Math.min((agora - anterior) / 1000, 0.05);
    anterior = agora;
    tempo += passo;

    if (acao) {
        const s = tempo - inicio;
        if (toques[0] !== undefined && s >= toques[0]) {
            toques.shift();
            pisar();
        }
        if (s >= duracoes[acao]) {
            const terminou = acao;
            acao = null;
            if (terminou === "mergulho") fila.unshift("entrada");
            const seguinte = fila.shift();
            if (seguinte) comecar(seguinte);
        }
    }
    andarJogo(passo);
    const deitar = dormindo.value && !acao && !quadra;
    sono = Math.min(1, Math.max(0, sono + (deitar ? passo / 1.8 : -passo / 0.7)));
    if (tempo - ultimoMouse > 5 && tempo > proximaOlhada) {
        alvo.x = (Math.random() - 0.5) * 0.9;
        alvo.y = (Math.random() - 0.4) * 0.25;
        proximaOlhada = tempo + 2.5 + Math.random() * 4;
    }
    if (tempo > proximaPiscada + 0.13) proximaPiscada = tempo + 1.8 + Math.random() * 3.6;
    const ritmo = 1 - Math.exp(-passo * 6);
    olhar.x += (alvo.x - olhar.x) * ritmo;
    olhar.y += (alvo.y - olhar.y) * ritmo;
    cabeca += (cabecaAlvo - cabeca) * (1 - Math.exp(-passo * 5));
    avatar?.pintar({
        pose: adormecer(poseDoJogo(posar(tempo, acao, tempo - inicio)), tempo, suavizar(sono)),
        olhar: { x: olhar.x * (1 - sono), y: olhar.y * (1 - sono) },
        piscada: sono > 0.35 || tempo > proximaPiscada,
        tempo,
        cabeca,
        quadra,
    });
};

const alternar = () => {
    if (!avatar) return;
    const deveRodar = props.rodando && !document.hidden;
    if (semMovimento() && fase.value === "fora") {
        cancelAnimationFrame(quadro);
        quadro = 0;
        chegou = true;
        cabeca = cabecaAlvo;
        sono = dormindo.value ? 1 : 0;
        avatar.pintar({ pose: adormecer(posar(0, null, 0), 0, sono), olhar: { x: 0, y: 0 }, piscada: dormindo.value, tempo: 0, cabeca, quadra: null });
        pronto.value = props.rodando || pronto.value;
        return;
    }
    if (deveRodar && !quadro) {
        if (!chegou) {
            chegou = true;
            comecar("entrada");
            fila.splice(0, fila.length, "aceno");
        }
        pronto.value = true;
        anterior = performance.now();
        quadro = requestAnimationFrame(desenhar);
    } else if (!deveRodar && quadro) {
        cancelAnimationFrame(quadro);
        quadro = 0;
    }
};

const dormir = () => {
    clearTimeout(cochilo);
    if (dormindo.value || !chegou || fase.value !== "fora") return;
    dormindo.value = true;
    dormiuEm = performance.now();
    fila.length = 0;
    if (semMovimento()) alternar();
};

const acordar = () => {
    clearTimeout(cochilo);
    if (!dormindo.value) return;
    dormindo.value = false;
    if (semMovimento()) alternar();
    else if (performance.now() - dormiuEm > 10000) cochilo = window.setTimeout(() => pedir("aceno"), 800);
};

const aoDesfocar = () => {
    desistir();
    clearTimeout(cochilo);
    cochilo = window.setTimeout(dormir, 1000);
};

const aoTrocarDeAba = () => {
    if (document.hidden) {
        dormir();
        if (dormindo.value) sono = 1;
    } else if (document.hasFocus()) acordar();
    alternar();
};

const mergulhar = () => {
    fila.length = 0;
    comecar("mergulho");
    void tocar("virar", 0.8);
    emit("cansou");
};

const alternarCabeca = () => {
    cabecaAlvo = cabecaAlvo === 1 ? 2.1 : 1;
    if (semMovimento()) alternar();
    return cabecaAlvo > 1;
};

const cumprimentar = () => {
    insistencia = [...insistencia.filter((quando) => performance.now() - quando < 3500), performance.now()];
    if (insistencia.length >= 7 && acao !== "mergulho" && acao !== "entrada" && !semMovimento()) {
        insistencia = [];
        mergulhar();
        return;
    }
    const roteiro: Acao[] = ["aceno", "danca", "comemora"];
    pedir(roteiro[cumprimentos % roteiro.length] ?? "aceno");
    cumprimentos += 1;
    void tocar("ampliar", 1.15);
    emit("cumprimento");
};

const aoApertar = (evento: PointerEvent) => {
    if (evento.target instanceof Element && evento.target.closest("a, button, .tarefas")) return;
    carregar();
};

const isTeclaDoArremesso = (evento: KeyboardEvent) => evento.key === " " || evento.key === "Enter";

const aoTeclar = (evento: KeyboardEvent) => {
    if (fase.value !== "jogando") return;
    if (evento.key === "Escape") void sairDoJogo();
    if (!isTeclaDoArremesso(evento)) return;
    evento.preventDefault();
    if (!evento.repeat) carregar();
};

const aoSoltarTecla = (evento: KeyboardEvent) => isTeclaDoArremesso(evento) && soltar();
const desistir = () => (carregando = -1);

const aoMover = (evento: PointerEvent) => {
    const area = tela.value?.getBoundingClientRect();
    if (evento.pointerType !== "mouse" || !area || quadra) return;
    ultimoMouse = tempo;
    alvo.x = Math.max(-0.95, Math.min(0.95, (evento.clientX - area.left - area.width / 2) / 520));
    alvo.y = Math.max(-0.35, Math.min(0.4, (evento.clientY - area.top - area.height * 0.33) / 900));
};

const carregarModelo = async () => {
    if (!tela.value) return;
    try {
        const { criarAvatar } = await import("~/utils/avatarCena");
        const novo = await criarAvatar(tela.value);
        if (desmontado) {
            novo.desmontar();
            return;
        }
        avatar = novo;
    } catch {
        return;
    }
    avatar.iluminar(props.claro);
    observador = new ResizeObserver(() => {
        avatar?.ajustar();
        if (!quadro) alternar();
    });
    observador.observe(tela.value);
    alternar();
};

const recomecar = () => {
    chegou = false;
    pronto.value = false;
};

watch(() => props.rodando, alternar);
watch(
    () => props.calmo,
    (calmo) => calmo && fase.value !== "fora" && void sairDoJogo(),
);
watch(
    () => props.claro,
    (claro) => {
        avatar?.iluminar(claro);
        if (!quadro) alternar();
    },
);
watch(
    () => props.festa,
    () => !semMovimento() && chegou && fase.value === "fora" && acao !== "mergulho" && pedir("comemora"),
);

onMounted(() => {
    espera = window.setTimeout(() => void carregarModelo(), 350);
    document.addEventListener("visibilitychange", aoTrocarDeAba);
    addEventListener("focus", acordar);
    addEventListener("pointermove", aoMover, { passive: true });
    addEventListener("pointerdown", aoApertar, { passive: true });
    addEventListener("keydown", aoTeclar);
    addEventListener("keyup", aoSoltarTecla);
    addEventListener("pointerup", soltar);
    addEventListener("pointercancel", desistir);
    addEventListener("blur", aoDesfocar);
});

onBeforeUnmount(() => {
    desmontado = true;
    clearTimeout(espera);
    clearTimeout(cochilo);
    cancelAnimationFrame(quadro);
    observador?.disconnect();
    document.removeEventListener("visibilitychange", aoTrocarDeAba);
    removeEventListener("focus", acordar);
    removeEventListener("pointermove", aoMover);
    removeEventListener("pointerdown", aoApertar);
    removeEventListener("keydown", aoTeclar);
    removeEventListener("keyup", aoSoltarTecla);
    removeEventListener("pointerup", soltar);
    removeEventListener("pointercancel", desistir);
    removeEventListener("blur", aoDesfocar);
    avatar?.desmontar();
});

const dancar = () => pedir("danca");
const emJogo = computed(() => fase.value !== "fora");

defineExpose({ recomecar, jogar, mergulhar, alternarCabeca, dancar, emJogo });
</script>

<template>
    <div class="avatar" :class="{ 'is-pronto': pronto, 'is-quadra': fase !== 'fora' }">
        <canvas ref="tela" aria-hidden="true" />
        <p v-if="dormindo && pronto" class="avatar__sono" aria-hidden="true"><i>z</i><i>z</i><i>z</i></p>
        <button v-if="pronto && fase === 'fora'" class="avatar__toque" type="button" aria-label="Cumprimentar o Samuel em 3D" data-som="nenhum" @click="cumprimentar" />
        <div v-if="fase === 'jogando'" class="avatar__placar">
            <p class="avatar__pontos">
                <strong>{{ pontos }}</strong>
                <span :key="pontos" class="avatar__ganho">{{ ganho }}</span>
            </p>
            <p class="avatar__chances" :aria-label="`${chances} de ${CHANCES} chances`">
                <i v-for="n in CHANCES" :key="n" :class="{ 'is-perdida': n > chances }" />
            </p>
            <p v-if="recordes.basquete">Recorde {{ recordes.basquete }}</p>
            <p v-if="!pontos && chances === CHANCES">Segure e solte</p>
            <button type="button" data-som="restaurar" @click="sairDoJogo">Sair</button>
        </div>
        <div v-else-if="fase === 'fim'" class="avatar__fim" role="status">
            <p><strong>{{ pontos }}</strong> pontos</p>
            <p>{{ recordeNovo ? "Recorde novo." : `Recorde: ${recordes.basquete}.` }}</p>
            <button ref="denovo" type="button" class="action action--seal" data-som="ampliar" @click="jogar">Jogar de novo</button>
            <button type="button" class="action" data-som="restaurar" @click="sairDoJogo">Sair</button>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.avatar {
    position: absolute;
    right: calc(31.6vh + max(40px, 7vw));
    bottom: -5%;
    z-index: -1;
    height: 98%;
    aspect-ratio: 0.8;
    opacity: 0;
    transform: translateX(50%);
    pointer-events: none;

    &.is-pronto {
        opacity: 1;
    }

    canvas {
        width: 100%;
        height: 100%;
    }

    button {
        pointer-events: auto;
    }

    @include upto-tablet {
        top: -3vh;
        right: auto;
        bottom: auto;
        left: calc(50% + 10.5vh);
        height: 47vh;
        transform: translateX(-50%);
    }

    @include upto-mobile {
        top: -6dvh;
        left: 50%;
        height: 44dvh;
    }
}

.avatar__toque {
    position: absolute;
    inset: 24% 34% 13%;
    border-radius: 40px;
    cursor: pointer;
}

.avatar__sono {
    position: absolute;
    top: 50%;
    left: 60%;
    font-weight: 300;
    text-shadow: var(--sombra-texto);

    i {
        position: absolute;
        font-size: clamp(1.25rem, 3vh, 2rem);
        font-style: normal;
        line-height: 1;
    }

    i:nth-child(2) {
        translate: 0.7em -0.8em;
        scale: 1.25;
    }

    i:nth-child(3) {
        translate: 1.6em -1.9em;
        scale: 1.55;
    }

    @include motion-ok {
        i {
            opacity: 0;
            animation: sonhar 3.6s linear 1.6s infinite;
        }

        i:nth-child(2) {
            animation-delay: 2.1s;
        }

        i:nth-child(3) {
            animation-delay: 2.6s;
        }
    }
}

@keyframes sonhar {
    0% {
        opacity: 0;
        transform: translateY(10px);
    }

    20%,
    55% {
        opacity: 0.9;
    }

    85%,
    100% {
        opacity: 0;
        transform: translate(6px, -22px);
    }
}

.avatar.is-quadra {
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    height: 100%;
    aspect-ratio: auto;
    transform: none;
    touch-action: none;
}

.avatar__placar {
    position: absolute;
    top: 24px;
    left: 28px;
    display: grid;
    justify-items: start;
    gap: 10px;
    font-size: 1.125rem;
    text-shadow: var(--sombra-texto);

    button {
        min-width: 56px;
        min-height: 44px;
        text-align: left;
        text-decoration: underline;
        text-underline-offset: 0.3em;
    }

    @include upto-mobile {
        top: 14px;
        left: 18px;
        gap: 6px;
    }
}

.avatar__pontos {
    display: flex;
    align-items: baseline;
    gap: 14px;
    font-variant-numeric: tabular-nums;

    strong {
        font-size: clamp(3.5rem, 10vh, 6rem);
        font-weight: 300;
        line-height: 1;
    }
}

.avatar__ganho {
    font-size: 1.375rem;
    color: var(--green);

    @include motion-ok {
        animation: subir 420ms var(--ease-out) both;
    }
}

.avatar__chances {
    display: flex;
    gap: 7px;

    i {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: radial-gradient(circle at 36% 28%, #ffc79a, #f0701a 55%, #a83c04);
        box-shadow: 0 1px 4px rgb(0 0 0 / 0.5);
    }

    .is-perdida {
        opacity: 0.25;
    }
}

@keyframes subir {
    from {
        opacity: 0;
        transform: translateY(14px);
    }
}

.avatar__fim {
    position: absolute;
    top: 50%;
    left: 50%;
    display: grid;
    gap: 10px;
    width: 236px;
    padding: 20px;
    border: var(--hair) solid var(--rule-strong);
    border-radius: var(--radius);
    background: var(--menu);
    box-shadow: var(--glass-shadow);
    text-align: center;
    transform: translate(-50%, -50%);

    @include upto-mobile {
        gap: 6px;
        padding: 14px;
    }

    strong {
        display: block;
        font-size: 3rem;
        font-weight: 300;
        line-height: 1;
    }
}
</style>

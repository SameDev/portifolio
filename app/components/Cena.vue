<script setup lang="ts">
const props = defineProps<{ rodando: boolean; abertura: boolean; visitadas: boolean[]; claro: boolean }>();
const emit = defineEmits<{ gota: [] }>();

const tela = ref<HTMLCanvasElement | null>(null);
const pronta = ref(false);
let gl: WebGLRenderingContext | null = null;
let quadro = 0;
let desenhar: ((agora: number) => void) | undefined;
let observador: ResizeObserver | undefined;

const gotas = new Float32Array(12).fill(-100);
const anel = new Float32Array(6);
const enquadre = { x: 0, y: 0, zoom: 1 };
let gotaAtual = 0;
let relogio = 0;
let anterior = 0;
let dia = 0;
let nasce = 0;
let escala = 1;
let lentos = 0;
let ultimaGota = 0;

const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const rgb = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.7);

const destino = () => {
    const retrato = innerWidth < innerHeight || innerWidth <= 1024;
    if (props.abertura) return { x: 0, y: 0.02, zoom: retrato ? 2.1 : 1.25 };
    if (innerWidth <= 640) return { x: 0, y: 0.58, zoom: 2.5 };
    if (retrato) return { x: 0.2, y: 0.4, zoom: 1.9 };
    const zoom = 1.3;
    const raioDoAnel = ((1.45 * 1.7) / 6 / zoom) * innerHeight;
    const centro = innerWidth - raioDoAnel - Math.max(40, innerWidth * 0.07);
    return { x: ((centro - innerWidth / 2) / innerHeight) * zoom, y: -0.18, zoom };
};

const compilar = (ctx: WebGLRenderingContext, tipo: number, fonte: string) => {
    const shader = ctx.createShader(tipo);
    if (!shader) return null;
    ctx.shaderSource(shader, fonte);
    ctx.compileShader(shader);
    return shader;
};

const iniciar = () => {
    const alvo = tela.value;
    gl = alvo?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) ?? null;
    if (!alvo || !gl) return;
    const ctx = gl;
    const programa = ctx.createProgram();
    const vertice = compilar(ctx, ctx.VERTEX_SHADER, cenaVertice);
    const fragmento = compilar(ctx, ctx.FRAGMENT_SHADER, cenaFragmento);
    if (!programa || !vertice || !fragmento) return;
    ctx.attachShader(programa, vertice);
    ctx.attachShader(programa, fragmento);
    ctx.linkProgram(programa);
    if (!ctx.getProgramParameter(programa, ctx.LINK_STATUS)) return;
    ctx.useProgram(programa);
    ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
    const posicao = ctx.getAttribLocation(programa, "p");
    ctx.enableVertexAttribArray(posicao);
    ctx.vertexAttribPointer(posicao, 2, ctx.FLOAT, false, 0, 0);

    const onde = (nome: string) => ctx.getUniformLocation(programa, nome);
    const u = {
        tela: onde("uTela"),
        tempo: onde("uTempo"),
        dia: onde("uDia"),
        nasce: onde("uNasce"),
        quadro: onde("uQuadro"),
        anel: onde("uAnel"),
        gotas: onde("uGotas"),
    };
    ctx.uniform3fv(onde("uCores"), new Float32Array(coresDoAnel.flatMap(rgb)));

    const ajustar = () => {
        const base = innerWidth <= 640 ? 0.9 : Math.min(devicePixelRatio, 1) * Math.min(1, 1500 / innerWidth);
        alvo.width = Math.round(alvo.clientWidth * base * escala);
        alvo.height = Math.round(alvo.clientHeight * base * escala);
        ctx.viewport(0, 0, alvo.width, alvo.height);
    };
    ajustar();

    dia = props.claro ? 1 : 0;
    nasce = props.abertura ? 0 : 1;
    Object.assign(enquadre, destino());
    props.visitadas.forEach((vista, i) => (anel[i] = !props.abertura && vista ? 1 : 0));

    desenhar = (agora) => {
        const passo = Math.min((agora - anterior) / 1000, 0.05);
        const intervalo = agora - anterior;
        anterior = agora;
        relogio += passo;

        if (intervalo > 26 && intervalo < 200) lentos++;
        else lentos = Math.max(0, lentos - 1);
        if (lentos > 24 && escala > 0.45) {
            escala *= 0.78;
            lentos = 0;
            ajustar();
        }

        const suave = (atual: number, fim: number, ritmo: number) => atual + (fim - atual) * (1 - Math.exp(-passo * ritmo));
        const fim = destino();
        enquadre.x = suave(enquadre.x, fim.x, 3.4);
        enquadre.y = suave(enquadre.y, fim.y, 3.4);
        enquadre.zoom = suave(enquadre.zoom, fim.zoom, 3.4);
        dia = suave(dia, props.claro ? 1 : 0, 4);
        nasce = suave(nasce, 1, 2.6);
        for (let i = 0; i < 6; i++) {
            const aceso = props.abertura ? relogio > 0.55 + i * 0.16 : props.visitadas[i];
            anel[i] = suave(anel[i] ?? 0, aceso ? 1 : 0, 9);
        }
        pintar();
    };

    const pintar = () => {
        ctx.uniform2f(u.tela, alvo.width, alvo.height);
        ctx.uniform1f(u.tempo, relogio + 20);
        ctx.uniform1f(u.dia, dia);
        ctx.uniform1f(u.nasce, nasce);
        ctx.uniform3f(u.quadro, enquadre.x, enquadre.y, enquadre.zoom);
        ctx.uniform1fv(u.anel, anel);
        ctx.uniform3fv(u.gotas, gotas);
        ctx.drawArrays(ctx.TRIANGLES, 0, 3);
    };

    pintarParada = () => {
        Object.assign(enquadre, destino());
        dia = props.claro ? 1 : 0;
        nasce = 1;
        props.visitadas.forEach((vista, i) => (anel[i] = vista ? 1 : 0));
        pintar();
    };

    observador = new ResizeObserver(() => {
        ajustar();
        if (!quadro) pintarParada?.();
    });
    observador.observe(alvo);
    pintar();
    pronta.value = true;
    alternar();
};

let pintarParada: (() => void) | undefined;

const laco = (agora: number) => {
    desenhar?.(agora);
    quadro = requestAnimationFrame(laco);
};

const alternar = () => {
    const deveRodar = props.rodando && !document.hidden && !semMovimento();
    if (deveRodar && !quadro && desenhar) {
        anterior = performance.now();
        quadro = requestAnimationFrame(laco);
    } else if (!deveRodar && quadro) {
        cancelAnimationFrame(quadro);
        quadro = 0;
    }
    if (!deveRodar && semMovimento()) pintarParada?.();
};

const pingar = (clientX: number, clientY: number, atraso = 0) => {
    if (!props.rodando || props.abertura || !tela.value) return false;
    const caixa = tela.value.getBoundingClientRect();
    const x = ((clientX - caixa.left - caixa.width / 2) / caixa.height) * enquadre.zoom;
    const y = ((caixa.height / 2 - (clientY - caixa.top)) / caixa.height) * enquadre.zoom - enquadre.y;
    if (y > -0.04) return false;
    const t = -1.25 / y;
    gotas.set([x * t, 1.7 * t - 6, relogio + 20 - atraso], gotaAtual * 3);
    gotaAtual = (gotaAtual + 1) % 4;
    return true;
};

const aoClicar = (evento: PointerEvent) => {
    if (!(evento.target instanceof Element) || !evento.target.matches(".cena, .area, .area__texto")) return;
    if (pingar(evento.clientX, evento.clientY)) emit("gota");
};

const aoMover = (evento: PointerEvent) => {
    if (evento.pointerType !== "mouse" || evento.timeStamp - ultimaGota < 420) return;
    ultimaGota = evento.timeStamp;
    pingar(evento.clientX, evento.clientY, 0.35);
};

watch(() => props.rodando, alternar);
watch(
    () => props.claro,
    () => {
        if (!quadro) pintarParada?.();
    },
);
watch(
    () => props.abertura,
    (abrindo) => {
        if (!abrindo) return;
        nasce = 0;
        relogio = 0;
        gotas.fill(-100);
        anel.fill(0);
    },
);

defineExpose({ pingar });

onMounted(() => {
    iniciar();
    document.addEventListener("visibilitychange", alternar);
    addEventListener("pointerdown", aoClicar, { passive: true });
    addEventListener("pointermove", aoMover, { passive: true });
});

onBeforeUnmount(() => {
    cancelAnimationFrame(quadro);
    observador?.disconnect();
    document.removeEventListener("visibilitychange", alternar);
    removeEventListener("pointerdown", aoClicar);
    removeEventListener("pointermove", aoMover);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
});
</script>

<template>
    <canvas ref="tela" class="cena" :class="{ 'is-pronta': pronta }" aria-hidden="true" />
</template>

<style scoped lang="scss">
.cena {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 500ms ease;

    &.is-pronta {
        opacity: 1;
    }
}
</style>

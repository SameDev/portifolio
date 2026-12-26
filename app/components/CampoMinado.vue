<script setup lang="ts">
const props = defineProps<{ visivel: boolean }>();
const { tocar } = useSom();
const { desbloquear } = useConquistas();
const { recordes, registrar } = useRecordes();

const campo = ref(campoVazio());
const fase = ref<"pronto" | "jogando" | "ganhou" | "perdeu">("pronto");
const marcando = ref(false);
const foco = ref(0);
const segundos = ref(0);
const recordeNovo = ref(false);
const casas = ref<HTMLButtonElement[]>([]);
let relogio: ReturnType<typeof setInterval> | undefined;
let toque: ReturnType<typeof setTimeout> | undefined;
let ignorarClique = false;

const restantes = computed(() => MINAS - campo.value.filter(({ bandeira }) => bandeira).length);
const acabou = computed(() => fase.value === "ganhou" || fase.value === "perdeu");

const situacao = computed(() => {
    if (fase.value === "ganhou") return `Campo limpo em ${segundos.value} s${recordeNovo.value ? ". Recorde novo." : "."}`;
    if (fase.value === "perdeu") return "Era uma mina. O primeiro clique da próxima é seguro.";
    return marcando.value ? "Toque nas casas para pôr ou tirar bandeira." : "Abra todas as casas sem mina.";
});

const recomecar = () => {
    clearInterval(relogio);
    campo.value = campoVazio();
    fase.value = "pronto";
    segundos.value = 0;
    recordeNovo.value = false;
    void tocar("virar");
};

const terminar = (ganhou: boolean) => {
    clearInterval(relogio);
    fase.value = ganhou ? "ganhou" : "perdeu";
    void tocar(ganhou ? "feito" : "negado");
    if (!ganhou) return;
    recordeNovo.value = registrar("campoMinado", Math.max(1, segundos.value));
    desbloquear("minas");
};

const marcar = (indice: number) => {
    const casa = campo.value[indice];
    if (!casa || casa.aberta || acabou.value) return;
    casa.bandeira = !casa.bandeira;
    void tocar("passo", casa.bandeira ? 1.3 : 0.9);
};

const abrir = (indice: number) => {
    foco.value = indice;
    if (acabou.value || campo.value[indice]?.bandeira || campo.value[indice]?.aberta) return;
    if (fase.value === "pronto") {
        campo.value = plantar(campo.value, indice);
        fase.value = "jogando";
        relogio = setInterval(() => props.visivel && (segundos.value += 1), 1000);
    }
    campo.value = abrirCasas(campo.value, indice);
    if (campo.value[indice]?.mina) terminar(false);
    else if (venceu(campo.value)) terminar(true);
    else void tocar("clique");
};

const aoClicar = (indice: number) => {
    if (ignorarClique) {
        ignorarClique = false;
        return;
    }
    if (marcando.value) marcar(indice);
    else abrir(indice);
};

const aoApertar = (evento: PointerEvent, indice: number) => {
    ignorarClique = false;
    clearTimeout(toque);
    if (evento.pointerType === "mouse") return;
    toque = setTimeout(() => {
        ignorarClique = true;
        marcar(indice);
    }, 420);
};

const aoSoltar = () => clearTimeout(toque);

const aoMenu = (evento: MouseEvent, indice: number) => {
    evento.preventDefault();
    if (evento instanceof PointerEvent && evento.pointerType !== "mouse") return;
    marcar(indice);
};

const aoTeclar = (evento: KeyboardEvent) => {
    const passos: Record<string, number> = { ArrowUp: -LADO, ArrowDown: LADO, ArrowLeft: -1, ArrowRight: 1 };
    if (evento.key.toLowerCase() === "f") {
        marcar(foco.value);
        return;
    }
    const passo = passos[evento.key];
    if (passo === undefined) return;
    evento.preventDefault();
    const novo = foco.value + passo;
    const mudouDeLinha = Math.abs(passo) === 1 && Math.floor(novo / LADO) !== Math.floor(foco.value / LADO);
    if (novo < 0 || novo >= LADO * LADO || mudouDeLinha) return;
    foco.value = novo;
    casas.value[novo]?.focus();
};

const descrever = (casa: Casa, indice: number) => {
    const lugar = `Linha ${Math.floor(indice / LADO) + 1}, coluna ${(indice % LADO) + 1}`;
    if (acabou.value && casa.mina) return `${lugar}, mina`;
    if (casa.bandeira) return `${lugar}, bandeira`;
    if (!casa.aberta) return `${lugar}, fechada`;
    return `${lugar}, ${casa.perto || "nenhuma"} por perto`;
};

onBeforeUnmount(() => {
    clearInterval(relogio);
    clearTimeout(toque);
});
</script>

<template>
    <div class="campo">
        <div class="campo__painel">
            <p><strong>{{ restantes }}</strong> minas</p>
            <p><strong>{{ segundos }}</strong> s</p>
            <p v-if="recordes.campoMinado"><strong>{{ recordes.campoMinado }}</strong> s de recorde</p>
        </div>
        <div class="campo__grade" :class="`is-${fase}`" role="group" aria-label="Campo minado" @keydown="aoTeclar">
            <button
                v-for="(casa, i) in campo"
                :key="i"
                ref="casas"
                type="button"
                :class="[`n${casa.perto}`, { 'is-aberta': casa.aberta, 'is-mina': acabou && casa.mina, 'is-estouro': casa.aberta && casa.mina }]"
                :tabindex="i === foco ? 0 : -1"
                :aria-label="descrever(casa, i)"
                data-som="nenhum"
                @click="aoClicar(i)"
                @contextmenu="aoMenu($event, i)"
                @pointerdown="aoApertar($event, i)"
                @pointerup="aoSoltar"
                @pointerleave="aoSoltar"
                @pointercancel="aoSoltar"
            >
                <svg v-if="acabou && casa.mina" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" />
                    <circle cx="12" cy="12" r="6.200" />
                </svg>
                <svg v-else-if="casa.bandeira" viewBox="0 0 24 24" class="campo__bandeira" aria-hidden="true">
                    <path d="M7 21V3" /><path class="campo__pano" d="M7 3.500l11 4.500-11 4.500z" />
                </svg>
                <template v-else-if="casa.aberta && casa.perto">{{ casa.perto }}</template>
            </button>
        </div>
        <p class="campo__situacao" role="status">{{ situacao }}</p>
        <div class="campo__acoes">
            <button type="button" class="action" :class="{ 'action--seal': acabou }" data-som="nenhum" @click="recomecar">
                {{ acabou ? "Jogar de novo" : "Recomeçar" }}
            </button>
            <button type="button" class="action" :aria-pressed="marcando" @click="marcando = !marcando">
                {{ marcando ? "Marcando bandeiras" : "Marcar bandeira" }}
            </button>
        </div>
        <p class="campo__dica">No mouse, o botão direito põe a bandeira. No celular, segure a casa. No teclado, use as setas e a tecla F.</p>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.campo {
    display: grid;
    grid-template: "grade painel" auto "grade situacao" auto "grade acoes" auto "grade dica" 1fr / auto minmax(0, 1fr);
    align-content: start;
    gap: 14px 32px;

    @container conteudo (max-width: 700px) {
        grid-template: "painel" "situacao" "grade" "acoes" "dica" / minmax(0, 1fr);
        justify-items: center;
    }
}

.campo__painel {
    grid-area: painel;
    display: flex;
    gap: 24px;
    color: var(--stone);

    strong {
        color: var(--ink);
        font-size: 1.375rem;
        font-weight: 400;
        font-variant-numeric: tabular-nums;
    }
}

.campo__grade {
    --casa: clamp(25px, 8.5cqi, 42px);

    grid-area: grade;
    display: grid;
    grid-template-columns: repeat(9, var(--casa));
    gap: 2px;
    padding: 6px;
    border: var(--hair) solid var(--rule-strong);
    border-radius: var(--radius-small);
    background: var(--recess);
    touch-action: manipulation;
    user-select: none;
    -webkit-touch-callout: none;

    button {
        display: grid;
        place-items: center;
        height: var(--casa);
        border: var(--hair) solid rgb(170 215 255 / 0.5);
        border-radius: 4px;
        background: linear-gradient(180deg, #79baf5, #3a86d8 48%, #1b61b8 52%, #3b8fe4);
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55);
        font-size: 1.1875rem;
        font-weight: 600;
        line-height: 1;

        &:focus-visible {
            z-index: 1;
        }

        @media (hover: hover) {
            &:not(.is-aberta):hover {
                filter: brightness(1.16);
            }
        }
    }

    &.is-ganhou button:not(.is-aberta) {
        background: linear-gradient(180deg, #b6f07c, #54bd2f 48%, #2c8312 52%, #5fce36);
    }

    .is-aberta {
        border-color: rgb(150 195 250 / 0.12);
        background: #0a1626;
        box-shadow: none;
    }

    .is-estouro {
        background: #b3260f;
    }

    .n1 { color: #7cc4ff; }
    .n2 { color: #8be86a; }
    .n3 { color: #ff9d8a; }
    .n4 { color: #c9a8ff; }
    .n5 { color: #ffd166; }
    .n6 { color: #6fe3e0; }
    .n7,
    .n8 { color: #fff; }

    svg {
        width: 68%;
        height: 68%;
        fill: #0b0f16;
        stroke: #0b0f16;
        stroke-width: 2;
        stroke-linecap: round;
    }

    .is-estouro svg {
        fill: #fff;
        stroke: #fff;
    }

    .campo__bandeira {
        stroke: #fff;
    }

    .campo__pano {
        fill: #ff5a3c;
        stroke: #fff;
        stroke-width: 1;
        stroke-linejoin: round;
    }
}

.campo__situacao {
    grid-area: situacao;
    min-height: 1.6em;
    line-height: 1.6;
}

.campo__acoes {
    grid-area: acoes;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.campo__dica {
    grid-area: dica;
    max-width: 52ch;
    font-size: 0.9375rem;
    line-height: 1.5;
    color: var(--stone);
}

@container conteudo (max-width: 700px) {
    .campo__situacao,
    .campo__dica {
        text-align: center;
    }

    .campo__acoes {
        justify-content: center;
    }
}
</style>

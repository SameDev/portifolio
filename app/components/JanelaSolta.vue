<script setup lang="ts">
export type ModoJanela = "normal" | "cheia" | "esquerda" | "direita";

const props = defineProps<{ id: string; titulo: string; ativa: boolean; modo: ModoJanela; x: number; y: number }>();
const emit = defineEmits<{
    focar: [];
    minimizar: [];
    fechar: [];
    modo: [valor: ModoJanela];
    mover: [x: number, y: number];
    previa: [valor: ModoJanela | null];
    sacudir: [];
}>();

const caixa = ref<HTMLElement | null>(null);
const arrastando = ref(false);
let origemX = 0;
let origemY = 0;
let destino: ModoJanela | null = null;
let antesX = 0;
let antesY = 0;
let sentido = 0;
let viradas: number[] = [];

const borda = (evento: PointerEvent): ModoJanela | null => {
    if (evento.clientY < 8) return "cheia";
    if (evento.clientX < 8) return "esquerda";
    if (evento.clientX > innerWidth - 8) return "direita";
    return null;
};

const pegar = (evento: PointerEvent) => {
    if (evento.button !== 0 || innerWidth <= 1024) return;
    if (evento.target instanceof Element && evento.target.closest("button")) return;
    if (evento.currentTarget instanceof HTMLElement) evento.currentTarget.setPointerCapture(evento.pointerId);
    origemX = evento.clientX - props.x;
    origemY = evento.clientY - props.y;
    antesX = props.x;
    antesY = props.y;
    sentido = 0;
    viradas = [];
    arrastando.value = true;
};

const sentirSacudida = (evento: PointerEvent) => {
    if (Math.abs(evento.movementX) < 3) return;
    const novo = Math.sign(evento.movementX);
    if (sentido && novo !== sentido) {
        viradas = [...viradas.filter((quando) => evento.timeStamp - quando < 1000), evento.timeStamp];
    }
    sentido = novo;
    if (viradas.length < 5) return;
    viradas = [];
    emit("sacudir");
};

const arrastar = (evento: PointerEvent) => {
    if (!arrastando.value || !caixa.value) return;
    sentirSacudida(evento);
    if (props.modo !== "normal") {
        if (Math.hypot(evento.clientX - props.x - origemX, evento.clientY - props.y - origemY) < 8) return;
        const proporcao = (evento.clientX - caixa.value.getBoundingClientRect().left) / caixa.value.offsetWidth;
        emit("modo", "normal");
        void nextTick(() => {
            origemX = (caixa.value?.offsetWidth ?? 0) * proporcao;
            origemY = 18;
        });
        return;
    }
    const largura = caixa.value.offsetWidth;
    emit(
        "mover",
        Math.min(innerWidth - 120, Math.max(120 - largura, evento.clientX - origemX)),
        Math.min(innerHeight - 90, Math.max(0, evento.clientY - origemY)),
    );
    const novo = borda(evento);
    if (novo !== destino) {
        destino = novo;
        emit("previa", novo);
    }
};

const soltar = () => {
    if (!arrastando.value) return;
    arrastando.value = false;
    if (destino) {
        emit("modo", destino);
        emit("mover", antesX, antesY);
    }
    destino = null;
    emit("previa", null);
};

const alternarModo = () => emit("modo", props.modo === "normal" ? "cheia" : "normal");
</script>

<template>
    <section
        :id="`janela-${id}`"
        ref="caixa"
        class="solta"
        :class="[`is-${modo}`, { 'is-ativa': ativa, 'is-arrastando': arrastando }]"
        :style="{ '--x': `${x}px`, '--y': `${y}px` }"
        :aria-label="titulo"
        tabindex="-1"
        @pointerdown="$emit('focar')"
        @focusin="$emit('focar')"
    >
        <header
            class="solta__barra"
            @pointerdown="pegar"
            @pointermove="arrastar"
            @pointerup="soltar"
            @pointercancel="soltar"
            @dblclick="alternarModo"
        >
            <img :src="`/images/icones/${id}.webp`" width="96" height="96" alt="" decoding="async" />
            <span class="solta__titulo">{{ titulo }}</span>
            <span class="solta__botoes">
                <button type="button" aria-label="Minimizar" data-som="restaurar" @click="$emit('minimizar')">
                    <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 8.500h7" /></svg>
                </button>
                <button
                    type="button"
                    class="solta__maximizar"
                    :aria-label="modo === 'normal' ? 'Maximizar' : 'Restaurar'"
                    data-som="ampliar"
                    @click="alternarModo"
                >
                    <svg viewBox="0 0 12 12" aria-hidden="true">
                        <path :d="modo === 'normal' ? 'M2.500 2.500h7v7h-7z' : 'M2.500 4.500h5v5h-5zM4.500 4.500v-2h5v5h-2'" />
                    </svg>
                </button>
                <button type="button" class="solta__fechar" aria-label="Fechar" data-som="restaurar" @click="$emit('fechar')">
                    <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9" /></svg>
                </button>
            </span>
        </header>
        <div class="solta__conteudo">
            <slot />
        </div>
    </section>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.solta {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    width: min(1000px, calc(100vw - 190px));
    height: min(690px, calc(100dvh - 118px));
    min-width: 460px;
    min-height: 280px;
    max-width: 100vw;
    padding: 0 7px 7px;
    overflow: hidden;
    resize: both;
    border: var(--hair) solid var(--moldura-fio);
    border-radius: 9px;
    background: var(--moldura);
    box-shadow: var(--glass-edge), 0 16px 44px rgb(0 0 0 / 0.42);
    backdrop-filter: blur(14px) saturate(1.35);
    transform: translate3d(var(--x), var(--y), 0);
    outline: none;

    &.is-ativa {
        box-shadow: var(--glass-edge), 0 0 0 1px rgb(0 0 0 / 0.5), 0 26px 70px rgb(0 0 0 / 0.6), 0 0 34px rgb(60 150 255 / 0.2);
    }

    &.is-cheia,
    &.is-esquerda,
    &.is-direita {
        height: 100% !important;
        resize: none;
        border-radius: 0;
        transform: none;
    }

    &.is-cheia {
        width: 100% !important;
        padding: 0;
    }

    &.is-esquerda,
    &.is-direita {
        width: 50% !important;
    }

    &.is-direita {
        transform: translate3d(100%, 0, 0);
    }

    @include upto-tablet {
        width: 100% !important;
        height: 100% !important;
        min-width: 0;
        padding: 0;
        resize: none;
        border-width: 0;
        border-radius: 0;
        transform: none;

        &.is-direita {
            transform: none;
        }
    }
}

.solta__barra {
    display: flex;
    align-items: center;
    gap: 9px;
    flex: 0 0 auto;
    height: 36px;
    margin-inline: -7px;
    padding-left: 11px;
    background: var(--moldura-barra);
    cursor: default;
    touch-action: none;
    user-select: none;

    img {
        width: 20px;
        height: 20px;
    }

    .is-cheia & {
        margin-inline: 0;
    }

    @include upto-tablet {
        height: 48px;
        margin-inline: 0;
        touch-action: auto;

        img {
            width: 26px;
            height: 26px;
        }
    }
}

.solta__titulo {
    flex: 1 1 auto;
    overflow: hidden;
    font-size: 0.9375rem;
    text-overflow: ellipsis;
    text-shadow: var(--sombra-texto);
    white-space: nowrap;

    .solta:not(.is-ativa) & {
        color: var(--stone);
    }

    @include upto-tablet {
        font-size: 1.0625rem;
        font-weight: 600;
    }
}

.solta__botoes {
    display: flex;
    align-self: flex-start;
    margin-right: 7px;
    border: var(--hair) solid var(--moldura-fio);
    border-top: 0;
    border-radius: 0 0 6px 6px;
    overflow: hidden;

    button {
        display: grid;
        place-items: center;
        width: 32px;
        height: 21px;
        background: var(--moldura-botao);
        transition: background-color 180ms ease, filter 180ms ease;

        & + button {
            border-left: var(--hair) solid var(--moldura-fio);
        }

        &:focus-visible {
            outline-offset: -3px;
        }

        @media (hover: hover) {
            &:hover {
                filter: brightness(1.35);
                background-color: #2f8fee;
            }
        }
    }

    svg {
        width: 12px;
        height: 12px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.5;
    }

    .solta__fechar {
        width: 50px;
        color: #fff;

        .is-ativa & {
            background-color: #c6321c;
        }

        @media (hover: hover) {
            &:hover {
                background-color: #ee4a2c;
            }
        }
    }

    @include upto-tablet {
        button,
        .solta__fechar {
            width: 48px;
            height: 44px;
        }

        svg {
            width: 16px;
            height: 16px;
        }

        .solta__maximizar {
            display: none;
        }
    }
}

.solta__conteudo {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    border: var(--hair) solid var(--moldura-fio);
    border-radius: 3px;
    background: var(--conteudo);
    scrollbar-color: var(--rule-strong) transparent;
    container: conteudo / inline-size;

    .is-cheia &,
    .is-ativa.is-cheia & {
        border-width: 1px 0 0;
        border-radius: 0;
    }

    @include upto-tablet {
        border-width: 1px 0 0;
        border-radius: 0;
    }
}
</style>

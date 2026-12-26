<script setup lang="ts">
const { fila } = useConquistas();
const { tocarConquista } = useSom();
const atual = ref<(typeof conquistas)[number] | null>(null);
let relogio: ReturnType<typeof setTimeout> | undefined;

const proximo = () => {
    const [id] = fila.value;
    if (atual.value || !id) return;
    fila.value = fila.value.slice(1);
    relogio = setTimeout(() => {
        atual.value = conquistas.find((item) => item.id === id) ?? null;
        tocarConquista();
        relogio = setTimeout(() => {
            atual.value = null;
            relogio = setTimeout(proximo, 450);
        }, 4200);
    }, 700);
};

watch(fila, proximo);
onBeforeUnmount(() => clearTimeout(relogio));
</script>

<template>
    <div class="aviso" role="status">
        <Transition name="aviso">
            <div v-if="atual" class="aviso__pilula">
                <span class="aviso__orbe" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 5H4c0 3 1.200 4.500 3.500 4.800M17 5h3c0 3-1.200 4.500-3.500 4.800M12 13v4M8.500 20h7M10 17h4v3h-4z" /></svg>
                </span>
                <span class="aviso__texto">
                    <span>Conquista desbloqueada</span>
                    <strong>{{ atual.nome }}</strong>
                </span>
            </div>
        </Transition>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.aviso {
    position: fixed;
    right: 16px;
    bottom: 62px;
    left: 16px;
    z-index: var(--z-modal);
    display: flex;
    justify-content: flex-end;
    pointer-events: none;

    @include upto-tablet {
        bottom: 72px;
    }
}

.aviso__pilula {
    display: flex;
    align-items: center;
    max-width: calc(100vw - 32px);
    padding: 6px 30px 6px 6px;
    border: var(--hair) solid rgb(255 255 255 / 0.4);
    border-radius: 999px;
    background: linear-gradient(180deg, #5b6675, #2b323d 49%, #11151c 50%, #242c38);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.5), 0 16px 40px rgb(0 0 0 / 0.55);
    color: #fff;
}

.aviso__orbe {
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: radial-gradient(circle at 50% 115%, #d3ff9a, transparent 60%), linear-gradient(180deg, #b6f07c, #54bd2f 48%, #2c8312 52%, #5fce36);
    box-shadow: inset 0 2px 3px rgb(255 255 255 / 0.7), 0 0 22px rgb(111 224 74 / 0.75);

    svg {
        width: 27px;
        height: 27px;
        fill: none;
        stroke: #fff;
        stroke-width: 1.7;
        stroke-linejoin: round;
        filter: drop-shadow(0 1px 1px rgb(0 50 0 / 0.6));
    }
}

.aviso__texto {
    display: grid;
    margin-left: 14px;
    font-size: 0.875rem;
    line-height: 1.35;

    strong {
        font-size: 1.0625rem;
        font-weight: 600;
    }
}

@include motion-ok {
    .aviso-enter-active {
        animation: esticar 620ms var(--ease-out) both;

        .aviso__orbe {
            animation: brotar 380ms var(--ease-out) both;
        }

        .aviso__texto {
            animation: aparecer 260ms ease 320ms both;
        }
    }

    .aviso-leave-active {
        transition: opacity 240ms ease, transform 240ms ease;
    }

    .aviso-leave-to {
        opacity: 0;
        transform: translateY(12px);
    }
}

@keyframes esticar {
    from {
        clip-path: inset(0 calc(50% - 32px) round 999px);
    }

    to {
        clip-path: inset(-30px -30px round 999px);
    }
}

@keyframes brotar {
    from {
        opacity: 0;
        transform: translateX(110px) scale(0.5);
    }

    50% {
        opacity: 1;
        transform: translateX(110px) scale(1);
    }
}

@keyframes aparecer {
    from {
        opacity: 0;
    }
}
</style>

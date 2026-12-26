<script setup lang="ts">
defineProps<{ id: string; titulo: string; genero: string; escolhida: boolean }>();
</script>

<template>
    <button type="button" class="caixa" :class="{ 'is-escolhida': escolhida }" :aria-pressed="escolhida" data-som="nenhum">
        <span class="caixa__corpo">
            <span class="caixa__face caixa__face--frente">
                <span class="caixa__faixa" aria-hidden="true">Samuel Conradt</span>
                <img :src="`/images/capas/${id}.webp`" width="480" height="645" alt="" decoding="async" />
                <span class="caixa__titulo">{{ titulo }}</span>
                <span class="caixa__genero">{{ genero }}</span>
            </span>
            <span class="caixa__face caixa__face--lombada" aria-hidden="true">{{ titulo }}</span>
            <span class="caixa__face caixa__face--lado" aria-hidden="true" />
            <span class="caixa__face caixa__face--costas" aria-hidden="true">
                <img :src="`/images/capas/${id}.webp`" width="480" height="645" alt="" decoding="async" />
            </span>
        </span>
    </button>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.caixa {
    --l: var(--caixa, 168px);
    --a: calc(var(--l) * 1.4);
    --e: calc(var(--l) * 0.11);

    position: relative;
    flex: 0 0 auto;
    width: var(--l);
    height: var(--a);
    perspective: 900px;

    &:focus-visible {
        outline-offset: 8px;
    }
}

.caixa__corpo {
    position: absolute;
    inset: 0;
    transform: rotateY(26deg) scale(0.9);
    transform-style: preserve-3d;
    transition: transform 420ms var(--ease-out);

    @media (hover: hover) {
        .caixa:hover & {
            transform: rotateY(12deg) scale(0.96);
        }
    }

    .caixa.is-escolhida & {
        transform: rotateY(0deg) scale(1);

        @include motion-ok {
            animation: girar 900ms var(--ease-out);
        }
    }
}

@keyframes girar {
    from {
        transform: rotateY(386deg) scale(0.9);
    }
}

.caixa__face {
    position: absolute;
    display: block;
    overflow: hidden;
    backface-visibility: hidden;
    background: #0a1526;
}

.caixa__face--frente,
.caixa__face--costas {
    inset: 0;
    border-radius: 3px 5px 5px 3px;

    img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
}

.caixa__face--frente {
    transform: translateZ(calc(var(--e) / 2));
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.28);

    &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(112deg, rgb(255 255 255 / 0.34) 0%, rgb(255 255 255 / 0.1) 31%, transparent 31.5%);
        box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.3), inset 5px 0 6px -4px rgb(255 255 255 / 0.6);
        border-radius: inherit;
    }

    .caixa.is-escolhida & {
        box-shadow: 0 0 0 2px #fff, 0 0 26px 4px color-mix(in srgb, var(--cor) 80%, transparent);
    }
}

.caixa__face--costas {
    transform: rotateY(180deg) translateZ(calc(var(--e) / 2));

    img {
        filter: brightness(0.45) blur(3px);
    }
}

.caixa__face--lombada,
.caixa__face--lado {
    top: 0;
    bottom: 0;
    left: 50%;
    width: var(--e);
    margin-left: calc(var(--e) / -2);
    background: linear-gradient(90deg, #dfe9f4, #8fa3ba 40%, #c6d3e2);
}

.caixa__face--lombada {
    display: grid;
    place-items: center;
    transform: rotateY(-90deg) translateZ(calc(var(--l) / 2));
    color: #0b1a2e;
    font-size: calc(var(--l) * 0.07);
    font-weight: 600;
    line-height: 1;
    writing-mode: vertical-rl;
}

.caixa__face--lado {
    transform: rotateY(90deg) translateZ(calc(var(--l) / 2));
}

.caixa__faixa {
    position: absolute;
    z-index: 1;
    inset: 0 0 auto;
    padding: 0.5em 0.8em;
    background: linear-gradient(180deg, #fdfefe, #d5e0ec 49%, #b4c4d6 50%, #e2eaf3);
    color: #10233c;
    font-size: calc(var(--l) * 0.058);
    font-weight: 600;
    line-height: 1.2;
    text-align: left;
}

.caixa__titulo,
.caixa__genero {
    position: absolute;
    z-index: 1;
    right: 0.5em;
    left: 0.5em;
    color: #fff;
    text-align: left;
    text-shadow: 0 1px 6px rgb(0 0 0 / 0.75), 0 0 2px rgb(0 0 0 / 0.6);
}

.caixa__titulo {
    bottom: 1.35em;
    font-size: calc(var(--l) * 0.145);
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.02em;
}

.caixa__genero {
    bottom: 0.9em;
    left: 1em;
    font-size: max(11px, calc(var(--l) * 0.07));
    line-height: 1.1;
    white-space: nowrap;
}
</style>

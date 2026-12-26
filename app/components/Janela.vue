<script setup lang="ts">
defineProps<{ titulo: string; acoes?: boolean; ampliada?: boolean }>();
defineEmits<{ minimizar: []; ampliar: []; fechar: [] }>();
</script>

<template>
    <div class="janela">
        <div class="janela__barra" @dblclick="acoes && $emit('ampliar')">
            <span class="janela__titulo">{{ titulo }}</span>
            <span v-if="acoes" class="janela__botoes">
                <button type="button" aria-label="Mandar janela para o fundo" data-som="nenhum" @click.stop="$emit('minimizar')">
                    <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 8.5h7" /></svg>
                </button>
                <button
                    type="button"
                    :aria-label="ampliada ? 'Restaurar janela' : 'Ampliar janela'"
                    data-som="nenhum"
                    @click.stop="$emit('ampliar')"
                >
                    <svg viewBox="0 0 12 12" aria-hidden="true">
                        <path :d="ampliada ? 'M2.5 4.5h5v5h-5zM4.5 4.5v-2h5v5h-2' : 'M2.5 2.5h7v7h-7z'" />
                    </svg>
                </button>
                <button type="button" aria-label="Fechar janela" data-som="nenhum" @click.stop="$emit('fechar')">
                    <svg class="janela__fechar" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M3 3l6 6M9 3L3 9" />
                    </svg>
                </button>
            </span>
            <span v-else class="janela__botoes" aria-hidden="true">
                <svg viewBox="0 0 12 12"><path d="M2.5 8.5h7" /></svg>
                <svg viewBox="0 0 12 12"><path d="M2.5 2.5h7v7h-7z" /></svg>
                <svg class="janela__fechar" viewBox="0 0 12 12">
                    <path d="M3 3l6 6M9 3L3 9" />
                </svg>
            </span>
        </div>
        <div class="janela__conteudo">
            <slot />
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/glass" as *;

.janela {
    @include glass;

    display: flex;
    flex-direction: column;
    padding: 0 7px 7px;
    background: linear-gradient(180deg, rgb(10 16 28 / 0.8), rgb(12 30 58 / 0.72));
}

.janela__barra {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--div-2);
    height: 34px;
    flex: 0 0 auto;
    margin-inline: -7px;
    padding: 0 0 0 14px;
    border-radius: 7px 7px 0 0;
    background: var(--glass-title);
}

.janela__titulo {
    overflow: hidden;
    font-size: 0.875rem;
    line-height: 1.3;
    text-overflow: ellipsis;
    text-shadow: 0 1px 3px rgb(0 0 0 / 0.9);
    white-space: nowrap;
}

.janela__botoes {
    display: flex;
    align-self: flex-start;
    margin-right: 7px;
    border: var(--hair) solid rgb(170 200 240 / 0.3);
    border-top: 0;
    border-radius: 0 0 5px 5px;
    overflow: hidden;

    svg {
        width: 28px;
        height: 18px;
        padding: 3px 8px;
        fill: none;
        stroke: #fff;
        stroke-width: 1.4;
        background: linear-gradient(180deg, rgb(255 255 255 / 0.26), rgb(255 255 255 / 0.1) 48%, rgb(0 0 0 / 0.3) 50%, rgb(90 140 210 / 0.2));

        & + svg {
            border-left: var(--hair) solid rgb(170 200 240 / 0.24);
        }
    }

    button {
        display: block;
        transition: filter 200ms ease;

        & + button {
            border-left: var(--hair) solid rgb(170 200 240 / 0.24);
        }

        &:focus-visible {
            outline-offset: -2px;
        }

        @media (hover: hover) {
            &:hover {
                filter: brightness(1.6) drop-shadow(0 0 6px #4aa8ff);
            }
        }
    }

    .janela__fechar {
        width: 42px;
        padding-inline: 15px;
        background: linear-gradient(180deg, #7dbcf7, #2f80d8 48%, #0d4a98 50%, #1f7fe0);
    }
}

.janela__conteudo {
    flex: 1 1 auto;
    min-height: 0;
    overflow: hidden;
    border: var(--hair) solid rgb(0 0 0 / 0.7);
    border-radius: 3px;
    background: #070b12;
    box-shadow: 0 0 0 1px rgb(150 190 240 / 0.16);
}
</style>

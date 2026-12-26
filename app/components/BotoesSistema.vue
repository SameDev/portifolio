<script setup lang="ts">
const { ligado, alternar } = useSom();
const { tema, alternarTema } = useTema();
const { desbloquear } = useConquistas();

const trocarTema = () => {
    alternarTema();
    desbloquear("tema");
};
</script>

<template>
    <div class="sistema">
        <button
            type="button"
            data-luz
            data-som="ampliar"
            :aria-pressed="tema === 'claro'"
            aria-label="Tema claro"
            :title="tema === 'claro' ? 'Voltar para a noite' : 'Trocar para o dia'"
            @click="trocarTema"
        >
            <svg viewBox="0 0 20 20" aria-hidden="true">
                <path v-if="tema === 'claro'" d="M16 11.700A6.500 6.500 0 1 1 8.300 4a5.200 5.200 0 0 0 7.700 7.700z" />
                <path v-else d="M10 6.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zM10 2v1.800M10 16.200V18M2 10h1.800M16.200 10H18M4.300 4.300l1.300 1.300M14.400 14.400l1.300 1.300M4.300 15.700l1.300-1.300M14.400 5.600l1.300-1.300" />
            </svg>
        </button>
        <button
            type="button"
            data-luz
            data-som="nenhum"
            :aria-pressed="ligado"
            aria-label="Som do site"
            :title="ligado ? 'Desligar som' : 'Ligar som'"
            @click="alternar"
        >
            <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 7.800h3L10.200 4v12L6 12.200H3z" />
                <path v-if="ligado" d="M12.800 7.400a3.600 3.600 0 0 1 0 5.200M15 5.200a6.800 6.800 0 0 1 0 9.600" />
                <path v-else d="M13.200 8l4 4M17.200 8l-4 4" />
            </svg>
        </button>
    </div>
</template>

<style scoped lang="scss">
.sistema {
    display: flex;

    button {
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        border: var(--hair) solid transparent;
        border-radius: var(--radius-small);

        @media (hover: hover) {
            &:hover {
                border-color: var(--rule-strong);
            }
        }
    }

    svg {
        width: 20px;
        height: 20px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.5;
        stroke-linejoin: round;
        stroke-linecap: round;
    }
}
</style>

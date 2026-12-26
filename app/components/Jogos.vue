<script setup lang="ts">
defineProps<{ aviso: string; visivel: boolean }>();
const emit = defineEmits<{ basquete: [] }>();

const jogos = [
    { id: "basquete", titulo: "Basquete", genero: "Com o Samuel" },
    { id: "porteiro", titulo: "Porteiro", genero: "Segure o agente" },
    { id: "campo-minado", titulo: "Campo minado", genero: "O de sempre" },
] as const;

type IdJogo = (typeof jogos)[number]["id"];

const { tocar } = useSom();
const { recordes } = useRecordes();
const escolhido = ref<IdJogo>("basquete");
const atual = computed(() => jogos.find(({ id }) => id === escolhido.value));

const escolher = (id: IdJogo, ordem: number) => {
    escolhido.value = id;
    void tocar("ampliar", 0.95 + ordem * 0.05);
};
</script>

<template>
    <div class="jogos">
        <h2 class="visually-hidden">Jogos</h2>
        <div class="jogos__caixas" role="group" aria-label="Escolha um jogo">
            <Caixa
                v-for="(jogo, i) in jogos"
                v-bind="jogo"
                :key="jogo.id"
                :escolhida="jogo.id === escolhido"
                @click="escolher(jogo.id, i)"
            />
        </div>
        <section class="jogos__tela">
            <h3 :class="{ 'visually-hidden': escolhido !== 'basquete' }">{{ atual?.titulo }}</h3>
            <template v-if="escolhido === 'basquete'">
                <p>
                    Segure o clique, o dedo ou a barra de espaço para carregar a força e solte para arremessar.
                    Cesta limpa vale 3. Se bater no aro ou na tabela, vale 2. Errou três, acabou.
                </p>
                <p v-if="recordes.basquete">Seu recorde: {{ recordes.basquete }} pontos.</p>
                <button type="button" class="action action--seal" data-som="nenhum" @click="emit('basquete')">Jogar</button>
                <p role="status">{{ aviso }}</p>
            </template>
            <Porteiro v-else-if="escolhido === 'porteiro'" :visivel="visivel" />
            <CampoMinado v-else :visivel="visivel" />
        </section>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.jogos__caixas {
    --caixa: 100px;

    display: flex;
    gap: 26px;
    padding: 0 14px 20px;
    margin-inline: -14px;

    @include upto-mobile {
        --caixa: min(104px, 27cqi);

        gap: 10px;
        padding-inline: 8px;
        margin-inline: -8px;
    }
}

.jogos__tela {
    display: grid;
    gap: 16px;
    padding: 24px;
    border: var(--hair) solid var(--rule);
    border-radius: var(--radius);
    background: var(--item);

    > h3 {
        font-size: var(--t-h3);
        font-weight: 300;
        line-height: 1.2;
    }

    > p {
        max-width: 58ch;
        line-height: 1.6;
        color: var(--texto-2);
    }

    > .action {
        justify-self: start;
    }

    @include upto-mobile {
        padding: 16px 8px;
    }
}
</style>

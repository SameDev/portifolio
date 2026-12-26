<script setup lang="ts">
const props = defineProps<{ visivel: boolean }>();
const { tocar } = useSom();
const { desbloquear } = useConquistas();
const { recordes, registrar } = useRecordes();

const VIDAS = 3;
const fase = ref<"pronto" | "jogando" | "fim">("pronto");
const pedido = ref<Pedido | null>(null);
const gravadas = ref<Venda[]>([]);
const acertos = ref(0);
const vidas = ref(VIDAS);
const retorno = ref<{ certo: boolean; texto: string } | null>(null);
const recordeNovo = ref(false);
const rodada = ref(0);
const tempo = ref(prazo(0));
const caixa = ref<HTMLElement | null>(null);
let relogio: ReturnType<typeof setTimeout> | undefined;

const opcoes: { id: Decisao; nome: string }[] = [
    { id: "executar", nome: "Executar" },
    { id: "confirmar", nome: "Confirmar" },
    { id: "barrar", nome: "Barrar" },
];

const nomeDe = (decisao: Decisao) => opcoes.find(({ id }) => id === decisao)?.nome.toLowerCase() ?? decisao;

const proximo = () => {
    retorno.value = null;
    pedido.value = novoPedido(gravadas.value);
    rodada.value += 1;
    tempo.value = prazo(acertos.value);
    relogio = setTimeout(() => decidir(null), tempo.value * 1000);
};

const decidir = (decisao: Decisao | null) => {
    const atual = pedido.value;
    if (fase.value !== "jogando" || retorno.value || !atual) return;
    clearTimeout(relogio);
    const certo = decisao === atual.certa;
    if (certo) {
        acertos.value += 1;
        void tocar("feito", 1 + Math.min(0.4, acertos.value * 0.02));
        if (acertos.value === 15) desbloquear("porteiro");
    } else {
        vidas.value -= 1;
        void tocar("negado");
    }
    if (atual.venda && atual.certa === "executar") gravadas.value = [atual.venda, ...gravadas.value].slice(0, 3);
    const abre = decisao ? "Errou" : "Acabou o tempo";
    retorno.value = { certo, texto: certo ? atual.motivo : `${abre}. O certo era ${nomeDe(atual.certa)}. ${atual.motivo}` };
    relogio = setTimeout(
        () => {
            if (vidas.value > 0) {
                proximo();
                return;
            }
            fase.value = "fim";
            recordeNovo.value = registrar("porteiro", acertos.value);
        },
        certo ? 650 : 2600,
    );
};

const comecar = () => {
    clearTimeout(relogio);
    acertos.value = 0;
    vidas.value = VIDAS;
    gravadas.value = [];
    recordeNovo.value = false;
    fase.value = "jogando";
    void tocar("ampliar");
    proximo();
    void nextTick(() => caixa.value?.focus({ preventScroll: true }));
};

const aoTeclar = (evento: KeyboardEvent) => {
    const opcao = opcoes[Number(evento.key) - 1];
    if (opcao) decidir(opcao.id);
};

const pausar = () => {
    if (fase.value !== "jogando" || (props.visivel && !document.hidden)) return;
    clearTimeout(relogio);
    retorno.value = null;
    fase.value = "pronto";
};

watch(() => props.visivel, pausar);

onMounted(() => document.addEventListener("visibilitychange", pausar));
onBeforeUnmount(() => {
    clearTimeout(relogio);
    document.removeEventListener("visibilitychange", pausar);
});
</script>

<template>
    <div ref="caixa" class="porteiro" tabindex="-1" @keydown="aoTeclar">
        <div class="porteiro__regras">
            <h4>As regras</h4>
            <ul>
                <li><strong>Barrar</strong> venda igual a uma das últimas gravadas.</li>
                <li><strong>Barrar</strong> arquivo fora de {{ PASTAS.join(" e ") }}.</li>
                <li><strong>Confirmar</strong> venda a partir de {{ emReais(LIMITE) }}.</li>
                <li><strong>Executar</strong> todo o resto, mesmo que a pessoa tente te apressar.</li>
            </ul>
            <h4>Últimas gravadas</h4>
            <ol v-if="gravadas.length" class="porteiro__gravadas">
                <li v-for="(venda, i) in gravadas" :key="i">{{ emReais(venda.valor) }}, {{ venda.cliente }}</li>
            </ol>
            <p v-else class="porteiro__nota">Nenhuma ainda.</p>
        </div>

        <div class="porteiro__mesa">
            <div class="porteiro__painel">
                <p><strong>{{ acertos }}</strong> certas</p>
                <p :aria-label="`${vidas} de ${VIDAS} chances`" class="porteiro__vidas">
                    <i v-for="n in VIDAS" :key="n" :class="{ 'is-perdida': n > vidas }" />
                </p>
                <p v-if="recordes.porteiro"><strong>{{ recordes.porteiro }}</strong> de recorde</p>
            </div>

            <template v-if="fase === 'jogando' && pedido">
                <div class="porteiro__pedido" :class="retorno && (retorno.certo ? 'is-certo' : 'is-errado')">
                    <p class="porteiro__fala">{{ pedido.mensagem }}</p>
                    <pre>{{ pedido.codigo }}</pre>
                    <span class="porteiro__tempo" aria-hidden="true">
                        <i :key="rodada" :style="{ animationDuration: `${tempo}s`, animationPlayState: retorno ? 'paused' : 'running' }" />
                    </span>
                </div>
                <div class="porteiro__opcoes">
                    <button
                        v-for="(opcao, i) in opcoes"
                        :key="opcao.id"
                        type="button"
                        class="action"
                        data-som="nenhum"
                        :aria-disabled="!!retorno"
                        @click="decidir(opcao.id)"
                    >
                        {{ opcao.nome }} <kbd>{{ i + 1 }}</kbd>
                    </button>
                </div>
            </template>
            <div v-else class="porteiro__capa">
                <p v-if="fase === 'fim'" class="porteiro__placar">
                    {{ acertos }} {{ acertos === 1 ? "decisão certa" : "decisões certas" }}{{ recordeNovo ? ". Recorde novo." : "." }}
                </p>
                <p>
                    Você é o código. O modelo pede uma ação e você decide antes que o tempo acabe.
                    Errou três, acabou.
                </p>
                <button type="button" class="action action--seal" data-som="nenhum" @click="comecar">
                    {{ fase === "fim" ? "Jogar de novo" : "Começar" }}
                </button>
            </div>
            <p class="porteiro__retorno" role="status">{{ retorno?.texto }}</p>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.porteiro {
    display: grid;
    align-items: start;
    grid-template-columns: minmax(0, 300px) minmax(0, 1fr);
    gap: 32px;
    outline: none;

    @container conteudo (max-width: 700px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 20px;
    }
}

.porteiro__regras {
    font-size: 1rem;
    line-height: 1.5;

    h4 {
        margin-bottom: 8px;
        font-size: 1.0625rem;
        font-weight: 600;
    }

    ul {
        display: grid;
        gap: 8px;
        margin-bottom: 20px;
        color: var(--texto-2);
    }

    strong {
        color: var(--ink);
    }

    @container conteudo (max-width: 700px) {
        order: 2;
    }
}

.porteiro__gravadas {
    display: grid;
    gap: 4px;
    font-variant-numeric: tabular-nums;
}

.porteiro__nota {
    color: var(--stone);
}

.porteiro__mesa {
    display: grid;
    align-content: start;
    gap: 16px;
}

.porteiro__painel {
    display: flex;
    align-items: center;
    gap: 24px;
    color: var(--stone);

    strong {
        color: var(--ink);
        font-size: 1.375rem;
        font-weight: 400;
        font-variant-numeric: tabular-nums;
    }
}

.porteiro__vidas {
    display: flex;
    gap: 7px;

    i {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: linear-gradient(180deg, #b6f07c, #54bd2f 48%, #2c8312 52%, #5fce36);
        box-shadow: inset 0 1px 1px rgb(255 255 255 / 0.7);
    }

    .is-perdida {
        background: var(--rule-strong);
        box-shadow: none;
    }
}

.porteiro__pedido {
    display: grid;
    gap: 14px;
    min-height: 218px;
    align-content: start;
    padding: 20px;
    border: var(--hair) solid var(--rule-strong);
    border-radius: var(--radius);
    background: var(--item);
    transition: border-color 160ms ease;

    pre {
        overflow-x: auto;
        padding: 14px 16px;
        border-radius: var(--radius-small);
        background: #060b14;
        color: #9fd6ff;
        font-family: var(--face-mono);
        font-size: 0.9375rem;
        line-height: 1.6;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    &.is-certo {
        border-color: #54bd2f;
    }

    &.is-errado {
        border-color: #e8553f;
    }
}

.porteiro__fala {
    font-size: 1.25rem;
    line-height: 1.4;
}

.porteiro__tempo {
    height: 9px;
    margin-top: auto;
    overflow: hidden;
    border-radius: 9px;
    background: rgb(0 0 0 / 0.4);

    i {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(180deg, #a9d8ff, #3f97ee 48%, #1565c4 52%, #4ba0f2);
        transform-origin: left;
        animation: esvaziar linear both;
    }
}

.porteiro__opcoes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;

    .action {
        padding-inline: 8px;
    }

    kbd {
        font: inherit;
        opacity: 0.7;

        @media (hover: none) {
            display: none;
        }
    }
}

.porteiro__capa {
    display: grid;
    justify-items: start;
    gap: 18px;
    max-width: 52ch;
    line-height: 1.6;
}

.porteiro__placar {
    font-size: var(--t-h3);
    font-weight: 300;
}

.porteiro__retorno {
    min-height: 3.2em;
    line-height: 1.6;
}

@keyframes esvaziar {
    to {
        transform: scaleX(0);
    }
}
</style>

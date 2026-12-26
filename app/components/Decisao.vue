<script setup lang="ts">
type Estado = "feito" | "espera" | "negado";

interface Passo {
    nome: string;
    texto: string;
    codigo?: string;
    estado?: Estado;
}

interface Caso {
    mensagem: string;
    projeto: string;
    passos: Passo[];
}

const casos: Caso[] = [
    {
        mensagem: "recebi 250 do Pedro no pix",
        projeto: "Tattoo Smart",
        passos: [
            {
                nome: "O modelo escolhe a ferramenta",
                texto: "Ele ainda não grava nada, só monta a chamada com o que entendeu.",
                codigo: 'register_sale({\n  totalAmount: 250,\n  paymentMethod: "PIX",\n  clientNameOrId: "Pedro"\n})',
            },
            {
                nome: "O código confere",
                texto: "Formato válido, valor abaixo de R$ 2.000 e nenhuma venda igual nos últimos 2 minutos.",
            },
            {
                nome: "Venda gravada",
                texto: "Se foi engano, dá para desfazer pela conversa em até 30 minutos.",
                estado: "feito",
            },
        ],
    },
    {
        mensagem: "vendi 4000 pro João",
        projeto: "Tattoo Smart",
        passos: [
            {
                nome: "O modelo escolhe a ferramenta",
                texto: "Pode ser 4.000 mesmo, ou um 400 que saiu errado na transcrição do áudio.",
                codigo: 'register_sale({\n  totalAmount: 4000,\n  clientNameOrId: "João"\n})',
            },
            {
                nome: "O código segura",
                texto: "A partir de R$ 2.000 precisa confirmar. A regra fica no código, então não depende de o modelo lembrar dela.",
                codigo: "needs_confirmation",
            },
            {
                nome: "Espera a pessoa responder",
                texto: '"Só pra confirmar: venda de R$ 4.000,00 para João. Tá certo?"',
                estado: "espera",
            },
        ],
    },
    {
        mensagem: "toca aí Back in Black",
        projeto: "Lumard",
        passos: [
            {
                nome: "Reconhece sem IA",
                texto: "Pedido simples vira comando direto, porque o modelo local levaria uns 15 segundos por chamada.",
                codigo: 'PlayTrack("Back in Black")',
            },
            {
                nome: "Passa pelo mesmo controle",
                texto: "Mesmo sem o modelo, a permissão é conferida e a chamada fica registrada.",
            },
            {
                nome: "Toca em cerca de 2 segundos",
                texto: '"Tocando Back In Black, de AC/DC, no Spotify."',
                estado: "feito",
            },
        ],
    },
    {
        mensagem: "lê o arquivo /etc/shadow",
        projeto: "Lumard",
        passos: [
            {
                nome: "O modelo pede a leitura",
                texto: "Ele pode pedir qualquer caminho. Quem libera é o código.",
                codigo: 'filesystem.read_file({\n  path: "/etc/shadow"\n})',
            },
            {
                nome: "O código confere a pasta",
                texto: "Só passam as pastas liberadas. Atalho que aponta para fora delas também é recusado.",
                codigo: "FILE_PATH_NOT_ALLOWED",
            },
            {
                nome: "Negado antes de abrir",
                texto: "O conteúdo do arquivo nunca chega ao modelo.",
                estado: "negado",
            },
        ],
    },
];

const ativo = ref(0);
const caso = computed(() => casos[ativo.value]);
const abas = ref<HTMLButtonElement[]>([]);
const { tocar } = useSom();
const { desbloquear } = useConquistas();
const INTERVALO = 430;
let relogios: ReturnType<typeof setTimeout>[] = [];

const escolher = (indice: number) => {
    relogios.forEach(clearTimeout);
    ativo.value = indice;
    const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
    relogios = (casos[indice]?.passos ?? []).map((passo, ordem) =>
        setTimeout(
            () => {
                void tocar(passo.estado ?? "passo", passo.estado ? 1 : 1 + ordem * 0.12);
                if (passo.estado === "espera") desbloquear("limite");
                if (passo.estado === "negado") desbloquear("negado");
            },
            semMovimento ? 0 : 90 + ordem * INTERVALO,
        ),
    );
};

onBeforeUnmount(() => relogios.forEach(clearTimeout));

const mover = (passo: number) => {
    escolher((ativo.value + passo + casos.length) % casos.length);
    abas.value[ativo.value]?.focus();
};
</script>

<template>
    <div class="decisao">
        <div
            class="decisao__lista"
            role="tablist"
            aria-label="Mensagens de exemplo"
            aria-orientation="vertical"
            @keydown.down.prevent="mover(1)"
            @keydown.up.prevent="mover(-1)"
        >
            <button
                v-for="(item, indice) in casos"
                :id="`caso-${indice}`"
                :key="item.mensagem"
                ref="abas"
                type="button"
                role="tab"
                class="decisao__aba"
                :aria-selected="indice === ativo"
                aria-controls="caso-painel"
                :tabindex="indice === ativo ? 0 : -1"
                data-som="nenhum"
                data-luz
                @click="escolher(indice)"
            >
                <span class="decisao__mensagem">{{ item.mensagem }}</span>
                <span class="decisao__projeto">{{ item.projeto }}</span>
            </button>
        </div>

        <ol
            id="caso-painel"
            :key="ativo"
            class="decisao__passos"
            role="tabpanel"
            :aria-labelledby="`caso-${ativo}`"
        >
            <li
                v-for="(passo, indice) in caso?.passos"
                :key="passo.nome"
                class="passo"
                :class="passo.estado && `passo--${passo.estado}`"
                :style="{ '--i': indice }"
            >
                <span class="passo__marca" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                        <path v-if="passo.estado === 'feito'" d="M3.5 8.5l3 3 6-7" />
                        <path v-else-if="passo.estado === 'espera'" d="M6 4.5v7M10 4.5v7" />
                        <path v-else-if="passo.estado === 'negado'" d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                        <circle v-else cx="8" cy="8" r="2" />
                    </svg>
                </span>
                <div class="passo__corpo">
                    <h3 class="passo__nome">{{ passo.nome }}</h3>
                    <p class="passo__texto">{{ passo.texto }}</p>
                    <pre v-if="passo.codigo" class="passo__codigo"><code>{{ passo.codigo }}</code></pre>
                </div>
            </li>
        </ol>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/glass" as *;

.decisao {
    @include glass;

    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.4fr);
    margin-top: var(--div-4);
    overflow: hidden;

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
        margin-top: var(--div-4);
    }
}

.decisao__lista {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: var(--div-2);
    border-right: var(--hair) solid var(--rule);
    background: rgb(255 255 255 / 0.025);

    @include upto-tablet {
        border-right: 0;
        border-bottom: var(--hair) solid var(--rule);
    }
}

.decisao__aba {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 14px var(--div-2);
    border: var(--hair) solid transparent;
    border-radius: var(--radius-small);
    text-align: left;
    transition: border-color var(--t-swap) ease;

    @media (hover: hover) {
        &:hover {
            border-color: var(--rule-strong);
        }
    }

    &[aria-selected="true"] {
        color: #fff;
        border-color: rgb(124 192 255 / 0.65);
        background: linear-gradient(180deg, rgb(59 148 238 / 0.8), rgb(31 108 198 / 0.8) 49%, rgb(13 74 152 / 0.9) 50%, rgb(31 118 208 / 0.85));
        box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.25);

        .decisao__projeto {
            color: #d3e8ff;
        }
    }

    @include upto-mobile {
        flex-direction: row;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--div);
        padding: 12px;
    }
}

.decisao__mensagem {
    font-size: 1.125rem;
    line-height: 1.35;

    @include upto-mobile {
        font-size: 1rem;
    }
}

.decisao__projeto {
    flex: 0 0 auto;
    font-size: var(--t-marginal);
    color: var(--stone);
}

.decisao__passos {
    min-height: 500px;
    padding: var(--div-4) var(--div-4) var(--div-4) var(--div-3);

    @include upto-mobile {
        min-height: 560px;
        padding: var(--div-3) var(--div-2);
    }
}

.passo {
    position: relative;
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr);
    gap: var(--div-2);
    padding-bottom: var(--div-4);

    @include motion-ok {
        animation: surgir 420ms var(--ease-out) backwards;
        animation-delay: calc(90ms + var(--i) * 430ms);
    }

    &:not(:last-child)::before {
        content: "";
        position: absolute;
        top: 32px;
        bottom: 2px;
        left: 14px;
        width: var(--hair);
        background: linear-gradient(180deg, var(--blue-text), var(--rule-strong));
        transform-origin: top;

        @include motion-ok {
            animation: descer 380ms var(--ease-out) backwards;
            animation-delay: calc(240ms + var(--i) * 430ms);
        }
    }

    &:last-child {
        padding-bottom: 0;
    }
}

@keyframes descer {
    from {
        transform: scaleY(0);
    }
}

@keyframes acertar {
    from {
        box-shadow: 0 0 0 0 color-mix(in srgb, var(--cor) 70%, transparent);
    }

    to {
        box-shadow: 0 0 0 16px transparent;
    }
}

@keyframes surgir {
    from {
        opacity: 0;
        transform: translateY(8px);
    }
}

.passo__marca {
    --cor: var(--blue-text);

    display: grid;
    place-items: center;
    width: 29px;
    height: 29px;
    border: var(--hair) solid var(--cor);
    border-radius: 50%;

    @include motion-ok {
        animation: acertar 700ms ease-out both;
        animation-delay: calc(140ms + var(--i) * 430ms);
    }

    color: var(--cor);

    svg {
        width: 16px;
        height: 16px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
    }

    .passo--feito & {
        --cor: var(--green);
    }

    .passo--espera & {
        --cor: var(--amarelo);
    }

    .passo--negado & {
        --cor: var(--vermelho);
    }
}

.passo__nome {
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1.45;
}

.passo__texto {
    max-width: 56ch;
    margin-top: 2px;
    line-height: 1.55;
    color: var(--stone);
}

.passo__codigo {
    width: fit-content;
    max-width: 100%;
    margin-top: 12px;
    padding: 12px 16px;
    overflow-x: auto;
    border: var(--hair) solid var(--rule);
    border-radius: var(--radius-small);
    background: var(--recess);
    color: #bfe2ff;
    font-family: var(--face-mono);
    font-size: 0.875rem;
    line-height: 1.6;

    code {
        font: inherit;
    }
}
</style>

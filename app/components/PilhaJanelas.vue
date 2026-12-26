<script setup lang="ts">
const janelas = [
    { id: "tattoo-smart", titulo: "Tattoo Smart, conversa no WhatsApp" },
    { id: "lumard", titulo: "Lumard, assistente local" },
    { id: "testes", titulo: "Casos de teste do agente" },
    { id: "timbra", titulo: "Timbra, streaming de música" },
    { id: "lunare", titulo: "Lunare, biblioteca de música" },
];

const total = janelas.length;
const ativa = ref(0);
const saindo = ref<number | null>(null);
const semTransicao = ref<number | null>(null);
const fechando = ref(false);
const ampliada = ref(false);
const mexeu = ref(false);
const { tocar } = useSom();
let relogio: ReturnType<typeof setTimeout> | undefined;

const posicao = (indice: number) => (indice - ativa.value + total) % total;

const limpar = () => {
    clearTimeout(relogio);
    mexeu.value = true;
    ampliada.value = false;
    fechando.value = false;
    saindo.value = null;
    semTransicao.value = null;
};

const proxima = () => {
    limpar();
    const atual = ativa.value;
    saindo.value = atual;
    ativa.value = (atual + 1) % total;
    relogio = setTimeout(() => {
        semTransicao.value = atual;
        saindo.value = null;
        relogio = setTimeout(() => {
            semTransicao.value = null;
        }, 60);
    }, 340);
};

const minimizar = () => {
    void tocar("restaurar");
    proxima();
};

const fechar = () => {
    void tocar("virar", 0.8);
    proxima();
    fechando.value = true;
};

const ampliar = () => {
    ampliada.value = !ampliada.value;
    inclinar(0, 0);
    void tocar(ampliada.value ? "ampliar" : "restaurar");
};

const avancar = () => {
    void tocar("virar");
    proxima();
};

const voltar = () => {
    void tocar("virar", 1.12);
    anterior();
};

const anterior = () => {
    limpar();
    ativa.value = (ativa.value - 1 + total) % total;
};

const trazer = (indice: number) => {
    if (indice === ativa.value) return;
    void tocar("virar", 1 + posicao(indice) * 0.05);
    if (posicao(indice) === 1) {
        proxima();
        return;
    }
    limpar();
    ativa.value = indice;
};

let inicioX = 0;
let inicioY = 0;
const aoTocar = (evento: TouchEvent) => {
    inicioX = evento.changedTouches[0]?.clientX ?? 0;
    inicioY = evento.changedTouches[0]?.clientY ?? 0;
};
const aoSoltar = (evento: TouchEvent) => {
    const dx = (evento.changedTouches[0]?.clientX ?? 0) - inicioX;
    const dy = (evento.changedTouches[0]?.clientY ?? 0) - inicioY;
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0) avancar();
    else voltar();
};

const eixo = ref<HTMLElement | null>(null);
let alvoX = 0;
let alvoY = 0;
let atualX = 0;
let atualY = 0;
let quadro = 0;

const animar = () => {
    atualX += (alvoX - atualX) * 0.09;
    atualY += (alvoY - atualY) * 0.09;
    eixo.value?.style.setProperty("--giro-x", `${atualX.toFixed(3)}deg`);
    eixo.value?.style.setProperty("--giro-y", `${atualY.toFixed(3)}deg`);
    const parado = Math.abs(alvoX - atualX) + Math.abs(alvoY - atualY) < 0.01;
    quadro = parado ? 0 : requestAnimationFrame(animar);
};

const inclinar = (x: number, y: number) => {
    alvoX = x;
    alvoY = y;
    if (!quadro) quadro = requestAnimationFrame(animar);
};

const aoMover = (evento: PointerEvent) => {
    if (evento.pointerType !== "mouse" || ampliada.value) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    inclinar(
        (0.5 - evento.clientY / innerHeight) * 7,
        (evento.clientX / innerWidth - 0.5) * 10,
    );
};

onMounted(() => addEventListener("pointermove", aoMover, { passive: true }));

onBeforeUnmount(() => {
    clearTimeout(relogio);
    cancelAnimationFrame(quadro);
    removeEventListener("pointermove", aoMover);
});
</script>

<template>
    <div
        class="pilha"
        role="group"
        aria-roledescription="carrossel"
        aria-label="Projetos em janelas"
        @keydown.right.prevent="avancar"
        @keydown.left.prevent="voltar"
        @keydown.esc="ampliada && ampliar()"
        @touchstart.passive="aoTocar"
        @touchend.passive="aoSoltar"
    >
        <div class="pilha__cena">
            <div ref="eixo" class="pilha__eixo" :class="{ 'tem-ampliada': ampliada }">
                <div
                    v-for="(janela, indice) in janelas"
                    :key="janela.id"
                    class="pilha__item"
                    :class="{
                        'is-frente': indice === ativa,
                        'is-saindo': indice === saindo,
                        'is-parada': indice === semTransicao,
                        'is-fechando': indice === saindo && fechando,
                        'is-ampliada': indice === ativa && ampliada,
                        'is-nova': indice === ativa && mexeu,
                    }"
                    :style="{ '--p': posicao(indice), zIndex: total - posicao(indice) + (indice === saindo ? total : 0) }"
                    :aria-hidden="indice !== ativa"
                    @click="trazer(indice)"
                >
                    <Janela
                        :titulo="janela.titulo"
                        :inert="indice !== ativa"
                        acoes
                        :ampliada="indice === ativa && ampliada"
                        @minimizar="minimizar"
                        @ampliar="ampliar"
                        @fechar="fechar"
                    >
                        <div v-if="janela.id === 'tattoo-smart'" class="conversa">
                            <p class="conversa__fala conversa__fala--cliente">
                                vendi 4000 pro João
                            </p>
                            <p class="conversa__passo">
                                <code>register_sale</code>
                                parado: valor acima de R$ 2.000
                            </p>
                            <p class="conversa__fala">
                                Só pra confirmar: venda de R$ 4.000,00 para João.
                                Tá certo? Responde "sim" que eu registro.
                            </p>
                            <p class="conversa__fala conversa__fala--cliente">sim</p>
                            <p class="conversa__passo conversa__passo--ok">
                                <code>register_sale</code>
                                venda gravada
                            </p>
                        </div>

                        <dl v-else-if="janela.id === 'lumard'" class="rotas">
                            <div>
                                <dt>"toca aí Back in Black"</dt>
                                <dd>Comando direto. Executa sem chamar o modelo.</dd>
                            </div>
                            <div>
                                <dt>"qual container caiu hoje?"</dt>
                                <dd>Vai para o agente, só com as ferramentas de infraestrutura.</dd>
                            </div>
                            <div>
                                <dt>"/private resume isso"</dt>
                                <dd>Modelo local no Ollama, sem pesquisa externa.</dd>
                            </div>
                            <div>
                                <dt>"lê o arquivo /etc/shadow"</dt>
                                <dd class="rotas__nao">Negado antes da leitura: fora das pastas liberadas.</dd>
                            </div>
                        </dl>

                        <table v-else-if="janela.id === 'testes'" class="casos">
                            <thead>
                                <tr><th>Mensagem</th><th>Ferramenta esperada</th></tr>
                            </thead>
                            <tbody>
                                <tr><td>recebi trezentos reais da Ana</td><td><code>register_sale</code></td></tr>
                                <tr><td>gastei 80 de tinta</td><td><code>register_expense</code></td></tr>
                                <tr><td>quem tá me devendo</td><td><code>query_pending</code></td></tr>
                                <tr><td>agenda o João sábado às 14h</td><td><code>create_appointment</code></td></tr>
                                <tr><td>cancela a sessão do Pedro</td><td><code>cancel_appointment</code></td></tr>
                                <tr><td>me manda a planilha do mês</td><td><code>generate_report</code></td></tr>
                            </tbody>
                        </table>

                        <img
                            v-else
                            class="pilha__imagem"
                            :src="`/images/${janela.id}.webp`"
                            width="1200"
                            height="750"
                            alt=""
                            decoding="async"
                        />
                    </Janela>
                </div>
            </div>
        </div>

        <div class="pilha__controles">
            <button class="action pilha__botao" type="button" aria-label="Janela anterior" data-som="nenhum" @click="voltar">
                <Mark name="arrow-left" :size="15" />
            </button>
            <button class="action pilha__botao" type="button" aria-label="Próxima janela" data-som="nenhum" @click="avancar">
                <Mark name="arrow-right" :size="15" />
            </button>
            <p class="pilha__nome" aria-live="polite">{{ janelas[ativa]?.titulo }}</p>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.pilha {
    --largura: min(560px, 40vw);
    --dx: 74px;
    --dy: -50px;
    --dz: -150px;

    min-width: 0;

    @include upto-tablet {
        --largura: min(560px, 68vw);
    }

    @include upto-mobile {
        --largura: 78vw;
        --dx: 13px;
        --dy: -30px;
        --dz: -80px;
    }
}

.pilha__cena {
    perspective: 1500px;
    perspective-origin: 40% 30%;
    padding-top: 150px;

    @include upto-mobile {
        padding-top: 96px;
    }
}

.pilha__eixo {
    position: relative;
    width: var(--largura);
    aspect-ratio: 560 / 384;
    transform: rotateY(calc(-20deg + var(--giro-y, 0deg))) rotateX(calc(5deg + var(--giro-x, 0deg)));
    transform-style: preserve-3d;

    @include upto-mobile {
        aspect-ratio: 300 / 345;
        transform: rotateY(-9deg) rotateX(4deg);
    }
}

.pilha__item {
    position: absolute;
    inset: 0;
    cursor: pointer;
    transform: translate3d(
        calc(var(--p) * var(--dx)),
        calc(var(--p) * var(--dy)),
        calc(var(--p) * var(--dz))
    );
    transition: transform 620ms var(--ease-out), opacity 300ms ease;

    @include motion-ok {
        animation: empilhar 900ms var(--ease-out) backwards;
        animation-delay: calc((4 - var(--p)) * 60ms);
    }

    &.is-frente {
        cursor: default;
    }

    &.is-saindo {
        opacity: 0;
        transform: translate3d(-90px, 46px, 190px);
        transition: transform 340ms cubic-bezier(0.4, 0, 0.7, 0.4), opacity 280ms ease 40ms;
        pointer-events: none;
    }

    &.is-fechando {
        transform: translate3d(0, 0, -120px) rotateX(-8deg) scale(0.94);
        transition: transform 240ms ease, opacity 200ms ease;
    }

    &.is-ampliada {
        transform: translate3d(64px, -30px, 60px) rotateX(-5deg) rotateY(20deg) scale(1.05);

        @include upto-mobile {
            transform: translate3d(4px, -14px, 40px) rotateX(-4deg) rotateY(9deg) scale(1.06);
        }
    }

    .tem-ampliada &:not(.is-ampliada) {
        opacity: 0.3;
    }

    &.is-parada {
        opacity: 0;
        transition: none;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }

    > :deep(.janela) {
        height: 100%;
        backdrop-filter: none;
        background: linear-gradient(180deg, rgb(14 22 38 / 0.94), rgb(12 34 68 / 0.92));
    }
}

.is-nova > :deep(.janela)::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(105deg, transparent 38%, rgb(190 226 255 / 0.2) 49%, rgb(255 255 255 / 0.05) 54%, transparent 60%) no-repeat;
    background-size: 300% 100%;
    background-position: -60% 0;
    pointer-events: none;

    @include motion-ok {
        animation: reflexo 1000ms ease-out 160ms backwards;
    }
}

@keyframes reflexo {
    from {
        background-position: 130% 0;
    }
}

@keyframes empilhar {
    from {
        transform: translate3d(calc(var(--p) * var(--dx) + 160px), calc(var(--p) * var(--dy) - 40px), -900px);
    }
}

.pilha__imagem {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: left top;
}

.conversa {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
    height: 100%;
    padding: 18px 22px;
    font-size: 1rem;
    line-height: 1.45;

    @include upto-mobile {
        gap: 9px;
        padding: 12px;
        font-size: 0.875rem;
    }
}

.conversa__fala {
    align-self: flex-start;
    max-width: 82%;
    padding: 9px 13px;
    border-radius: 9px;
    background: #172133;

    &--cliente {
        align-self: flex-end;
        background: #12509c;
    }
}

.conversa__passo {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    color: var(--stone);
    font-size: 0.875rem;

    code {
        color: var(--blue-text);
    }

    &--ok {
        color: var(--green);
    }

    @include upto-mobile {
        font-size: 0.8125rem;
    }
}

.rotas {
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    height: 100%;
    padding: 10px 24px;

    dt {
        font-weight: 600;
        font-size: 1.0625rem;
    }

    dd {
        margin-top: 2px;
        font-size: 0.9375rem;
        line-height: 1.4;
        color: var(--stone);
    }

    .rotas__nao {
        color: #ff9d8a;
    }

    @include upto-mobile {
        padding: 8px 14px;

        dt {
            font-size: 0.9375rem;
        }

        dd {
            font-size: 0.8125rem;
        }
    }
}

.casos {
    width: 100%;
    height: 100%;
    border-collapse: collapse;
    font-size: 0.9375rem;

    th,
    td {
        padding: 6px 18px;
        text-align: left;
    }

    th {
        font-size: 0.8125rem;
        font-weight: 400;
        color: var(--stone);
        background: rgb(255 255 255 / 0.05);
    }

    tr + tr td {
        border-top: var(--hair) solid var(--rule);
    }

    code {
        color: var(--blue-text);
        font-size: 0.8125rem;
    }

    @include upto-mobile {
        font-size: 0.8125rem;

        th,
        td {
            padding: 4px 10px;
        }

        code {
            font-size: 0.6875rem;
        }
    }
}

code {
    font-family: var(--face-mono);
    font-size: 0.8125rem;
}

.pilha__controles {
    position: relative;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: var(--div);
    margin-top: var(--div-6);

    @include upto-mobile {
        margin-top: var(--div-3);
    }
}

.pilha__botao {
    width: 46px;
    padding: 0;
}

.pilha__nome {
    margin-left: var(--div);
    color: var(--stone);
    font-size: 0.9375rem;
}
</style>

<script setup lang="ts">
useSeoMeta({
    title: "Links | Samuel Conradt",
    description:
        "Projetos, blog, currículo e contato de Samuel Conradt, engenheiro de IA e desenvolvedor full stack.",
});

const paginas = [
    {
        nome: "O exemplo do vídeo",
        detalhe: "Toque em \"vendi 4000 pro João\" e veja o código segurar a venda.",
        icone: "como-funciona",
        to: "/#como-funciona",
    },
    {
        nome: "Projetos",
        detalhe: "Os agentes e sistemas que eu fiz.",
        icone: "projetos",
        to: "/#projetos",
    },
    {
        nome: "Blog",
        detalhe: "Textos sobre IA e programação.",
        icone: "blog",
        to: "/blog",
    },
    {
        nome: "Jogos",
        detalhe: "Basquete, campo minado e o porteiro da IA.",
        icone: "jogos",
        to: "/#jogos",
    },
    {
        nome: "Currículo",
        detalhe: "Experiência e tecnologias, pronto para salvar em PDF.",
        icone: "curriculo",
        to: "/curriculo",
    },
];
</script>

<template>
    <div class="plate">
        <div class="plate__frame">
            <div class="links">
                <header class="links__topo">
                    <img src="/images/samuel.webp" width="720" height="720" alt="" />
                    <div>
                        <h1>Samuel Conradt</h1>
                        <p>Engenheiro de IA e desenvolvedor full stack. Explico IA e código com meu avatar 3D.</p>
                    </div>
                </header>

                <section class="links__pedido" aria-labelledby="links-pedido">
                    <h2 id="links-pedido">Precisa de um agente de IA ou de um sistema?</h2>
                    <p>Eu desenvolvo pela Redstone Web, minha empresa.</p>
                    <div class="links__acoes">
                        <a
                            class="action action--seal"
                            href="https://api.whatsapp.com/send?phone=5548999270576"
                            target="_blank"
                            rel="noopener"
                        >
                            Chamar no WhatsApp
                        </a>
                        <a class="action" href="https://www.redstoneweb.com.br/" target="_blank" rel="noopener">
                            Ver a Redstone Web
                        </a>
                    </div>
                </section>

                <ul class="links__lista">
                    <li v-for="item in paginas" :key="item.to">
                        <NuxtLink class="links__item" :to="item.to">
                            <img :src="`/images/icones/${item.icone}.webp`" width="44" height="44" alt="" />
                            <span class="links__texto">
                                <strong>{{ item.nome }}</strong>
                                <span>{{ item.detalhe }}</span>
                            </span>
                            <Mark name="arrow-right" :size="13" />
                        </NuxtLink>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../../styles/mixins/glass" as *;
@use "../../styles/mixins/media" as *;

.links {
    display: grid;
    gap: var(--div-3);
    max-width: 600px;
    margin-inline: auto;
}

.links__topo {
    display: flex;
    align-items: center;
    gap: var(--div-3);

    img {
        flex: 0 0 auto;
        width: 96px;
        height: 96px;
        border: 3px solid rgb(190 220 255 / 0.55);
        border-radius: 14px;
        box-shadow: 0 6px 20px rgb(0 10 30 / 0.45);
        object-fit: cover;
    }

    h1 {
        font-size: clamp(1.75rem, 7vw, 2.25rem);
        font-weight: 300;
        line-height: 1.15;
        letter-spacing: var(--track-display);
    }

    p {
        margin-top: 6px;
        line-height: 1.45;
        color: var(--stone);
        text-wrap: pretty;
    }
}

.links__pedido {
    @include glass;

    padding: var(--div-3);

    h2 {
        font-size: 1.25rem;
        font-weight: 600;
        line-height: 1.3;
        text-wrap: balance;
    }

    p {
        margin-block: 6px var(--div-2);
        color: var(--stone);
    }
}

.links__acoes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
    }
}

.links__lista {
    @include glass;

    overflow: hidden;

    li + li {
        border-top: var(--hair) solid var(--rule);
    }
}

.links__item {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    align-items: center;
    gap: 14px;
    padding: 14px 18px;
    color: var(--ink);
    transition: background-color var(--t-swap) ease;

    @media (hover: hover) {
        &:hover {
            background-color: rgb(120 180 255 / 0.12);
        }
    }

    &:active {
        background-color: rgb(120 180 255 / 0.18);
    }

    &:focus-visible {
        outline-offset: -3px;
    }

    img {
        width: 44px;
        height: 44px;
        object-fit: contain;
    }
}

.links__texto {
    display: grid;
    gap: 2px;
    line-height: 1.35;

    strong {
        font-size: 1.125rem;
        font-weight: 600;
    }

    span {
        font-size: 0.9375rem;
        color: var(--stone);
    }
}
</style>

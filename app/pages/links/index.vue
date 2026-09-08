<script setup lang="ts">
useHead({
    title: "Links — Samuel Conradt do Amaral",
    meta: [{ name: "robots", content: "index, follow" }],
});

const pessoais = [
    { label: "Portfólio", detail: "samuel.redstoneweb.com.br", to: "/" },
    {
        label: "GitHub",
        detail: "github.com/SameDev",
        to: "https://github.com/SameDev",
        externo: true,
    },
    {
        label: "LinkedIn",
        detail: "linkedin.com/in/samuel-conradt",
        to: "https://www.linkedin.com/in/samuel-conradt-b5a77b27a",
        externo: true,
    },
    {
        label: "Instagram",
        detail: "@13samuelconradt",
        to: "https://www.instagram.com/13samuelconradt/",
        externo: true,
    },
    {
        label: "WhatsApp",
        detail: "contato pessoal",
        to: "https://api.whatsapp.com/send?phone=5548999270576",
        externo: true,
    },
];
</script>

<template>
    <div class="plate">
        <div class="plate__frame">
            <Rail ticks>
                <span class="rail__entry rail__plate-no">Índice</span>
                <span class="rail__entry">Links</span>
            </Rail>

            <div class="plate__body links">
                <h1 class="plate-title links__titulo">Índice de links</h1>
                <div class="rule links__rule" />

                <ul class="links__lista">
                    <li v-for="item in pessoais" :key="item.label">
                        <component
                            :is="item.externo ? 'a' : 'NuxtLink'"
                            class="links__item"
                            v-bind="
                                item.externo
                                    ? {
                                          href: item.to,
                                          target: '_blank',
                                          rel: 'noopener',
                                      }
                                    : { to: item.to }
                            "
                        >
                            <span class="links__label">{{ item.label }}</span>
                            <span class="links__detail">{{ item.detail }}</span>
                            <Mark name="arrow-right" :size="13" />
                        </component>
                    </li>
                </ul>

                <section class="desvio">
                    <p class="desvio__label">Serviço e orçamento</p>
                    <p class="desvio__texto">
                        Projeto sob contrato, site ou sistema para a sua
                        empresa: isso é atendido pela RedstoneWeb, não por
                        este perfil.
                    </p>
                    <a
                        class="action action--seal"
                        href="https://www.redstoneweb.com.br/"
                        target="_blank"
                        rel="noopener"
                    >
                        Ir para a RedstoneWeb
                        <Mark name="arrow-right" :size="13" />
                    </a>
                </section>
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
@use "../../styles/mixins/media" as *;
@use "../../styles/mixins/marginalia" as *;

.links {
    max-width: 640px;
}

.links__titulo {
    font-size: clamp(2.2rem, 6vw, 4rem);
    font-stretch: 70%;
}

.links__rule {
    margin-block: var(--div-3) var(--div-4);
}

.links__item {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: baseline;
    gap: var(--div-2);
    padding-block: var(--div-3);
    min-height: 56px;
    border-top: var(--hair) solid var(--rule);
    color: var(--stone);
    transition: color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        color: var(--ink);
    }
}

.links__label {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-h4);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
    color: var(--ink);
}

.links__detail {
    @include marginal-type;

    text-transform: none;
    letter-spacing: 0.02em;

    @include upto-mobile {
        display: none;
    }
}

.desvio {
    margin-top: var(--div-8);
    padding-top: var(--div-3);
    border-top: var(--hair-heavy) solid var(--rule-strong);
}

.desvio__label {
    @include marginal-type;

    margin-bottom: var(--div-2);
}

.desvio__texto {
    font-family: var(--face-read);
    font-size: var(--t-body);
    line-height: var(--lh-body);
    color: var(--stone);
    max-width: 52ch;
    margin-bottom: var(--div-3);
}
</style>

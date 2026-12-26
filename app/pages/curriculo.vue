<script setup lang="ts">
useSeoMeta({
    title: "Currículo de Samuel Conradt | Engenheiro de IA e full stack",
    description:
        "Onde Samuel Conradt trabalhou, o que fez e com quais tecnologias. Engenheiro de IA e desenvolvedor full stack em Criciúma, SC.",
});

const imprimir = () => print();
</script>

<template>
    <div class="plate__frame curriculo">
        <div class="curriculo__acoes">
            <button type="button" class="action action--seal" @click="imprimir">Salvar em PDF</button>
            <NuxtLink class="action" to="/">Voltar ao site</NuxtLink>
        </div>

        <article class="folha">
            <header>
                <h1>Samuel Conradt do Amaral</h1>
                <p class="folha__cargo">Engenheiro de IA e desenvolvedor full stack</p>
                <p>
                    Criciúma, SC.
                    <a :href="`mailto:${contato.email}`">{{ contato.email }}</a>,
                    <a :href="contato.linkedin">LinkedIn</a>,
                    <a :href="contato.github">github.com/SameDev</a>
                </p>
            </header>

            <p class="folha__resumo">
                Faço agentes de IA e o sistema em volta deles, da API à tela. Curso Ciência da
                Computação e toco a Redstone Web, em Criciúma.
            </p>

            <section>
                <h2>Experiência</h2>
                <div v-for="item in experiencias" :key="item.period" class="folha__item">
                    <h3>{{ item.role }}</h3>
                    <p class="folha__quando">{{ item.period }}</p>
                    <ul>
                        <li v-for="entrada in item.entries" :key="entrada">{{ entrada }}</li>
                    </ul>
                    <p class="folha__stack">{{ item.stack }}</p>
                </div>
            </section>

            <section>
                <h2>Projetos</h2>
                <div v-for="item in projetos" :key="item.id" class="folha__item">
                    <h3>{{ item.titulo }}</h3>
                    <p class="folha__quando">{{ item.situacao }}</p>
                    <p>{{ item.resumo }}</p>
                    <ul>
                        <li v-for="ponto in item.pontos.slice(0, 2)" :key="ponto">{{ ponto }}</li>
                    </ul>
                    <p class="folha__stack">{{ item.stack }}</p>
                </div>
            </section>
        </article>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.curriculo {
    max-width: 960px;
    padding-block: var(--div-4) var(--div-8);
}

.curriculo__acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: var(--div-3);
}

.folha {
    padding: 56px 64px;
    border-radius: 4px;
    background: #fff;
    box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.6);
    color: #16202c;
    line-height: 1.5;

    a {
        color: #0a55a8;
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }

    h1 {
        font-size: 2.25rem;
        font-weight: 300;
        line-height: 1.15;
    }

    h2 {
        margin-top: 32px;
        padding-bottom: 6px;
        border-bottom: 1px solid #9fb6cb;
        color: #0a55a8;
        font-size: 1.25rem;
        font-weight: 600;
    }

    h3 {
        font-size: 1.0625rem;
        font-weight: 600;
    }

    ul {
        margin-top: 4px;
        padding-left: 18px;
        list-style: disc;
    }

    @include upto-mobile {
        padding: 28px 20px;
    }
}

.folha__cargo {
    margin-bottom: 6px;
    font-size: 1.1875rem;
}

.folha__resumo {
    margin-top: 20px;
    max-width: 68ch;
}

.folha__item {
    margin-top: 16px;
    break-inside: avoid;
}

.folha__quando,
.folha__stack {
    font-size: 0.9375rem;
    color: #4a5b6c;
}

.folha__stack {
    margin-top: 4px;
}

@media print {
    .curriculo {
        max-width: none;
        padding: 0;
    }

    .curriculo__acoes {
        display: none;
    }

    .folha {
        padding: 0;
        box-shadow: none;
        font-size: 10.5pt;
        line-height: 1.4;
    }
}
</style>

<style lang="scss">
@page {
    margin: 14mm 16mm;
}

@media print {
    html,
    body,
    .surface {
        background: #fff !important;
    }

    .surface::before,
    .header,
    .colofao {
        display: none !important;
    }
}
</style>

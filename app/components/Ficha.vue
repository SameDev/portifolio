<script setup lang="ts">
defineProps<{
    id: string;
    titulo: string;
    situacao: string;
    resumo: string;
    pontos: string[];
    stack: string;
    imagem?: string;
    link?: { href: string; texto: string };
    segundoLink?: { href: string; texto: string };
}>();
</script>

<template>
    <article :id="id" class="ficha" data-luz>
        <header class="ficha__topo">
            <h3 class="ficha__titulo">{{ titulo }}</h3>
            <p class="ficha__situacao">{{ situacao }}</p>
            <Janela v-if="imagem" class="ficha__janela" :titulo="titulo">
                <img
                    :src="imagem"
                    width="1200"
                    height="750"
                    :alt="`Tela do ${titulo}`"
                    loading="lazy"
                    decoding="async"
                />
            </Janela>
        </header>

        <div class="ficha__corpo">
            <p class="ficha__resumo">{{ resumo }}</p>
            <ul class="ficha__pontos">
                <li v-for="ponto in pontos" :key="ponto">{{ ponto }}</li>
            </ul>
            <p class="ficha__stack">{{ stack }}</p>
            <div v-if="link" class="ficha__links">
                <a class="action action--quiet" :href="link.href" target="_blank" rel="noopener">
                    {{ link.texto }}
                    <Mark name="arrow-right" :size="13" />
                </a>
                <a
                    v-if="segundoLink"
                    class="action action--quiet"
                    :href="segundoLink.href"
                    target="_blank"
                    rel="noopener"
                >
                    {{ segundoLink.texto }}
                    <Mark name="arrow-right" :size="13" />
                </a>
            </div>
        </div>
    </article>
</template>

<style scoped lang="scss">
@use "../styles/mixins/glass" as *;
@use "../styles/mixins/media" as *;

.ficha {
    --luz: 420px;
    --luz-forca: 0.1;

    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.4fr);
    gap: var(--div-2) var(--div-6);
    padding: var(--div-6) var(--div-4);
    scroll-margin-top: 72px;

    & + & {
        border-top: var(--hair) solid var(--rule);
    }

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
    }

    @include upto-mobile {
        padding: var(--div-4) 20px;
    }
}

.ficha__titulo {
    font-size: clamp(1.75rem, 2.8vw, 2.375rem);
    font-weight: 300;
    line-height: var(--lh-heading);
    letter-spacing: var(--track-display);
}

.ficha__situacao {
    max-width: 30ch;
    margin-top: var(--div);
    color: var(--stone);
    line-height: 1.5;

    @include upto-tablet {
        max-width: none;
    }
}

.ficha__janela {
    @include abrir-ao-rolar;

    max-width: 380px;
    margin-top: var(--div-3);

    img {
        width: 100%;
        height: auto;
    }
}

.ficha__resumo {
    max-width: 62ch;
    font-size: 1.1875rem;
    line-height: 1.55;
    text-wrap: pretty;
}

.ficha__pontos {
    display: grid;
    gap: 10px;
    max-width: 64ch;
    margin-top: var(--div-3);

    li {
        position: relative;
        padding-left: 22px;
        color: #c5d0e0;
        line-height: 1.55;

        &::before {
            content: "";
            position: absolute;
            top: 0.62em;
            left: 2px;
            width: 7px;
            height: 7px;
            border-radius: 1px;
            background: linear-gradient(180deg, #8fd0ff, #1668c8);
        }
    }
}

.ficha__stack {
    margin-top: var(--div-3);
    font-size: 0.9375rem;
    color: var(--stone);
}

.ficha__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--div-4);
    margin-top: var(--div);
}
</style>

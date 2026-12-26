<script setup lang="ts">
defineProps<{ visivel: boolean }>();
</script>

<template>
    <div :class="{ 'is-visivel': visivel }">
        <h2 class="contato__titulo">
            Tem uma vaga ou um projeto com IA? Me escreve.
        </h2>
        <div class="contato__acoes">
            <a class="action action--seal" :href="`mailto:${contato.email}`">
                Mandar e-mail
            </a>
            <a
                class="action"
                :href="contato.linkedin"
                target="_blank"
                rel="noopener"
            >
                LinkedIn
            </a>
            <a class="action" :href="contato.github" target="_blank" rel="noopener">
                GitHub
            </a>
            <NuxtLink class="action" to="/curriculo">Currículo</NuxtLink>
        </div>
        <p class="contato__nota">
            Se for projeto para a sua empresa, com contrato, é pela
            <a href="https://www.redstoneweb.com.br/" target="_blank" rel="noopener">Redstone Web</a>,
            minha empresa.
        </p>
        <p class="contato__fim">Samuel Conradt do Amaral, Criciúma, SC. {{ contato.email }}</p>
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.is-visivel .action--seal {
    @include motion-ok {
        animation: chamar 1100ms ease-out 350ms 2;
    }
}

@keyframes chamar {
    from {
        box-shadow: 0 0 0 0 rgb(92 184 255 / 0.65);
    }

    to {
        box-shadow: 0 0 0 20px rgb(92 184 255 / 0);
    }
}

.contato__titulo {
    max-width: 20ch;
    font-size: clamp(2.125rem, 4.6vw, 3.75rem);
    font-weight: 300;
    line-height: 1.1;
    letter-spacing: var(--track-display);
    text-wrap: balance;
}

.contato__acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: var(--div-4);
}

.contato__nota {
    margin-top: var(--div-4);
    color: var(--texto-2);

    a {
        color: var(--blue-text);
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }
}

.contato__fim {
    margin-top: var(--div-8);
    font-size: 0.9375rem;
    color: var(--stone);
}
</style>

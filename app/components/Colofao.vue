<script setup lang="ts">
const rodape = ref<HTMLElement | null>(null);
const visivel = ref(false);
let observador: IntersectionObserver | undefined;

onMounted(() => {
    observador = new IntersectionObserver(
        ([entrada]) => {
            visivel.value = entrada?.isIntersecting ?? false;
        },
        { threshold: 0.6 },
    );
    if (rodape.value) observador.observe(rodape.value);
});

onBeforeUnmount(() => observador?.disconnect());
</script>

<template>
    <footer id="contato" ref="rodape" class="colofao" :class="{ 'is-visivel': visivel }">
        <div class="colofao__frame">
            <h2 class="colofao__titulo">
                Tem uma vaga ou um sistema que precisa de IA funcionando?
            </h2>
            <div class="colofao__acoes">
                <a class="action action--seal" href="mailto:conradtsamuel@gmail.com">
                    Mandar e-mail
                </a>
                <a
                    class="action"
                    href="https://www.linkedin.com/in/samuel-conradt-b5a77b27a"
                    target="_blank"
                    rel="noopener"
                >
                    LinkedIn
                </a>
                <a class="action" href="https://github.com/SameDev" target="_blank" rel="noopener">
                    GitHub
                </a>
            </div>
            <p class="colofao__nota">
                Projeto para a sua empresa, com contrato, é pela
                <a href="https://www.redstoneweb.com.br/" target="_blank" rel="noopener">Redstone Web</a>,
                minha empresa.
            </p>
            <p class="colofao__fim">Samuel Conradt do Amaral, Criciúma, SC. conradtsamuel@gmail.com</p>
        </div>
    </footer>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.colofao {
    display: flex;
    align-items: center;
    min-height: calc(100dvh - 57px);
    scroll-margin-top: 57px;
    border-top: var(--hair) solid rgb(120 170 235 / 0.24);
    background: linear-gradient(180deg, rgb(4 7 13 / 0.35), rgb(4 7 13 / 0.8));
}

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

.colofao__frame {
    width: 100%;
    max-width: 1280px;
    margin-inline: auto;
    padding: var(--div-8) var(--div-4) var(--div-4);

    @include upto-mobile {
        padding: var(--div-8) 20px var(--div-3);
    }
}

.colofao__titulo {
    max-width: 20ch;
    font-size: clamp(2.125rem, 4.6vw, 3.75rem);
    font-weight: 300;
    line-height: 1.1;
    letter-spacing: var(--track-display);
    text-wrap: balance;
}

.colofao__acoes {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: var(--div-4);
}

.colofao__nota {
    margin-top: var(--div-4);
    color: #c5d0e0;

    a {
        color: var(--blue-text);
        text-decoration: underline;
        text-underline-offset: 0.2em;
    }
}

.colofao__fim {
    margin-top: var(--div-8);
    font-size: 0.9375rem;
    color: var(--stone);
}
</style>

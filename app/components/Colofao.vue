<script setup lang="ts">
const config = useRuntimeConfig();
const buildDate = computed(() => {
    const raw = config.public.buildDate as string;
    return raw ? raw.slice(0, 10).split("-").reverse().join(".") : "";
});

const route = useRoute();
const serial = computed(
    () => `SCA-${route.path === "/" ? "FRONT" : route.path.replace(/\W+/g, "-").toUpperCase().slice(1, 18)}`,
);
</script>

<template>
    <footer id="contato" class="colofao">
        <div class="colofao__frame">
            <div class="colofao__block">
                <h2 class="colofao__title">Samuel Conradt do Amaral</h2>
                <p class="colofao__prose">
                    Desenvolvedor full stack e AI developer. Disponível para
                    conversar sobre vaga, projeto ou o que você está
                    construindo.
                </p>
            </div>

            <div class="colofao__block">
                <p class="colofao__label">Contato</p>
                <ul class="colofao__links">
                    <li>
                        <a href="mailto:conradtsamuel@gmail.com">
                            conradtsamuel@gmail.com
                        </a>
                    </li>
                    <li>
                        <a
                            href="https://github.com/SameDev"
                            target="_blank"
                            rel="noopener"
                        >
                            github.com/SameDev
                        </a>
                    </li>
                    <li>
                        <a
                            href="https://www.linkedin.com/in/samuel-conradt-b5a77b27a"
                            target="_blank"
                            rel="noopener"
                        >
                            linkedin.com/in/samuel-conradt
                        </a>
                    </li>
                </ul>
            </div>

            <div class="colofao__block">
                <p class="colofao__label">Contratar um projeto</p>
                <p class="colofao__prose colofao__prose--tight">
                    Site, sistema ou software sob contrato é atendido pela
                    minha empresa.
                </p>
                <a
                    class="action action--quiet colofao__route"
                    href="https://www.redstoneweb.com.br/"
                    target="_blank"
                    rel="noopener"
                >
                    RedstoneWeb
                    <Mark name="arrow-right" :size="13" />
                </a>
            </div>

            <div class="colofao__block colofao__block--serial">
                <Barcode :serial="serial" />
                <p class="colofao__serial">
                    <span>{{ serial }}</span>
                    <span v-if="buildDate">ED. {{ buildDate }}</span>
                </p>
            </div>
        </div>
    </footer>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.colofao {
    border-top: var(--hair) solid var(--rule);
    padding: var(--div-8) var(--div-3) var(--div-6);
}

.colofao__frame {
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr 0.8fr;
    gap: var(--div-6) var(--div-4);
    max-width: 1440px;
    margin-inline: auto;

    @include upto-tablet {
        grid-template-columns: 1fr 1fr;
    }

    @include upto-mobile {
        grid-template-columns: 1fr;
        gap: var(--div-4);
    }
}

.colofao__title {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-h4);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
    margin-bottom: var(--div-2);
}

.colofao__label {
    @include marginal-type;

    margin-bottom: var(--div-2);
    padding-bottom: var(--div);
    border-bottom: var(--hair) solid var(--rule);
}

.colofao__prose {
    font-family: var(--face-read);
    font-size: var(--t-body);
    line-height: var(--lh-body);
    color: var(--stone);
    max-width: 42ch;
}

.colofao__prose--tight {
    margin-bottom: var(--div-2);
}

.colofao__links {
    display: flex;
    flex-direction: column;
    gap: var(--div);
}

.colofao__links a {
    @include marginal-type;

    display: inline-block;
    text-transform: none;
    letter-spacing: 0.02em;
    color: var(--ink);
    border-bottom: var(--hair) solid var(--rule-strong);
    transition: border-color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        border-bottom-color: var(--seal-text);
    }
}

.colofao__route {
    margin-top: var(--div);
}

.colofao__block--serial {
    display: flex;
    flex-direction: column;
    gap: var(--div);
    align-items: flex-start;
}

.colofao__serial {
    @include marginal-type;

    display: flex;
    flex-direction: column;
    gap: 2px;
}
</style>

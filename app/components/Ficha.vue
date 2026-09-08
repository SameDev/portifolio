<script setup lang="ts">
defineProps<{
    serial: string;
    kind: "OBRA" | "PAPER" | "EXPERIMENTO";
    title: string;
    description: string;
    materials: string;
    dating: string;
    link: string;
    state?: string;
}>();
</script>

<template>
    <article class="ficha">
        <header class="ficha__head">
            <span class="ficha__serial" data-numeral>{{ serial }}</span>
            <Seal variant="quiet">{{ kind }}</Seal>
            <Seal v-if="state" variant="hollow">{{ state }}</Seal>
        </header>

        <h3 class="ficha__title">
            <a :href="link" target="_blank" rel="noopener">{{ title }}</a>
        </h3>

        <p class="ficha__description">{{ description }}</p>

        <dl class="ficha__fields">
            <div class="ficha__field">
                <dt>Materiais</dt>
                <dd>{{ materials }}</dd>
            </div>
            <div class="ficha__field">
                <dt>Datação</dt>
                <dd data-numeral>{{ dating }}</dd>
            </div>
        </dl>

        <a class="ficha__go" :href="link" target="_blank" rel="noopener">
            <span>Consultar</span>
            <Mark name="arrow-right" :size="13" />
        </a>
    </article>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.ficha {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    grid-template-areas:
        "head fields"
        "title fields"
        "desc fields"
        "go fields";
    column-gap: var(--div-6);
    padding-block: var(--div-6);
    border-top: var(--hair) solid var(--rule);

    @include upto-tablet {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "head" "title" "desc" "fields" "go";
        row-gap: var(--div-2);
        padding-block: var(--div-4);
    }
}

.ficha__head {
    grid-area: head;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--div);
    margin-bottom: var(--div-2);
}

.ficha__serial {
    @include marginal-type;

    color: var(--ink);
    font-weight: 700;
}

.ficha__title {
    grid-area: title;
    font-family: var(--face-display);
    font-stretch: 74%;
    font-weight: 700;
    font-size: clamp(1.9rem, 4.2vw, 3.4rem);
    line-height: var(--lh-heading);
    letter-spacing: var(--track-display);
    text-transform: uppercase;
    margin-bottom: var(--div-2);

    a {
        border-bottom: var(--hair-heavy) solid transparent;
        transition: border-color var(--t-swap) ease;
    }

    a:hover,
    a:focus-visible {
        border-bottom-color: var(--seal-text);
    }
}

.ficha__description {
    grid-area: desc;
    font-family: var(--face-read);
    font-size: var(--t-body);
    line-height: var(--lh-body);
    color: var(--stone);
    max-width: 54ch;
}

.ficha__fields {
    grid-area: fields;
    align-self: start;
    border-left: var(--hair) solid var(--rule);
    padding-left: var(--div-3);

    @include upto-tablet {
        border-left: none;
        border-top: var(--hair) dotted var(--rule-strong);
        padding-left: 0;
        padding-top: var(--div-2);
    }
}

.ficha__field + .ficha__field {
    margin-top: var(--div-3);
}

.ficha__fields dt {
    @include marginal-type;

    margin-bottom: 4px;
}

.ficha__fields dd {
    font-family: var(--face-mono);
    font-size: var(--t-label);
    line-height: 1.6;
    color: var(--ink);
}

.ficha__go {
    @include marginal-type;

    grid-area: go;
    display: inline-flex;
    align-items: center;
    gap: var(--div);
    align-self: end;
    justify-self: start;
    min-height: 44px;
    color: var(--stone);
    transition: color var(--t-swap) ease;

    &:hover,
    &:focus-visible {
        color: var(--ink);
    }
}
</style>

<script setup lang="ts">
const props = defineProps<{
    period: string;
    role: string;
    entries: string[];
    stack: string;
    current?: boolean;
}>();

const year = computed(() => props.period.match(/\d{4}/)?.[0] ?? "");
</script>

<template>
    <article class="registro">
        <div class="registro__when">
            <span class="registro__year" data-numeral>{{ year }}</span>
            <span class="registro__period">{{ period }}</span>
            <Seal v-if="current" variant="hollow" stamp>Atual</Seal>
        </div>

        <div class="registro__what">
            <h3 class="registro__role">{{ role }}</h3>

            <ul class="registro__entries">
                <li v-for="(entry, i) in entries" :key="i">{{ entry }}</li>
            </ul>

            <p class="registro__stack">{{ stack }}</p>
        </div>
    </article>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;
@use "../styles/mixins/marginalia" as *;

.registro {
    display: grid;
    grid-template-columns: 12ch minmax(0, 1fr);
    gap: var(--div-4);
    padding-block: var(--div-6);
    border-top: var(--hair) solid var(--rule);

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--div-2);
        padding-block: var(--div-4);
    }
}

.registro__when {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--div);

    @include upto-mobile {
        flex-direction: row;
        align-items: baseline;
        flex-wrap: wrap;
    }
}

.registro__year {
    font-family: var(--face-display);
    font-stretch: 70%;
    font-weight: 800;
    font-size: var(--t-h3);
    line-height: 1;
    letter-spacing: var(--track-display);
    color: var(--ink);
}

.registro__period {
    @include marginal-type;
}

.registro__role {
    font-family: var(--face-display);
    font-stretch: 78%;
    font-weight: 700;
    font-size: var(--t-h4);
    line-height: var(--lh-heading);
    text-transform: uppercase;
    letter-spacing: var(--track-display);
    margin-bottom: var(--div-3);
}

.registro__entries {
    max-width: 72ch;
}

.registro__entries li {
    position: relative;
    font-family: var(--face-read);
    font-size: var(--t-body);
    line-height: var(--lh-body);
    color: var(--ink);
    padding-block: var(--div);
    padding-left: var(--div-3);
    border-top: var(--hair) dotted var(--rule-strong);
}

.registro__entries li:first-child {
    border-top: none;
}

.registro__entries li::before {
    content: "";
    position: absolute;
    left: 0;
    top: calc(var(--div) + 0.62em);
    width: var(--div-2);
    height: var(--hair);
    background: var(--rule-strong);
}

.registro__stack {
    @include marginal-type;

    margin-top: var(--div-3);
    padding-top: var(--div-2);
    border-top: var(--hair) solid var(--rule);
    text-transform: none;
    letter-spacing: 0.02em;
    color: var(--stone);
}
</style>

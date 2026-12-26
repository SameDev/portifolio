<script setup lang="ts">
defineProps<{
    period: string;
    role: string;
    entries: string[];
    stack: string;
}>();
</script>

<template>
    <article class="registro">
        <p class="registro__period">{{ period }}</p>
        <div>
            <h3 class="registro__role">{{ role }}</h3>
            <ul class="registro__entries">
                <li v-for="entry in entries" :key="entry">{{ entry }}</li>
            </ul>
            <p class="registro__stack">{{ stack }}</p>
        </div>
    </article>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.registro {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: var(--div) var(--div-4);
    padding-block: var(--div-4);
    border-top: var(--hair) solid var(--rule-strong);

    @include upto-mobile {
        grid-template-columns: minmax(0, 1fr);
    }
}

.registro__period {
    padding-top: 4px;
    color: var(--stone);
}

.registro__role {
    font-size: var(--t-h4);
    font-weight: 600;
    line-height: var(--lh-heading);
}

.registro__entries {
    display: grid;
    gap: var(--div);
    max-width: 68ch;
    margin-top: var(--div-2);
    line-height: 1.6;
    color: var(--texto-2);
}

.registro__stack {
    margin-top: var(--div-2);
    font-size: 0.9375rem;
    color: var(--stone);
}
</style>

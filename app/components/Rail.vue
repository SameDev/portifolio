<script setup lang="ts">
withDefaults(
    defineProps<{
        side?: "left" | "right";
        ticks?: boolean;
    }>(),
    { side: "left", ticks: false },
);
</script>

<template>
    <aside
        class="rail"
        :class="[side === 'right' && 'rail--right', ticks && 'rail--ticks']"
        aria-hidden="true"
    >
        <slot />
    </aside>
</template>

<style scoped lang="scss">
@use "../styles/mixins/marginalia" as *;
@use "../styles/mixins/media" as *;

.rail--ticks {
    @include division-ticks(96px);

    padding-left: var(--div-2);

    @include upto-mobile {
        background-image: none;
        padding-left: 0;
    }
}
</style>

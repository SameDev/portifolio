<script setup lang="ts">
type MarkName = "arrow-down" | "arrow-right" | "arrow-left" | "cross" | "star";

withDefaults(
    defineProps<{
        name: MarkName;
        size?: number;
    }>(),
    { size: 14 },
);
</script>

<template>
    <svg
        class="mark"
        :width="size"
        :height="size"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.25"
        aria-hidden="true"
        focusable="false"
    >
        <template v-if="name === 'arrow-down'">
            <path d="M8 1v14" />
            <path d="M3 10l5 5 5-5" />
        </template>
        <template v-else-if="name === 'arrow-right'">
            <path d="M1 8h14" />
            <path d="M10 3l5 5-5 5" />
        </template>
        <template v-else-if="name === 'arrow-left'">
            <path d="M15 8H1" />
            <path d="M6 13L1 8l5-5" />
        </template>
        <template v-else-if="name === 'cross'">
            <path d="M3 3l10 10" />
            <path d="M13 3L3 13" />
        </template>
        <template v-else-if="name === 'star'">
            <path d="M8 0.5 9.4 6.6 15.5 8 9.4 9.4 8 15.5 6.6 9.4 0.5 8 6.6 6.6Z" />
        </template>
    </svg>
</template>

<style scoped lang="scss">
.mark {
    display: inline-block;
    flex: 0 0 auto;
    vertical-align: middle;
    stroke-linecap: square;
    stroke-linejoin: miter;
}
</style>

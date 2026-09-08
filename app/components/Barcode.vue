<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        serial: string;
        height?: number;
    }>(),
    { height: 34 },
);

const bars = computed(() => {
    let hash = 2166136261;
    for (const char of props.serial) {
        hash ^= char.charCodeAt(0);
        hash = Math.imul(hash, 16777619) >>> 0;
    }

    const out: { x: number; width: number }[] = [];
    let x = 0;
    let state = hash;

    while (x < 100) {
        state = (Math.imul(state, 1103515245) + 12345) >>> 0;
        const width = 0.6 + ((state >>> 16) % 5) * 0.45;
        const gap = 0.5 + ((state >>> 8) % 4) * 0.35;
        if (x + width > 100) break;
        out.push({ x, width });
        x += width + gap;
    }

    return out;
});
</script>

<template>
    <svg
        class="barcode"
        :height="height"
        viewBox="0 0 100 34"
        preserveAspectRatio="none"
        role="img"
        :aria-label="`Serial da prancha ${serial}`"
    >
        <rect
            v-for="(bar, i) in bars"
            :key="i"
            :x="bar.x"
            :width="bar.width"
            y="0"
            height="34"
            fill="currentColor"
        />
    </svg>
</template>

<style scoped lang="scss">
.barcode {
    display: block;
    width: 100%;
    max-width: 180px;
    color: var(--stone);
}
</style>

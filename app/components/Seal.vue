<script setup lang="ts">
withDefaults(
    defineProps<{
        variant?: "fill" | "hollow" | "quiet";
        stamp?: boolean;
    }>(),
    { variant: "fill", stamp: false },
);
</script>

<template>
    <span
        class="seal"
        :class="[
            variant === 'hollow' && 'seal--hollow',
            variant === 'quiet' && 'seal--quiet',
            stamp && 'seal--stamp',
        ]"
    >
        <slot />
    </span>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.seal--stamp {
    @include motion-ok {
        animation: stamp 320ms cubic-bezier(0.16, 1, 0.3, 1) both;
    }
}

@keyframes stamp {
    from {
        opacity: 0;
        transform: scale(1.18) rotate(-1.5deg);
    }
    to {
        opacity: 1;
        transform: scale(1) rotate(-1.5deg);
    }
}
</style>

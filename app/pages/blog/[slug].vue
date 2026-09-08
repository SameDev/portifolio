<script setup lang="ts">
definePageMeta({ layout: "leitura" });

const route = useRoute();
const slug = computed(() => route.params.slug as string);
</script>

<template>
    <Post :slug="slug" />
</template>

<template>
    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>

<script lang="ts" setup>
import "katex/dist/katex.min.css";

const route = useRoute();

const enderecoCanonico = computed(() => {
    const caminho = route.path
        .replace(/^\/blog\/\d{4}\/\d{2}\/\d{2}\/(?=.)/, "/blog/")
        .replace(/\/$/, "");
    return `${siteUrl}${caminho}`;
});

useHead({ link: [{ rel: "canonical", href: () => enderecoCanonico.value }] });
useSeoMeta({ ogUrl: () => enderecoCanonico.value });
</script>

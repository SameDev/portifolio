<template>
    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>

<script lang="ts" setup>
import "katex/dist/katex.min.css";

const route = useRoute();

const caminhoCanonico = computed(() =>
    route.path
        .replace(/^\/blog\/\d{4}\/\d{2}\/\d{2}\/(?=.)/, "/blog/")
        .replace(/\/$/, ""),
);

useHead({
    link: [
        {
            rel: "canonical",
            href: () => `https://samuel.redstoneweb.com.br${caminhoCanonico.value}`,
        },
    ],
});
</script>

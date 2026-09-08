<script setup lang="ts">
definePageMeta({ middleware: "auth", layout: "oficina" });
useHead({ title: "Editar prancha — Oficina" });

const route = useRoute();
const id = computed(() => route.params.id as string);
</script>

<template>
    <PostEditor :id="id" />
</template>

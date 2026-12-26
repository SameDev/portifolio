<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const sumiu = computed(() => props.error.statusCode === 404);

useSeoMeta({
    title: () => (sumiu.value ? "Página não encontrada | Samuel Conradt" : "Deu erro | Samuel Conradt"),
    robots: "noindex, follow",
});
</script>

<template>
    <NuxtLayout>
        <div class="plate">
            <div class="plate__frame">
                <div class="plate__body erro">
                    <h1 class="plate-title">{{ sumiu ? "Não achei essa página" : "Alguma coisa quebrou aqui" }}</h1>
                    <p>{{ sumiu ? "O endereço pode ter mudado ou ter um erro de digitação." : "Tente de novo daqui a pouco." }}</p>
                    <a class="action" href="/">Voltar ao início</a>
                </div>
            </div>
        </div>
    </NuxtLayout>
</template>

<style lang="scss" scoped>
.erro {
    display: grid;
    justify-items: start;
    align-content: center;
    gap: 20px;
    min-height: 50vh;
}
</style>

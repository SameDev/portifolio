<script setup lang="ts">
const rodape = ref<HTMLElement | null>(null);
const visivel = ref(false);
let observador: IntersectionObserver | undefined;

onMounted(() => {
    observador = new IntersectionObserver(
        ([entrada]) => {
            visivel.value = entrada?.isIntersecting ?? false;
        },
        { threshold: 0.6 },
    );
    if (rodape.value) observador.observe(rodape.value);
});

onBeforeUnmount(() => observador?.disconnect());
</script>

<template>
    <footer id="contato" ref="rodape" class="colofao">
        <div class="colofao__frame">
            <Contato :visivel="visivel" />
        </div>
    </footer>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.colofao {
    display: flex;
    align-items: center;
    min-height: calc(100dvh - 57px);
    scroll-margin-top: 57px;
    border-top: var(--hair) solid rgb(120 170 235 / 0.24);
    background: var(--rodape);
}

.colofao__frame {
    width: 100%;
    max-width: 1280px;
    margin-inline: auto;
    padding: var(--div-8) var(--div-4) var(--div-4);

    @include upto-mobile {
        padding: var(--div-8) 20px var(--div-3);
    }
}
</style>

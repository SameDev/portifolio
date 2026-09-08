<template>
    <div class="surface" data-surface="papel">
        <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
        <PlateHeader />
        <main id="conteudo">
            <slot />
        </main>
        <Colofao />
    </div>
</template>

<style scoped lang="scss">
.surface {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background: var(--ground);
    color: var(--ink);
}

main {
    flex: 1 1 auto;
}
</style>

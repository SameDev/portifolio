<template>
    <div class="surface" data-surface="marmore">
        <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
        <PlateHeader />
        <main id="conteudo">
            <slot />
        </main>
        <Colofao />
    </div>
</template>

<style scoped lang="scss">
@use "../styles/mixins/rule" as *;

.surface {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background: var(--ground);
    color: var(--ink);

    &::before {
        content: "";
        position: fixed;
        inset: 0;
        background-image: url("/texture/grain-128.png");
        background-repeat: repeat;
        background-size: 128px 128px;
        opacity: 0.07;
        pointer-events: none;
        z-index: 1;
        mix-blend-mode: overlay;
    }
}

main {
    flex: 1 1 auto;
}
</style>

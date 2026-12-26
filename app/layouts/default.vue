<template>
    <div class="surface">
        <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
        <PlateHeader />
        <main id="conteudo">
            <slot />
        </main>
        <Colofao />
    </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ fechar: [] }>();
const tela = ref<HTMLElement | null>(null);
const despejo = ref(0);
let relogio: ReturnType<typeof setInterval> | undefined;
let pronta = false;

const sair = (evento: Event) => {
    evento.preventDefault();
    evento.stopPropagation();
    if (pronta) emit("fechar");
};

onMounted(() => {
    tela.value?.focus();
    setTimeout(() => (pronta = true), 500);
    relogio = setInterval(() => {
        despejo.value = Math.min(100, despejo.value + 7);
        if (despejo.value === 100) clearInterval(relogio);
    }, 140);
});
onBeforeUnmount(() => clearInterval(relogio));
</script>

<template>
    <div ref="tela" class="pane" role="dialog" aria-modal="true" aria-label="Tela azul de mentira" tabindex="-1" @keydown="sair" @click="sair">
        <div>
            <p>Um problema foi detectado e o samuel.exe foi encerrado para evitar mais uma piada ruim.</p>
            <p>CAFE_NAO_ENCONTRADO</p>
            <p>
                Se é a primeira vez que você vê esta tela, relaxe: é de mentira. Se é a segunda,
                foi de propósito.
            </p>
            <p>Informação técnica:</p>
            <p>*** STOP: 0x0000CAFE (0xF1M, 0xDE, 0xSEMANA, 0xDEPLOY)</p>
            <p>Despejando a memória física: {{ despejo }}</p>
            <p>Aperte qualquer tecla ou toque na tela para voltar.</p>
        </div>
    </div>
</template>

<style scoped lang="scss">
.pane {
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-modal) + 10);
    overflow: auto;
    padding: clamp(20px, 6vw, 80px);
    background: #0a2a9c;
    color: #fff;
    font-family: var(--face-mono);
    font-size: clamp(0.9375rem, 1.5vw, 1.1875rem);
    line-height: 1.6;
    cursor: none;
    outline: none;

    div {
        display: grid;
        gap: 1.6em;
        max-width: 74ch;
    }
}
</style>

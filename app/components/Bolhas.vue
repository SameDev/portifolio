<script setup lang="ts">
const emit = defineEmits<{ acordar: [] }>();
const caixa = ref<HTMLElement | null>(null);
const tamanhos = [190, 150, 128, 104, 92, 76, 60];
let quadro = 0;
let anterior = 0;
let inicio = 0;

const acordar = () => {
    if (performance.now() - inicio > 600) emit("acordar");
};

onMounted(() => {
    inicio = performance.now();
    anterior = inicio;
    const bolhas = [...(caixa.value?.children ?? [])].flatMap((item, i) => {
        if (!(item instanceof HTMLElement)) return [];
        const angulo = Math.random() * Math.PI * 2;
        const ritmo = 60 + Math.random() * 70;
        const d = tamanhos[i] ?? 80;
        return [{ item, d, x: Math.random() * (innerWidth - d), y: innerHeight + i * 60, vx: Math.cos(angulo) * ritmo, vy: -ritmo }];
    });
    const mover = (agora: number) => {
        const passo = Math.min((agora - anterior) / 1000, 0.05);
        anterior = agora;
        bolhas.forEach((bolha) => {
            bolha.x += bolha.vx * passo;
            bolha.y += bolha.vy * passo;
            if (bolha.x < 0) bolha.vx = Math.abs(bolha.vx);
            if (bolha.x > innerWidth - bolha.d) bolha.vx = -Math.abs(bolha.vx);
            if (bolha.y < 0) bolha.vy = Math.abs(bolha.vy);
            if (bolha.y > innerHeight - bolha.d && bolha.vy > 0) bolha.vy = -Math.abs(bolha.vy);
            bolha.item.style.transform = `translate3d(${bolha.x}px, ${bolha.y}px, 0)`;
        });
        quadro = requestAnimationFrame(mover);
    };
    quadro = requestAnimationFrame(mover);
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((nome) => addEventListener(nome, acordar, { passive: true }));
});

onBeforeUnmount(() => {
    cancelAnimationFrame(quadro);
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((nome) => removeEventListener(nome, acordar));
});
</script>

<template>
    <div ref="caixa" class="bolhas" aria-hidden="true">
        <i v-for="tamanho in tamanhos" :key="tamanho" :style="{ width: `${tamanho}px`, height: `${tamanho}px` }" />
    </div>
</template>

<style scoped lang="scss">
.bolhas {
    position: fixed;
    inset: 0;
    z-index: 40;
    overflow: hidden;
    pointer-events: none;

    i {
        position: absolute;
        top: 0;
        left: 0;
        border-radius: 50%;
        background:
            radial-gradient(ellipse 34% 20% at 33% 19%, rgb(255 255 255 / 0.95), transparent),
            radial-gradient(ellipse 30% 12% at 64% 88%, rgb(190 255 220 / 0.6), transparent),
            radial-gradient(circle, transparent 54%, rgb(120 210 255 / 0.24) 63%, rgb(220 170 255 / 0.4) 68%, rgb(255 255 255 / 0.65) 70.5%, transparent 71%);
        transform: translate3d(0, 110vh, 0);
        will-change: transform;
    }
}
</style>

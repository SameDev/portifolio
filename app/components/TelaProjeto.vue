<script setup lang="ts">
defineProps<{ projeto: string }>();
</script>

<template>
    <div v-if="projeto === 'tattoo-smart'" class="conversa">
        <p class="conversa__fala conversa__fala--cliente">
            vendi 4000 pro João
        </p>
        <p class="conversa__passo">
            <code>register_sale</code>
            parado: valor acima de R$ 2.000
        </p>
        <p class="conversa__fala">
            Só pra confirmar: venda de R$ 4.000,00 para João.
            Tá certo? Responde "sim" que eu registro.
        </p>
        <p class="conversa__fala conversa__fala--cliente">sim</p>
        <p class="conversa__passo conversa__passo--ok">
            <code>register_sale</code>
            venda gravada
        </p>
    </div>
    <dl v-else class="rotas">
        <div>
            <dt>"toca aí Back in Black"</dt>
            <dd>Comando direto. Executa sem chamar o modelo.</dd>
        </div>
        <div>
            <dt>"qual container caiu hoje?"</dt>
            <dd>Vai para o agente, só com as ferramentas de infraestrutura.</dd>
        </div>
        <div>
            <dt>"/private resume isso"</dt>
            <dd>Modelo local no Ollama, sem pesquisa externa.</dd>
        </div>
        <div>
            <dt>"lê o arquivo /etc/shadow"</dt>
            <dd class="rotas__nao">Negado antes da leitura: fora das pastas liberadas.</dd>
        </div>
    </dl>
</template>

<style scoped lang="scss">
@use "../styles/mixins/media" as *;

.conversa {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
    min-height: 250px;
    padding: 18px 22px;
    font-size: 1rem;
    line-height: 1.45;

    @include upto-mobile {
        gap: 9px;
        padding: 12px;
        font-size: 0.875rem;
    }
}

.conversa__fala {
    align-self: flex-start;
    max-width: 82%;
    padding: 9px 13px;
    border-radius: 9px;
    background: #172133;

    &--cliente {
        align-self: flex-end;
        background: #12509c;
    }
}

.conversa__passo {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    color: var(--stone);
    font-size: 0.875rem;

    code {
        color: var(--blue-text);
    }

    &--ok {
        color: var(--green);
    }

    @include upto-mobile {
        font-size: 0.8125rem;
    }
}

.rotas {
    display: flex;
    flex-direction: column;
    justify-content: space-evenly;
    min-height: 250px;
    padding: 10px 24px;

    dt {
        font-weight: 600;
        font-size: 1.0625rem;
    }

    dd {
        margin-top: 2px;
        font-size: 0.9375rem;
        line-height: 1.4;
        color: var(--stone);
    }

    .rotas__nao {
        color: var(--vermelho);
    }

    @include upto-mobile {
        padding: 8px 14px;

        dt {
            font-size: 0.9375rem;
        }

        dd {
            font-size: 0.8125rem;
        }
    }
}
</style>

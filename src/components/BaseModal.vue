<script setup>
// Модальное окно. Открыто, пока родитель передаёт open = true;
// закрыть его может только родитель, получив событие close.
defineProps({
    open: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        required: true
    }
});

const emit = defineEmits(["close"]);
</script>

<template>
    <!-- v-if: пока окно закрыто, его разметки и вложенной формы нет в DOM -->
    <div v-if="open" class="modal" @click.self="emit('close')" @keydown.esc="emit('close')">
        <div class="modal__dialog" role="dialog" aria-modal="true" :aria-label="title">
            <header class="modal__header">
                <h2 class="modal__title">{{ title }}</h2>
                <button type="button" class="modal__close" aria-label="Закрыть окно" @click="emit('close')">×</button>
            </header>

            <slot></slot>
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.modal {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: v.$space-m;
    overflow-y: auto;
    background-color: #0f1a2b99;

    &__dialog {
        @include m.surface;
        width: 100%;
        max-width: 560px;
        margin: auto 0;
        padding: v.$space-l;
    }

    &__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: v.$space-m;
        margin-bottom: v.$space-m;
    }

    &__title {
        margin: 0;
        font-size: 22px;
        line-height: 1.3;
    }

    &__close {
        @include m.button;
        width: 36px;
        height: 36px;
        padding: 0;
        font-size: 22px;
        border-color: v.$color-border;
    }
}
</style>

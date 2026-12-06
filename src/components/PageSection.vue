<script setup>
// Компонент-оболочка раздела страницы с именованными слотами.
defineProps({
    isNote: {
        type: Boolean,
        default: false
    }
});
</script>

<template>
    <section class="section" :class="{ section_note: isNote }">
        <header class="section__header">
            <slot name="header"></slot>
        </header>

        <div class="section__body">
            <slot name="default"></slot>
        </div>

        <footer v-if="$slots.footer" class="section__footer">
            <slot name="footer"></slot>
        </footer>
    </section>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.section {
    @include m.surface;
    display: flex;
    flex-direction: column;
    gap: v.$space-m;
    padding: v.$space-l;

    &_note {
        background-color: v.$color-soft;
    }

    &__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: v.$space-s;
    }

    &__footer {
        padding-top: v.$space-m;
        color: v.$color-muted;
        border-top: 1px solid v.$color-border;
    }

    // Содержимое слотов приходит из родителя, поэтому стилизуется через :slotted().
    :slotted(h2) {
        margin: 0;
        font-size: 24px;
        line-height: 1.3;
    }

    :slotted(p) {
        margin: 0 0 v.$space-s;
    }

    :slotted(ul:not([class])) {
        margin: 0;
        padding-left: v.$space-l;
    }
}
</style>

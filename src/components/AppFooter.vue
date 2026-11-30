<script setup>
// Подвал сайта.
defineProps({
    brand: {
        type: String,
        required: true
    },
    year: {
        type: Number,
        required: true
    }
});
</script>

<template>
    <footer class="footer">
        <p class="footer__text">&copy; {{ year }} {{ brand }}</p>

        <a class="footer__up" href="#top" aria-label="Наверх страницы">↑</a>
    </footer>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: v.$space-m;
    padding: v.$space-l;
    color: v.$color-muted;

    &__text {
        margin: 0;
    }

    // Ссылка-иконка без текста, подпись в aria-label.
    &__up {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        font-size: 20px;
        color: v.$color-primary-dark;
        text-decoration: none;
        background-color: v.$color-surface;
        border: 1px solid v.$color-border;
        border-radius: 50%;
        transition: background-color v.$transition;

        &:hover {
            background-color: v.$color-soft;
        }

        &:focus-visible {
            @include m.focus-ring;
        }
    }
}
</style>

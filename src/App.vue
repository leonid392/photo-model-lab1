<script setup>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import { useCatalogStore } from "./stores/catalog.js";

// Каталог загружается один раз при запуске, все страницы берут его из хранилища.
const catalog = useCatalogStore();
catalog.loadSpecialists();
</script>

<template>
    <div class="page">
        <AppHeader class="page__header" title="ФотоБиржа" subtitle="Биржа для фотографов и моделей" />

        <main class="page__main">
            <RouterView />
        </main>

        <AppFooter class="page__footer" brand="ФотоБиржа" :year="2026" />
    </div>
</template>

<style lang="scss" scoped>
@use "./assets/scss/variables" as v;
@use "./assets/scss/mixins" as m;

// Макросетка страницы (Grid).
.page {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
        "header"
        "main"
        "footer";
    gap: v.$space-l;
    max-width: v.$container-width;
    margin: 0 auto;
    padding: v.$space-m;

    &__header {
        grid-area: header;
    }

    &__main {
        grid-area: main;
        display: grid;
        gap: v.$space-l;
    }

    &__footer {
        grid-area: footer;
    }

    @include m.tablet {
        padding: v.$space-l;
    }
}
</style>

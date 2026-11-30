<script setup>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import PageSection from "./components/PageSection.vue";
import ItemList from "./components/ItemList.vue";
import BaseBadge from "./components/BaseBadge.vue";
import { specialists } from "./data/specialists.js";

const navLinks = [
    { href: "#top", text: "Главная", isActive: true },
    { href: "#about", text: "О сервисе", isActive: false },
    { href: "#catalog", text: "Каталог специалистов", isActive: false }
];

const features = [
    "Просмотр каталога фотографов и ретушёров.",
    "Изучение портфолио и ставок специалистов.",
    "Статус «в сети»: видно, кто готов ответить сразу."
];

const onlineCount = specialists.filter((person) => person.isOnline).length;
</script>

<template>
    <div class="page">
        <AppHeader class="page__header"
                   title="ФотоБиржа"
                   subtitle="Биржа для фотографов и моделей"
                   :links="navLinks" />

        <main class="page__main">
            <PageSection id="about" is-note>
                <template #header>
                    <h2>Добро пожаловать!</h2>
                </template>

                <p>
                    ФотоБиржа помогает найти фотографа или ретушёра:
                    изучить портфолио, сравнить ставки и выбрать специалиста.
                </p>
                <ul>
                    <li v-for="feature in features" :key="feature">{{ feature }}</li>
                </ul>
            </PageSection>

            <PageSection id="catalog">
                <template #header>
                    <h2>Каталог специалистов</h2>
                    <BaseBadge variant="success">В сети: {{ onlineCount }}</BaseBadge>
                </template>

                <template #default>
                    <ItemList :items="specialists" />
                </template>

                <template #footer>
                    Всего специалистов в каталоге: {{ specialists.length }}
                </template>
            </PageSection>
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

<script setup>
import { storeToRefs } from "pinia";
import { useShortlistStore } from "../stores/collection.js";

// Шапка сайта: логотип, навигация по страницам и счётчики из хранилища.
defineProps({
    title: {
        type: String,
        required: true
    },
    subtitle: {
        type: String,
        default: ""
    }
});

const links = [
    { to: { name: "home" }, text: "Главная" },
    { to: { name: "catalog" }, text: "Каталог" },
    { to: { name: "collection" }, text: "Шорт-лист", showCounter: true },
    { to: { name: "checkout" }, text: "Заявка" }
];

// storeToRefs сохраняет реактивность при деструктуризации state и getters.
const shortlist = useShortlistStore();
const { count, requestsCount } = storeToRefs(shortlist);
</script>

<template>
    <header id="top" class="header">
        <RouterLink class="header__brand" :to="{ name: 'home' }">
            <span class="header__logo" aria-hidden="true">📷</span>

            <span>
                <span class="header__title">{{ title }}</span>
                <span v-if="subtitle" class="header__text">{{ subtitle }}</span>
            </span>
        </RouterLink>

        <nav class="nav" aria-label="Основная навигация">
            <ul class="nav__list">
                <li v-for="link in links" :key="link.text" class="nav__item">
                    <RouterLink class="nav__link" active-class="nav__link_active" :to="link.to">
                        {{ link.text }}
                        <span v-if="link.showCounter" class="nav__counter">{{ count }}</span>
                    </RouterLink>
                </li>
            </ul>
        </nav>

        <p class="header__requests">Заявок: {{ requestsCount }}</p>
    </header>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.header {
    display: flex;
    flex-direction: column;
    gap: v.$space-m;
    padding: v.$space-l;
    color: v.$color-surface;
    background-color: v.$color-primary-dark;
    border-radius: v.$radius;

    &__brand {
        display: flex;
        align-items: center;
        gap: v.$space-m;
        color: inherit;
        text-decoration: none;
        border-radius: 6px;

        &:focus-visible {
            @include m.focus-ring;
            outline-color: v.$color-surface;
        }
    }

    &__logo {
        font-size: 36px;
        line-height: 1;
    }

    &__title {
        display: block;
        font-size: 28px;
        font-weight: 700;
        line-height: 1.2;
    }

    &__text {
        display: block;
        color: #dce8fb;
    }

    &__requests {
        margin: 0;
        padding: 6px 12px;
        font-weight: 700;
        border: 1px solid #ffffff55;
        border-radius: 8px;
    }

    @include m.tablet {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        padding: v.$space-xl;

        &__title {
            font-size: 36px;
        }
    }
}

.nav {
    &__list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin: 0;
        padding: 0;
        list-style: none;

        @include m.tablet {
            flex-direction: row;
            flex-wrap: wrap;
        }
    }

    &__link {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        color: v.$color-surface;
        text-decoration: none;
        border-radius: 6px;
        transition: background-color v.$transition;

        &:hover {
            background-color: #ffffff22;
        }

        &:focus-visible {
            @include m.focus-ring;
            outline-color: v.$color-surface;
        }

        &_active {
            color: v.$color-primary-dark;
            background-color: v.$color-surface;

            &:hover {
                background-color: v.$color-soft;
            }
        }
    }
}

// Счётчик шорт-листа в пункте меню.
.nav__counter {
    min-width: 22px;
    padding: 1px 6px;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.4;
    text-align: center;
    color: v.$color-surface;
    background-color: v.$color-online;
    border-radius: 999px;
}
</style>

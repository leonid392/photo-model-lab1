<script setup>
// Шапка сайта: логотип, навигационное меню и слот actions для итогов.
defineProps({
    title: {
        type: String,
        required: true
    },
    subtitle: {
        type: String,
        default: ""
    },
    links: {
        type: Array,
        default: () => []
    }
});
</script>

<template>
    <header id="top" class="header">
        <div class="header__brand">
            <span class="header__logo" aria-hidden="true">📷</span>

            <div>
                <p class="header__title">{{ title }}</p>
                <p v-if="subtitle" class="header__text">{{ subtitle }}</p>
            </div>
        </div>

        <nav class="nav" aria-label="Основная навигация">
            <ul class="nav__list">
                <li v-for="link in links" :key="link.href" class="nav__item">
                    <a class="nav__link"
                       :class="{ nav__link_active: link.isActive }"
                       :href="link.href"
                       :aria-current="link.isActive ? 'page' : null">
                        {{ link.text }}
                    </a>
                </li>
            </ul>
        </nav>

        <div v-if="$slots.actions" class="header__actions">
            <slot name="actions"></slot>
        </div>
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
    }

    &__logo {
        font-size: 36px;
        line-height: 1;
    }

    &__title {
        margin: 0;
        font-size: 28px;
        font-weight: 700;
        line-height: 1.2;
    }

    &__text {
        margin: 0;
        color: #dce8fb;
    }

    &__actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: v.$space-s;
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
        display: block;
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
</style>

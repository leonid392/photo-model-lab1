<script setup>
import { useRoute } from "vue-router";
import PageSection from "../components/PageSection.vue";

const route = useRoute();
</script>

<template>
    <PageSection>
        <template #header>
            <h2>Ошибка 404</h2>
        </template>

        <div class="not-found">
            <p class="not-found__code">404</p>
            <p>Страница <code>{{ route.fullPath }}</code> не найдена.</p>
            <RouterLink class="not-found__button" :to="{ name: 'home' }">На главную</RouterLink>
        </div>
    </PageSection>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.not-found {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: v.$space-m;
    padding: v.$space-xl 0;
    text-align: center;

    p {
        margin: 0;
    }

    &__code {
        font-size: 72px;
        font-weight: 700;
        line-height: 1;
        color: v.$color-primary;
    }

    &__button {
        @include m.button;
        @include m.button-primary;
        text-decoration: none;
    }
}
</style>

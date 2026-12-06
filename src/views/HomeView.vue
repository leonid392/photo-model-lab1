<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import PageSection from "../components/PageSection.vue";
import ItemList from "../components/ItemList.vue";
import { useCatalogStore } from "../stores/catalog.js";
import { useShortlistStore } from "../stores/collection.js";

const route = useRoute();
const catalog = useCatalogStore();
const shortlist = useShortlistStore();
const { popular, isLoading, error, onlineCount } = storeToRefs(catalog);

// После оформления заявки CheckoutView переходит сюда с адресом /?sent=1.
const isRequestSent = computed(() => route.query.sent === "1");

const features = [
    "Каталог фотографов и ретушёров с поиском и фильтрами.",
    "Страница специалиста: портфолио, прайс-лист и отзывы.",
    "Шорт-лист и заявка с расчётом сметы по ставке специалиста."
];
</script>

<template>
    <p v-if="isRequestSent" class="notice">
        Заявка отправлена. Её можно посмотреть в разделе
        <RouterLink :to="{ name: 'collection' }">«Шорт-лист и заявки»</RouterLink>.
    </p>

    <PageSection is-note>
        <template #header>
            <h2>Найдите фотографа для своей съёмки</h2>
        </template>

        <p>
            ФотоБиржа помогает выбрать фотографа или ретушёра: изучить портфолио,
            сравнить ставки и сразу оставить заявку. Сейчас в сети специалистов: {{ onlineCount }}.
        </p>
        <ul>
            <li v-for="feature in features" :key="feature">{{ feature }}</li>
        </ul>

        <div class="promo__actions">
            <RouterLink class="promo__button promo__button_primary" :to="{ name: 'catalog' }">
                Перейти в каталог
            </RouterLink>
            <RouterLink class="promo__button" :to="{ name: 'checkout' }">Оставить заявку</RouterLink>
        </div>
    </PageSection>

    <PageSection>
        <template #header>
            <h2>Популярные специалисты</h2>
            <RouterLink class="promo__link" :to="{ name: 'catalog' }">Весь каталог →</RouterLink>
        </template>

        <p v-if="isLoading" class="status">Загрузка…</p>
        <p v-else-if="error" class="status status_error">{{ error }}</p>
        <ItemList v-else
                  :items="popular"
                  :shortlist-ids="shortlist.ids"
                  @toggle-shortlist="shortlist.toggleShortlist" />
    </PageSection>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.notice {
    margin: 0;
    padding: v.$space-m v.$space-l;
    font-weight: 700;
    color: #1d5e30;
    background-color: #e3f4e8;
    border: 1px solid v.$color-online;
    border-radius: v.$radius;
}

.promo {
    &__actions {
        display: flex;
        flex-wrap: wrap;
        gap: v.$space-s;
        margin-top: v.$space-m;
    }

    &__button {
        @include m.button;
        text-decoration: none;

        &_primary {
            @include m.button-primary;
        }
    }

    &__link {
        font-weight: 700;
        color: v.$color-primary;
    }
}

.status {
    margin: 0;
    color: v.$color-muted;

    &_error {
        color: v.$color-danger;
    }
}
</style>

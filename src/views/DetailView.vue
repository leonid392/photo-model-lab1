<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import PageSection from "../components/PageSection.vue";
import BaseBadge from "../components/BaseBadge.vue";
import SpecialistAvatar from "../components/SpecialistAvatar.vue";
import { useCatalogStore } from "../stores/catalog.js";
import { useShortlistStore } from "../stores/collection.js";
import { formatRub } from "../format.js";

const route = useRoute();
const router = useRouter();
const catalog = useCatalogStore();
const shortlist = useShortlistStore();
const { isLoading, error } = storeToRefs(catalog);

// Параметр из адреса /specialist/:id приходит строкой, приводим к числу.
const specialistId = computed(() => Number(route.params.id));
const specialist = computed(() => catalog.getById(specialistId.value));
const isShortlisted = computed(() => shortlist.has(specialistId.value));

// Прайс-лист строится из почасовой ставки специалиста.
const PACKAGES = [
    { title: "Экспресс", hours: 1 },
    { title: "Стандарт", hours: 2 },
    { title: "Расширенный", hours: 4 },
    { title: "Полный день", hours: 8 }
];

const priceList = computed(() => PACKAGES.map((item) => ({
    ...item,
    price: specialist.value.hourlyRate * item.hours
})));

const averageRating = computed(() => {
    const reviews = specialist.value.reviews;
    const sum = reviews.reduce((total, review) => total + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
});

// Вариант 16: ставка специалиста передаётся в калькулятор формы через хранилище.
function orderShoot() {
    shortlist.selectForRequest(specialist.value.id);
    router.push({ name: "checkout" });
}
</script>

<template>
    <p v-if="isLoading" class="status">Загрузка…</p>

    <p v-else-if="error" class="status status_error">{{ error }}</p>

    <PageSection v-else-if="!specialist">
        <template #header>
            <h2>Специалист не найден</h2>
        </template>

        <p>В каталоге нет специалиста с номером {{ route.params.id }}.</p>
        <RouterLink class="profile__button profile__button_primary" :to="{ name: 'catalog' }">
            Вернуться в каталог
        </RouterLink>
    </PageSection>

    <template v-else>
        <PageSection>
            <template #header>
                <div class="profile__head">
                    <SpecialistAvatar :name="specialist.name" :is-online="specialist.isOnline" />
                    <div>
                        <h2>{{ specialist.name }}</h2>
                        <p class="profile__meta">{{ specialist.city }} · {{ specialist.specialization }}</p>
                    </div>
                </div>

                <div class="profile__badges">
                    <BaseBadge :variant="specialist.role === 'Фотограф' ? 'accent' : 'neutral'">
                        {{ specialist.role }}
                    </BaseBadge>
                    <BaseBadge :variant="specialist.isOnline ? 'success' : 'neutral'">
                        {{ specialist.isOnline ? "В сети" : "Не в сети" }}
                    </BaseBadge>
                </div>
            </template>

            <div class="profile">
                <img class="profile__image"
                     :src="specialist.portfolioImages[0].src"
                     :alt="specialist.portfolioImages[0].alt"
                     width="600"
                     height="400">

                <div class="profile__info">
                    <p>{{ specialist.description }}</p>
                    <p>
                        Ставка: <strong>{{ formatRub(specialist.hourlyRate) }}/ч</strong>,
                        отзывов: {{ specialist.reviewsCount }}
                    </p>

                    <div class="profile__actions">
                        <button type="button"
                                class="profile__button"
                                :class="{ profile__button_active: isShortlisted }"
                                @click="shortlist.toggleShortlist(specialist.id)">
                            {{ isShortlisted ? "В шорт-листе ✓" : "В шорт-лист" }}
                        </button>
                        <button type="button" class="profile__button profile__button_primary" @click="orderShoot">
                            Заказать съёмку
                        </button>
                    </div>
                </div>
            </div>
        </PageSection>

        <PageSection v-if="specialist.portfolioImages.length > 1">
            <template #header>
                <h2>Портфолио</h2>
            </template>

            <ul class="gallery">
                <li v-for="image in specialist.portfolioImages.slice(1)" :key="image.src">
                    <img class="gallery__image" :src="image.src" :alt="image.alt" width="300" height="200" loading="lazy">
                </li>
            </ul>
        </PageSection>

        <PageSection>
            <template #header>
                <h2>Прайс-лист</h2>
            </template>

            <table class="prices">
                <thead>
                    <tr>
                        <th>Пакет</th>
                        <th>Длительность</th>
                        <th>Стоимость</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in priceList" :key="item.hours">
                        <td>{{ item.title }}</td>
                        <td>{{ item.hours }} ч</td>
                        <td>{{ formatRub(item.price) }}</td>
                    </tr>
                </tbody>
            </table>
        </PageSection>

        <PageSection>
            <template #header>
                <h2>Отзывы клиентов</h2>
                <BaseBadge variant="accent">Средняя оценка: {{ averageRating }}</BaseBadge>
            </template>

            <ul class="reviews">
                <li v-for="review in specialist.reviews" :key="review.author" class="reviews__item">
                    <p class="reviews__author">{{ review.author }} — {{ review.rating }}/5</p>
                    <p class="reviews__text">{{ review.text }}</p>
                </li>
            </ul>
        </PageSection>
    </template>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.status {
    margin: 0;
    color: v.$color-muted;

    &_error {
        color: v.$color-danger;
    }
}

.profile {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: v.$space-l;

    @include m.tablet {
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    }

    &__head,
    &__badges,
    &__actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: v.$space-s v.$space-m;
    }

    &__meta {
        margin: 0;
        color: v.$color-muted;
    }

    &__image {
        width: 100%;
        height: auto;
        aspect-ratio: 3 / 2;
        object-fit: cover;
        border-radius: 8px;
    }

    &__info p {
        margin: 0 0 v.$space-m;
    }

    &__button {
        @include m.button;
        text-decoration: none;

        &_primary {
            @include m.button-primary;
        }

        &_active {
            color: v.$color-surface;
            background-color: v.$color-online;
            border-color: v.$color-online;

            &:hover {
                background-color: #257f3f;
            }
        }
    }
}

.gallery {
    display: flex;
    flex-wrap: wrap;
    gap: v.$space-m;
    margin: 0;
    padding: 0;
    list-style: none;

    &__image {
        width: 300px;
        max-width: 100%;
        height: auto;
        aspect-ratio: 3 / 2;
        object-fit: cover;
        border-radius: 8px;
    }
}

.prices {
    width: 100%;
    border-collapse: collapse;

    th,
    td {
        padding: v.$space-s v.$space-m;
        text-align: left;
        border-bottom: 1px solid v.$color-border;
    }

    th {
        color: v.$color-muted;
        background-color: v.$color-soft;
    }
}

.reviews {
    display: grid;
    gap: v.$space-m;
    margin: 0;
    padding: 0;
    list-style: none;

    &__item {
        padding: v.$space-m;
        background-color: v.$color-soft;
        border-radius: 8px;
    }

    &__author {
        margin: 0 0 4px;
        font-weight: 700;
    }

    &__text {
        margin: 0;
    }
}
</style>

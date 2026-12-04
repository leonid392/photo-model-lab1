<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import PageSection from "./components/PageSection.vue";
import FilterBar from "./components/FilterBar.vue";
import ItemList from "./components/ItemList.vue";
import ShortlistPanel from "./components/ShortlistPanel.vue";
import RequestList from "./components/RequestList.vue";
import BaseModal from "./components/BaseModal.vue";
import ShootRequestForm from "./components/ShootRequestForm.vue";
import BaseBadge from "./components/BaseBadge.vue";
import { fetchSpecialists } from "./api.js";
import { SHORTLIST_KEY, REQUESTS_KEY, loadList, saveList } from "./storage.js";
import { formatRub } from "./format.js";

const navLinks = [
    { href: "#top", text: "Главная", isActive: true },
    { href: "#about", text: "О сервисе", isActive: false },
    { href: "#catalog", text: "Каталог специалистов", isActive: false },
    { href: "#requests", text: "Мои заявки", isActive: false }
];

// ---------- Состояние ----------

const specialists = ref([]);
const shortlistIds = ref([]);
const requests = ref([]);

const isLoading = ref(true);
const loadError = ref("");

const isShortlistOpen = ref(false);
const isRequestFormOpen = ref(false);
const selectedSpecialist = ref(null);

const features = [
    "Поиск фотографов и ретушёров по имени, городу и специализации.",
    "Шорт-лист понравившихся специалистов со средней ставкой.",
    "Заявка с расчётом сметы: ставка специалиста × количество часов."
];

const DEFAULT_FILTERS = {
    search: "",
    specialization: "all",
    maxRate: "",
    onlyOnline: false,
    sortBy: "default"
};

// Связанные поля фильтров сгруппированы в один reactive-объект.
const filters = reactive({ ...DEFAULT_FILTERS });

// ---------- Загрузка и сохранение ----------

onMounted(async () => {
    shortlistIds.value = loadList(SHORTLIST_KEY);
    requests.value = loadList(REQUESTS_KEY);

    try {
        specialists.value = await fetchSpecialists();
    } catch (error) {
        loadError.value = error.message;
    } finally {
        isLoading.value = false;
    }
});

// deep: true — watch срабатывает и на push/splice внутри массива.
watch(shortlistIds, (ids) => saveList(SHORTLIST_KEY, ids), { deep: true });
watch(requests, (list) => saveList(REQUESTS_KEY, list), { deep: true });

// ---------- Фильтрация и сортировка каталога ----------

const SORTERS = {
    "rate-asc": (a, b) => a.hourlyRate - b.hourlyRate,
    "rate-desc": (a, b) => b.hourlyRate - a.hourlyRate,
    "reviews-desc": (a, b) => b.reviewsCount - a.reviewsCount,
    "reviews-asc": (a, b) => a.reviewsCount - b.reviewsCount
};

const filteredAndSortedItems = computed(() => {
    const query = filters.search.toLowerCase();

    const result = specialists.value.filter((person) => {
        const matchesQuery = !query
            || person.name.toLowerCase().includes(query)
            || person.city.toLowerCase().includes(query);
        const matchesSpecialization = filters.specialization === "all"
            || person.specialization === filters.specialization;
        // Пустое поле ставки (строка "") означает «без ограничения».
        const matchesRate = filters.maxRate === "" || person.hourlyRate <= filters.maxRate;
        const matchesOnline = !filters.onlyOnline || person.isOnline;

        return matchesQuery && matchesSpecialization && matchesRate && matchesOnline;
    });

    const compare = SORTERS[filters.sortBy];

    // Сортируется копия, исходный массив specialists не меняется.
    return compare ? [...result].sort(compare) : result;
});

// Варианты выпадающего списка собираются из самих данных.
const specializations = computed(() => [...new Set(specialists.value.map((person) => person.specialization))]);

const hasActiveFilters = computed(() => Object.keys(DEFAULT_FILTERS)
    .some((key) => filters[key] !== DEFAULT_FILTERS[key]));

const onlineCount = computed(() => specialists.value.filter((person) => person.isOnline).length);

function resetFilters() {
    Object.assign(filters, DEFAULT_FILTERS);
}

// ---------- Шорт-лист ----------

const shortlist = computed(() => specialists.value.filter((person) => shortlistIds.value.includes(person.id)));

const shortlistAverageRate = computed(() => {
    if (shortlist.value.length === 0) {
        return 0;
    }

    const sum = shortlist.value.reduce((total, person) => total + person.hourlyRate, 0);
    return Math.round(sum / shortlist.value.length);
});

function toggleShortlist(id) {
    const index = shortlistIds.value.indexOf(id);

    if (index === -1) {
        shortlistIds.value.push(id);
    } else {
        shortlistIds.value.splice(index, 1);
    }
}

// ---------- Заявки на съёмку ----------

const requestsTotal = computed(() => requests.value.reduce((total, request) => total + request.estimate, 0));
const requestsHours = computed(() => requests.value.reduce((total, request) => total + request.hours, 0));

function openRequestForm(id) {
    selectedSpecialist.value = specialists.value.find((person) => person.id === id) ?? null;
    isRequestFormOpen.value = selectedSpecialist.value !== null;
}

function closeRequestForm() {
    isRequestFormOpen.value = false;
    selectedSpecialist.value = null;
}

function addRequest(formData) {
    const specialist = selectedSpecialist.value;

    requests.value.push({
        id: Date.now(),
        specialistId: specialist.id,
        specialistName: specialist.name,
        hourlyRate: specialist.hourlyRate,
        ...formData
    });

    closeRequestForm();
}

function cancelRequest(id) {
    requests.value = requests.value.filter((request) => request.id !== id);
}
</script>

<template>
    <div class="page">
        <AppHeader class="page__header"
                   title="ФотоБиржа"
                   subtitle="Биржа для фотографов и моделей"
                   :links="navLinks">
            <template #actions>
                <button type="button"
                        class="page__toggle"
                        :aria-expanded="isShortlistOpen"
                        @click="isShortlistOpen = !isShortlistOpen">
                    Шорт-лист: {{ shortlistIds.length }}
                </button>
                <span class="page__total">
                    Заявок: {{ requests.length }} на {{ formatRub(requestsTotal) }}
                </span>
            </template>
        </AppHeader>

        <main class="page__main">
            <ShortlistPanel v-if="isShortlistOpen"
                            :items="shortlist"
                            :average-rate="shortlistAverageRate"
                            @remove="toggleShortlist"
                            @request-shoot="openRequestForm"
                            @close="isShortlistOpen = false" />

            <PageSection id="about" is-note>
                <template #header>
                    <h2>Добро пожаловать!</h2>
                </template>

                <p>
                    ФотоБиржа помогает найти фотографа или ретушёра:
                    изучить портфолио, сравнить ставки и оставить заявку.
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
                    <p v-if="isLoading" class="page__status">Загрузка каталога…</p>

                    <p v-else-if="loadError" class="page__status page__status_error">{{ loadError }}</p>

                    <div v-else class="page__catalog">
                        <FilterBar v-model:search="filters.search"
                                   v-model:specialization="filters.specialization"
                                   v-model:maxRate="filters.maxRate"
                                   v-model:onlyOnline="filters.onlyOnline"
                                   v-model:sortBy="filters.sortBy"
                                   :specializations="specializations"
                                   :has-active-filters="hasActiveFilters"
                                   @reset="resetFilters" />

                        <ItemList :items="filteredAndSortedItems"
                                  :shortlist-ids="shortlistIds"
                                  @toggle-shortlist="toggleShortlist"
                                  @request-shoot="openRequestForm"
                                  @reset-filters="resetFilters" />
                    </div>
                </template>

                <template #footer>
                    Показано {{ filteredAndSortedItems.length }} из {{ specialists.length }} специалистов
                </template>
            </PageSection>

            <PageSection id="requests">
                <template #header>
                    <h2>Мои заявки</h2>
                    <BaseBadge v-if="requests.length" variant="accent">
                        {{ requestsHours }} ч на {{ formatRub(requestsTotal) }}
                    </BaseBadge>
                </template>

                <RequestList :requests="requests" @cancel-request="cancelRequest" />
            </PageSection>
        </main>

        <AppFooter class="page__footer" brand="ФотоБиржа" :year="2026" />

        <BaseModal :open="isRequestFormOpen"
                   :title="selectedSpecialist ? `Заявка: ${selectedSpecialist.name}` : 'Заявка'"
                   @close="closeRequestForm">
            <ShootRequestForm v-if="selectedSpecialist"
                              :specialist="selectedSpecialist"
                              @submit="addRequest"
                              @cancel="closeRequestForm" />
        </BaseModal>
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

    // Кнопка шорт-листа и итог по заявкам в шапке.
    &__toggle {
        @include m.button;
        border-color: v.$color-surface;
    }

    &__total {
        padding: 8px 12px;
        font-weight: 700;
        border: 1px solid #ffffff55;
        border-radius: 8px;
    }

    &__catalog {
        display: grid;
        gap: v.$space-l;
    }

    &__status {
        margin: 0;
        color: v.$color-muted;

        &_error {
            color: v.$color-danger;
        }
    }

    @include m.tablet {
        padding: v.$space-l;
    }
}
</style>

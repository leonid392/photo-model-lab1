<script setup>
import { reactive, computed } from "vue";
import { storeToRefs } from "pinia";
import PageSection from "../components/PageSection.vue";
import FilterBar from "../components/FilterBar.vue";
import ItemList from "../components/ItemList.vue";
import BaseBadge from "../components/BaseBadge.vue";
import { useCatalogStore } from "../stores/catalog.js";
import { useShortlistStore } from "../stores/collection.js";

const catalog = useCatalogStore();
const shortlist = useShortlistStore();
const { items, isLoading, error, specializations, onlineCount } = storeToRefs(catalog);

const DEFAULT_FILTERS = {
    search: "",
    specialization: "all",
    maxRate: "",
    onlyOnline: false,
    sortBy: "default"
};

// Фильтры нужны только этой странице, поэтому остаются локальным состоянием.
const filters = reactive({ ...DEFAULT_FILTERS });

const SORTERS = {
    "rate-asc": (a, b) => a.hourlyRate - b.hourlyRate,
    "rate-desc": (a, b) => b.hourlyRate - a.hourlyRate,
    "reviews-desc": (a, b) => b.reviewsCount - a.reviewsCount,
    "reviews-asc": (a, b) => a.reviewsCount - b.reviewsCount
};

const filteredAndSortedItems = computed(() => {
    const query = filters.search.toLowerCase();

    const result = items.value.filter((person) => {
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

    // Сортируется копия, массив в хранилище не меняется.
    return compare ? [...result].sort(compare) : result;
});

const hasActiveFilters = computed(() => Object.keys(DEFAULT_FILTERS)
    .some((key) => filters[key] !== DEFAULT_FILTERS[key]));

function resetFilters() {
    Object.assign(filters, DEFAULT_FILTERS);
}
</script>

<template>
    <PageSection>
        <template #header>
            <h2>Каталог специалистов</h2>
            <BaseBadge variant="success">В сети: {{ onlineCount }}</BaseBadge>
        </template>

        <p v-if="isLoading" class="status">Загрузка каталога…</p>

        <p v-else-if="error" class="status status_error">{{ error }}</p>

        <div v-else class="catalog">
            <FilterBar v-model:search="filters.search"
                       v-model:specialization="filters.specialization"
                       v-model:maxRate="filters.maxRate"
                       v-model:onlyOnline="filters.onlyOnline"
                       v-model:sortBy="filters.sortBy"
                       :specializations="specializations"
                       :has-active-filters="hasActiveFilters"
                       @reset="resetFilters" />

            <ItemList :items="filteredAndSortedItems"
                      :shortlist-ids="shortlist.ids"
                      @toggle-shortlist="shortlist.toggleShortlist"
                      @reset-filters="resetFilters" />
        </div>

        <template #footer>
            Показано {{ filteredAndSortedItems.length }} из {{ items.length }} специалистов
        </template>
    </PageSection>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;

.catalog {
    display: grid;
    gap: v.$space-l;
}

.status {
    margin: 0;
    color: v.$color-muted;

    &_error {
        color: v.$color-danger;
    }
}
</style>

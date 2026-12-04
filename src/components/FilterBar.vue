<script setup>
// Панель поиска, фильтрации и сортировки каталога.
// Состояние фильтров хранится в App.vue, сюда оно приходит через v-model:имя.
// defineModel объявляет пропс и событие update:имя за один вызов.
const search = defineModel("search", { type: String, default: "" });
const specialization = defineModel("specialization", { type: String, default: "all" });
const maxRate = defineModel("maxRate", { type: [Number, String], default: "" });
const onlyOnline = defineModel("onlyOnline", { type: Boolean, default: false });
const sortBy = defineModel("sortBy", { type: String, default: "default" });

defineProps({
    specializations: {
        type: Array,
        default: () => []
    },
    hasActiveFilters: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(["reset"]);
</script>

<template>
    <form class="filters" role="search" @submit.prevent>
        <label class="filters__field filters__field_wide">
            <span class="filters__label">Поиск по имени или городу</span>
            <input v-model.trim="search"
                   class="filters__input"
                   type="search"
                   placeholder="Например, Мария или Казань">
        </label>

        <label class="filters__field">
            <span class="filters__label">Специализация</span>
            <select v-model="specialization" class="filters__input">
                <option value="all">Все специализации</option>
                <option v-for="item in specializations" :key="item" :value="item">{{ item }}</option>
            </select>
        </label>

        <label class="filters__field">
            <span class="filters__label">Ставка до, ₽/ч</span>
            <input v-model.number="maxRate"
                   class="filters__input"
                   type="number"
                   min="0"
                   step="100"
                   placeholder="Любая">
        </label>

        <label class="filters__field">
            <span class="filters__label">Сортировка</span>
            <select v-model="sortBy" class="filters__input">
                <option value="default">По умолчанию</option>
                <option value="rate-asc">Сначала дешевле</option>
                <option value="rate-desc">Сначала дороже</option>
                <option value="reviews-desc">Больше отзывов</option>
                <option value="reviews-asc">Меньше отзывов</option>
            </select>
        </label>

        <label class="filters__check">
            <input v-model="onlyOnline" type="checkbox">
            Сейчас онлайн
        </label>

        <!-- v-show: кнопка часто появляется и пропадает, элемент остаётся в DOM -->
        <button v-show="hasActiveFilters" type="button" class="filters__reset" @click="emit('reset')">
            Сбросить
        </button>
    </form>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.filters {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: v.$space-m;
    align-items: end;
    padding: v.$space-m;
    background-color: v.$color-soft;
    border-radius: v.$radius;

    @include m.tablet {
        grid-template-columns: repeat(4, minmax(0, 1fr));

        &__field_wide {
            grid-column: span 2;
        }
    }

    &__field {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    &__label {
        font-size: 14px;
        font-weight: 700;
        color: v.$color-muted;
    }

    &__input {
        @include m.field;
    }

    &__check {
        display: flex;
        align-items: center;
        gap: v.$space-s;
        min-height: 42px;
        font-weight: 700;
        cursor: pointer;

        input {
            width: 18px;
            height: 18px;
            accent-color: v.$color-online;
        }
    }

    &__reset {
        @include m.button;
    }
}
</style>

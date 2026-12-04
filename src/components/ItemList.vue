<script setup>
import SpecialistCard from "./SpecialistCard.vue";

// Контейнер каталога: строит сетку карточек и передаёт их события родителю.
defineProps({
    items: {
        type: Array,
        required: true
    },
    shortlistIds: {
        type: Array,
        default: () => []
    }
});

const emit = defineEmits(["toggle-shortlist", "request-shoot", "reset-filters"]);
</script>

<template>
    <div v-if="items.length > 0" class="cards">
        <SpecialistCard v-for="item in items"
                        :key="item.id"
                        :id="item.id"
                        :name="item.name"
                        :role="item.role"
                        :specialization="item.specialization"
                        :city="item.city"
                        :hourly-rate="item.hourlyRate"
                        :reviews-count="item.reviewsCount"
                        :portfolio-images="item.portfolioImages"
                        :is-online="item.isOnline"
                        :is-shortlisted="shortlistIds.includes(item.id)"
                        @toggle-shortlist="emit('toggle-shortlist', $event)"
                        @request-shoot="emit('request-shoot', $event)" />
    </div>

    <div v-else class="cards-empty">
        <p class="cards-empty__text">По вашему запросу ничего не найдено.</p>
        <button type="button" class="cards-empty__button" @click="emit('reset-filters')">
            Сбросить фильтры
        </button>
    </div>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

// Сетка карточек: число колонок зависит от ширины экрана.
.cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    gap: v.$space-m;
}

.cards-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: v.$space-m;
    padding: v.$space-xl v.$space-m;
    text-align: center;
    background-color: v.$color-soft;
    border-radius: v.$radius;

    &__text {
        margin: 0;
        font-size: 18px;
        color: v.$color-muted;
    }

    &__button {
        @include m.button;
        @include m.button-primary;
    }
}
</style>

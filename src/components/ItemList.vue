<script setup>
import SpecialistCard from "./SpecialistCard.vue";

// Контейнер каталога: получает массив специалистов и строит сетку карточек.
defineProps({
    items: {
        type: Array,
        required: true
    }
});
</script>

<template>
    <div v-if="items.length" class="cards">
        <SpecialistCard v-for="item in items"
                        :key="item.id"
                        :name="item.name"
                        :role="item.role"
                        :city="item.city"
                        :hourly-rate="item.hourlyRate"
                        :portfolio-images="item.portfolioImages"
                        :is-online="item.isOnline" />
    </div>

    <p v-else class="cards-empty">Специалисты не найдены.</p>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;

// Сетка карточек: число колонок зависит от ширины экрана.
.cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    gap: v.$space-m;
}

.cards-empty {
    margin: 0;
    color: v.$color-muted;
}
</style>

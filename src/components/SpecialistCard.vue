<script setup>
import { computed } from "vue";
import BaseBadge from "./BaseBadge.vue";
import SpecialistAvatar from "./SpecialistAvatar.vue";

// Карточка специалиста (вариант 16). Данные приходят от родителя только через props.
const props = defineProps({
    name: {
        type: String,
        required: true
    },
    role: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    hourlyRate: {
        type: Number,
        required: true
    },
    portfolioImages: {
        type: Array,
        default: () => []
    },
    isOnline: {
        type: Boolean,
        default: false
    }
});

const rateFormat = new Intl.NumberFormat("ru-RU");

// Первое изображение портфолио — обложка карточки, остальные — миниатюры.
const cover = computed(() => props.portfolioImages[0]);
const thumbnails = computed(() => props.portfolioImages.slice(1));
const roleVariant = computed(() => (props.role === "Фотограф" ? "accent" : "neutral"));
</script>

<template>
    <article class="card" :class="{ card_online: isOnline }">
        <div class="card__head">
            <SpecialistAvatar :name="name" :is-online="isOnline" />

            <div>
                <h3 class="card__title">{{ name }}</h3>
                <p class="card__city">{{ city }}</p>
            </div>
        </div>

        <img v-if="cover"
             class="card__image"
             :src="cover.src"
             :alt="cover.alt"
             width="300"
             height="200"
             loading="lazy">

        <div class="card__badges">
            <BaseBadge :variant="roleVariant">{{ role }}</BaseBadge>
            <BaseBadge :variant="isOnline ? 'success' : 'neutral'" size="s">
                {{ isOnline ? "В сети" : "Не в сети" }}
            </BaseBadge>
        </div>

        <p class="card__rate">
            Ставка: <strong>{{ rateFormat.format(hourlyRate) }} ₽/ч</strong>
        </p>

        <ul v-if="thumbnails.length" class="card__portfolio">
            <li v-for="image in thumbnails" :key="image.src" class="card__thumb">
                <img class="card__thumb-image" :src="image.src" :alt="image.alt" width="96" height="64" loading="lazy">
            </li>
        </ul>

        <p class="card__text">Работ в портфолио: {{ portfolioImages.length }}</p>
    </article>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.card {
    @include m.surface;
    display: flex;
    flex-direction: column;
    gap: v.$space-m;
    padding: v.$space-l;
    transition:
        box-shadow v.$transition,
        transform v.$transition;

    &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 24px #202b3c18;
    }

    // Специалист в сети: рамка карточки подсвечивается.
    &_online {
        border-color: v.$color-online;
    }

    &__head {
        display: flex;
        align-items: center;
        gap: v.$space-m;
    }

    &__title {
        margin: 0;
        font-size: 20px;
        line-height: 1.3;
    }

    &__city,
    &__text {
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

    &__badges {
        display: flex;
        flex-wrap: wrap;
        gap: v.$space-s;
    }

    &__rate {
        margin: 0;
    }

    &__portfolio {
        display: flex;
        gap: v.$space-s;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    &__thumb-image {
        width: 96px;
        height: 64px;
        object-fit: cover;
        border-radius: 6px;
    }

    &__text {
        margin-top: auto;
        font-size: 14px;
    }
}
</style>

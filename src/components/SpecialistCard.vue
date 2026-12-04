<script setup>
import { computed } from "vue";
import BaseBadge from "./BaseBadge.vue";
import SpecialistAvatar from "./SpecialistAvatar.vue";
import { formatRub } from "../format.js";

// Карточка специалиста (вариант 16). Данные приходят от родителя через props,
// о нажатии кнопок карточка сообщает родителю событиями.
const props = defineProps({
    id: {
        type: Number,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    role: {
        type: String,
        required: true
    },
    specialization: {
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
    reviewsCount: {
        type: Number,
        default: 0
    },
    portfolioImages: {
        type: Array,
        default: () => []
    },
    isOnline: {
        type: Boolean,
        default: false
    },
    isShortlisted: {
        type: Boolean,
        default: false
    }
});

// toggle-shortlist — добавить или убрать специалиста из шорт-листа,
// request-shoot — выбрать специалиста для заявки на съёмку.
const emit = defineEmits(["toggle-shortlist", "request-shoot"]);

// Первое изображение портфолио — обложка карточки, остальные — миниатюры.
const cover = computed(() => props.portfolioImages[0]);
const thumbnails = computed(() => props.portfolioImages.slice(1));
const roleVariant = computed(() => (props.role === "Фотограф" ? "accent" : "neutral"));
</script>

<template>
    <article class="card" :class="{ card_online: isOnline, card_shortlisted: isShortlisted }">
        <div class="card__head">
            <SpecialistAvatar :name="name" :is-online="isOnline" />

            <div>
                <h3 class="card__title">{{ name }}</h3>
                <p class="card__city">{{ city }} · {{ specialization }}</p>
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
            Ставка: <strong>{{ formatRub(hourlyRate) }}/ч</strong>
        </p>

        <ul v-if="thumbnails.length" class="card__portfolio">
            <li v-for="image in thumbnails" :key="image.src" class="card__thumb">
                <img class="card__thumb-image" :src="image.src" :alt="image.alt" width="96" height="64" loading="lazy">
            </li>
        </ul>

        <p class="card__text">Отзывов: {{ reviewsCount }} · работ: {{ portfolioImages.length }}</p>

        <div class="card__actions">
            <button type="button"
                    class="card__button"
                    :class="{ card__button_active: isShortlisted }"
                    :aria-pressed="isShortlisted"
                    @click="emit('toggle-shortlist', id)">
                {{ isShortlisted ? "В шорт-листе ✓" : "В шорт-лист" }}
            </button>

            <button type="button"
                    class="card__button card__button_primary"
                    @click="emit('request-shoot', id)">
                Оставить заявку
            </button>
        </div>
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

    // Специалист в шорт-листе: фон чуть темнее.
    &_shortlisted {
        background-color: v.$color-soft;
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
        font-size: 14px;
    }

    // Кнопки прижаты к низу, чтобы в сетке они стояли на одной линии.
    &__actions {
        display: flex;
        flex-wrap: wrap;
        gap: v.$space-s;
        margin-top: auto;
    }

    &__button {
        @include m.button;
        flex: 1 1 auto;

        &_active {
            color: v.$color-surface;
            background-color: v.$color-online;
            border-color: v.$color-online;

            &:hover {
                background-color: #257f3f;
            }
        }

        &_primary {
            @include m.button-primary;
        }
    }
}
</style>

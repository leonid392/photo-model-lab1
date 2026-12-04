<script setup>
import { formatRub } from "../format.js";

// Блок шорт-листа: список выбранных специалистов и итоги по нему.
defineProps({
    items: {
        type: Array,
        required: true
    },
    averageRate: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(["remove", "request-shoot", "close"]);
</script>

<template>
    <aside class="shortlist" aria-label="Шорт-лист">
        <header class="shortlist__header">
            <h2 class="shortlist__title">Шорт-лист</h2>
            <button type="button" class="shortlist__button" @click="emit('close')">Скрыть</button>
        </header>

        <template v-if="items.length">
            <p class="shortlist__summary">
                Специалистов: <strong>{{ items.length }}</strong>,
                средняя ставка: <strong>{{ formatRub(averageRate) }}/ч</strong>
            </p>

            <ul class="shortlist__list">
                <li v-for="item in items" :key="item.id" class="shortlist__item">
                    <span class="shortlist__name">
                        {{ item.name }}
                        <span class="shortlist__meta">{{ item.role }}, {{ formatRub(item.hourlyRate) }}/ч</span>
                    </span>

                    <span class="shortlist__actions">
                        <button type="button"
                                class="shortlist__button shortlist__button_primary"
                                @click="emit('request-shoot', item.id)">
                            Заявка
                        </button>
                        <button type="button"
                                class="shortlist__button"
                                :aria-label="`Убрать ${item.name} из шорт-листа`"
                                @click="emit('remove', item.id)">
                            Убрать
                        </button>
                    </span>
                </li>
            </ul>
        </template>

        <p v-else class="shortlist__summary">
            Шорт-лист пуст. Добавьте специалистов кнопкой «В шорт-лист» в каталоге.
        </p>
    </aside>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.shortlist {
    @include m.surface;
    display: flex;
    flex-direction: column;
    gap: v.$space-m;
    padding: v.$space-l;
    border-color: v.$color-primary;

    &__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: v.$space-m;
    }

    &__title {
        margin: 0;
        font-size: 24px;
    }

    &__summary {
        margin: 0;
    }

    &__list {
        display: flex;
        flex-direction: column;
        gap: v.$space-s;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    &__item {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: v.$space-s;
        padding: v.$space-s 0;
        border-bottom: 1px solid v.$color-border;
    }

    &__name {
        display: flex;
        flex-direction: column;
        font-weight: 700;
    }

    &__meta {
        font-size: 14px;
        font-weight: 400;
        color: v.$color-muted;
    }

    &__actions {
        display: flex;
        gap: v.$space-s;
    }

    &__button {
        @include m.button;

        &_primary {
            @include m.button-primary;
        }
    }
}
</style>

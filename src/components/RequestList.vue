<script setup>
import { formatRub, formatDate } from "../format.js";

// Отправленные заявки пользователя.
defineProps({
    requests: {
        type: Array,
        required: true
    }
});

const emit = defineEmits(["cancel-request"]);
</script>

<template>
    <div v-if="requests.length" class="requests">
        <ul class="requests__list">
            <li v-for="request in requests" :key="request.id" class="requests__item">
                <div>
                    <p class="requests__title">{{ request.specialistName }} — {{ request.workType }}</p>
                    <p class="requests__meta">
                        {{ formatDate(request.date) }}, {{ request.hours }} ч × {{ formatRub(request.hourlyRate) }},
                        клиент: {{ request.clientName }}
                    </p>
                </div>

                <div class="requests__side">
                    <strong>{{ formatRub(request.estimate) }}</strong>
                    <button type="button" class="requests__cancel" @click="emit('cancel-request', request.id)">
                        Отменить
                    </button>
                </div>
            </li>
        </ul>
    </div>

    <p v-else class="requests__empty">Заявок пока нет. Нажмите «Оставить заявку» на карточке специалиста.</p>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.requests {
    &__list {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    &__item {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: v.$space-m;
        padding: v.$space-m 0;
        border-bottom: 1px solid v.$color-border;
    }

    &__title {
        margin: 0;
        font-weight: 700;
    }

    &__meta,
    &__empty {
        margin: 0;
        color: v.$color-muted;
    }

    &__side {
        display: flex;
        align-items: center;
        gap: v.$space-m;
    }

    &__cancel {
        @include m.button;
        color: v.$color-danger;
        border-color: v.$color-danger;
    }
}
</style>

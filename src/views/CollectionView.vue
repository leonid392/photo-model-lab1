<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import PageSection from "../components/PageSection.vue";
import RequestList from "../components/RequestList.vue";
import BaseBadge from "../components/BaseBadge.vue";
import { useCatalogStore } from "../stores/catalog.js";
import { useShortlistStore } from "../stores/collection.js";
import { formatRub } from "../format.js";

const router = useRouter();
const catalog = useCatalogStore();
const shortlist = useShortlistStore();
const { count, requests, requestsCount, requestsHours, requestsTotal } = storeToRefs(shortlist);

// В хранилище коллекции лежат только id, профили берутся из каталога.
const shortlistItems = computed(() => catalog.items.filter((person) => shortlist.has(person.id)));

const averageRate = computed(() => {
    if (shortlistItems.value.length === 0) {
        return 0;
    }

    const sum = shortlistItems.value.reduce((total, person) => total + person.hourlyRate, 0);
    return Math.round(sum / shortlistItems.value.length);
});

function orderShoot(id) {
    shortlist.selectForRequest(id);
    router.push({ name: "checkout" });
}
</script>

<template>
    <PageSection>
        <template #header>
            <h2>Шорт-лист</h2>
            <BaseBadge variant="success">Специалистов: {{ count }}</BaseBadge>
        </template>

        <div v-if="shortlistItems.length" class="shortlist">
            <table class="shortlist__table">
                <thead>
                    <tr>
                        <th>Специалист</th>
                        <th>Роль</th>
                        <th>Город</th>
                        <th>Ставка</th>
                        <th><span class="visually-hidden">Действия</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="person in shortlistItems" :key="person.id">
                        <td>
                            <RouterLink :to="{ name: 'specialist', params: { id: person.id } }">{{ person.name }}</RouterLink>
                        </td>
                        <td>{{ person.role }}</td>
                        <td>{{ person.city }}</td>
                        <td>{{ formatRub(person.hourlyRate) }}/ч</td>
                        <td class="shortlist__actions">
                            <button type="button" class="shortlist__button shortlist__button_primary" @click="orderShoot(person.id)">
                                Заявка
                            </button>
                            <button type="button" class="shortlist__button" @click="shortlist.toggleShortlist(person.id)">
                                Убрать
                            </button>
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3">Средняя ставка</td>
                        <td colspan="2">{{ formatRub(averageRate) }}/ч</td>
                    </tr>
                </tfoot>
            </table>

            <button type="button" class="shortlist__button shortlist__clear" @click="shortlist.clearShortlist">
                Очистить шорт-лист
            </button>
        </div>

        <p v-else class="shortlist__empty">
            Шорт-лист пуст. Добавьте специалистов в
            <RouterLink :to="{ name: 'catalog' }">каталоге</RouterLink>.
        </p>
    </PageSection>

    <PageSection>
        <template #header>
            <h2>Мои заявки</h2>
            <BaseBadge v-if="requestsCount" variant="accent">
                {{ requestsCount }} шт., {{ requestsHours }} ч, {{ formatRub(requestsTotal) }}
            </BaseBadge>
        </template>

        <RequestList :requests="requests" @cancel-request="shortlist.cancelRequest" />
    </PageSection>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.shortlist {
    display: grid;
    gap: v.$space-m;
    justify-items: start;
    overflow-x: auto;

    &__table {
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

        a {
            font-weight: 700;
            color: v.$color-primary;
        }

        tfoot td {
            font-weight: 700;
            border-bottom: none;
        }
    }

    &__actions {
        display: flex;
        flex-wrap: wrap;
        gap: v.$space-s;
    }

    &__button {
        @include m.button;
        padding: 6px 12px;

        &_primary {
            @include m.button-primary;
        }
    }

    &__clear {
        color: v.$color-danger;
        border-color: v.$color-danger;
    }

    &__empty {
        margin: 0;
        color: v.$color-muted;
    }
}

.visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}
</style>

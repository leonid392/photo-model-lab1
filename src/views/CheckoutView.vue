<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import PageSection from "../components/PageSection.vue";
import ShootRequestForm from "../components/ShootRequestForm.vue";
import { useCatalogStore } from "../stores/catalog.js";
import { useShortlistStore } from "../stores/collection.js";
import { formatRub } from "../format.js";

const router = useRouter();
const catalog = useCatalogStore();
const shortlist = useShortlistStore();
const { items, isLoading } = storeToRefs(catalog);

// Ссылка на state хранилища: специалист, выбранный на странице /specialist/:id,
// сразу стоит в списке, а его ставка — в калькуляторе формы.
const { selectedSpecialistId } = storeToRefs(shortlist);

const specialist = computed(() => catalog.getById(selectedSpecialistId.value) ?? null);

function onSubmit(formData) {
    shortlist.createShootRequest(specialist.value, formData);
    router.push({ name: "home", query: { sent: "1" } });
}

function onCancel() {
    router.push({ name: "catalog" });
}
</script>

<template>
    <PageSection>
        <template #header>
            <h2>Заявка на съёмку</h2>
        </template>

        <p v-if="isLoading" class="checkout__status">Загрузка каталога…</p>

        <div v-else class="checkout">
            <label class="checkout__field">
                <span class="checkout__label">Специалист</span>
                <select v-model.number="selectedSpecialistId" class="checkout__select">
                    <option :value="null" disabled>Выберите специалиста</option>
                    <option v-for="item in items" :key="item.id" :value="item.id">
                        {{ item.name }} — {{ item.role }}, {{ formatRub(item.hourlyRate) }}/ч
                    </option>
                </select>
            </label>

            <ShootRequestForm v-if="specialist"
                              :specialist="specialist"
                              @submit="onSubmit"
                              @cancel="onCancel" />

            <p v-else class="checkout__status">
                Выберите специалиста в списке или на его странице в
                <RouterLink :to="{ name: 'catalog' }">каталоге</RouterLink>.
            </p>
        </div>
    </PageSection>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.checkout {
    display: grid;
    gap: v.$space-l;
    max-width: 640px;

    &__field {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    &__label {
        font-size: 14px;
        font-weight: 700;
    }

    &__select {
        @include m.field;
    }

    &__status {
        margin: 0;
        color: v.$color-muted;
    }
}
</style>

<script setup>
import { reactive, computed, watch } from "vue";
import { formatRub } from "../format.js";

// Форма заявки выбранному специалисту. Смета = ставка × количество часов.
const props = defineProps({
    specialist: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(["submit", "cancel"]);

const PHOTO_TYPES = ["Портретная", "Семейная", "Свадебная", "Предметная", "Репортаж"];
const RETOUCH_TYPES = ["Ретушь портретов", "Обработка серии снимков", "Цветокоррекция"];
const MAX_HOURS = 12;

// Сегодняшняя дата в формате поля type="date" (ГГГГ-ММ-ДД, местное время).
const now = new Date();
const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
].join("-");

const form = reactive({
    clientName: "",
    phone: "",
    date: "",
    workType: "",
    hours: 2,
    comment: ""
});

// Ошибку поля показываем после того, как пользователь из него ушёл
// или попытался отправить форму.
const touched = reactive({
    clientName: false,
    phone: false,
    date: false,
    workType: false,
    hours: false
});

const isRetoucher = computed(() => props.specialist.role === "Ретушёр");
const workTypes = computed(() => (isRetoucher.value ? RETOUCH_TYPES : PHOTO_TYPES));

// Если на странице выбрали другого специалиста, вид работы мог стать недопустимым.
watch(workTypes, (types) => {
    if (!types.includes(form.workType)) {
        form.workType = "";
    }
});

const errors = computed(() => {
    const result = {};
    const digits = form.phone.replace(/\D/g, "");

    if (form.clientName.length < 2) {
        result.clientName = "Укажите имя, не короче двух букв.";
    }

    if (digits.length !== 11) {
        result.phone = "Телефон должен содержать 11 цифр, например +7 917 123-45-67.";
    }

    if (!form.date) {
        result.date = "Выберите дату.";
    } else if (form.date < today) {
        result.date = "Дата не может быть в прошлом.";
    }

    if (!form.workType) {
        result.workType = "Выберите вид работы.";
    }

    // При пустом поле v-model.number оставляет строку "", поэтому проверяем тип.
    if (!Number.isInteger(form.hours) || form.hours < 1 || form.hours > MAX_HOURS) {
        result.hours = `Количество часов — целое число от 1 до ${MAX_HOURS}.`;
    }

    return result;
});

const isValid = computed(() => Object.keys(errors.value).length === 0);

// Смета пересчитывается при каждом изменении поля «Количество часов».
const estimate = computed(() => (errors.value.hours ? 0 : props.specialist.hourlyRate * form.hours));

function onSubmit() {
    Object.keys(touched).forEach((field) => {
        touched[field] = true;
    });

    if (!isValid.value) {
        return;
    }

    emit("submit", {
        clientName: form.clientName,
        phone: form.phone,
        date: form.date,
        workType: form.workType,
        hours: form.hours,
        comment: form.comment,
        estimate: estimate.value
    });
}
</script>

<template>
    <form class="form" novalidate @submit.prevent="onSubmit">
        <p class="form__specialist">
            {{ specialist.role }} <strong>{{ specialist.name }}</strong>,
            ставка {{ formatRub(specialist.hourlyRate) }}/ч
        </p>

        <label class="form__field">
            <span class="form__label">Ваше имя</span>
            <input v-model.trim="form.clientName"
                   class="form__input"
                   :class="{ form__input_invalid: touched.clientName && errors.clientName }"
                   type="text"
                   autocomplete="name"
                   autofocus
                   @blur="touched.clientName = true">
            <span v-if="touched.clientName && errors.clientName" class="form__error">{{ errors.clientName }}</span>
        </label>

        <label class="form__field">
            <span class="form__label">Телефон</span>
            <input v-model.trim="form.phone"
                   class="form__input"
                   :class="{ form__input_invalid: touched.phone && errors.phone }"
                   type="tel"
                   autocomplete="tel"
                   placeholder="+7 917 123-45-67"
                   @blur="touched.phone = true">
            <span v-if="touched.phone && errors.phone" class="form__error">{{ errors.phone }}</span>
        </label>

        <div class="form__row">
            <label class="form__field">
                <span class="form__label">Дата</span>
                <input v-model="form.date"
                       class="form__input"
                       :class="{ form__input_invalid: touched.date && errors.date }"
                       type="date"
                       :min="today"
                       @blur="touched.date = true">
                <span v-if="touched.date && errors.date" class="form__error">{{ errors.date }}</span>
            </label>

            <label class="form__field">
                <span class="form__label">Количество часов</span>
                <input v-model.number="form.hours"
                       class="form__input"
                       :class="{ form__input_invalid: touched.hours && errors.hours }"
                       type="number"
                       min="1"
                       :max="MAX_HOURS"
                       step="1"
                       @blur="touched.hours = true">
                <span v-if="touched.hours && errors.hours" class="form__error">{{ errors.hours }}</span>
            </label>
        </div>

        <label class="form__field">
            <span class="form__label">{{ isRetoucher ? "Вид обработки" : "Вид съёмки" }}</span>
            <select v-model="form.workType"
                    class="form__input"
                    :class="{ form__input_invalid: touched.workType && errors.workType }"
                    @blur="touched.workType = true">
                <option value="" disabled>Выберите из списка</option>
                <option v-for="type in workTypes" :key="type" :value="type">{{ type }}</option>
            </select>
            <span v-if="touched.workType && errors.workType" class="form__error">{{ errors.workType }}</span>
        </label>

        <label class="form__field">
            <span class="form__label">Комментарий (необязательно)</span>
            <textarea v-model.trim="form.comment" class="form__input" rows="3"></textarea>
        </label>

        <p class="form__estimate">
            <template v-if="estimate > 0">
                Смета: {{ formatRub(specialist.hourlyRate) }} × {{ form.hours }} ч =
                <strong>{{ formatRub(estimate) }}</strong>
            </template>
            <template v-else>Смета появится после ввода количества часов.</template>
        </p>

        <div class="form__actions">
            <button type="button" class="form__button" @click="emit('cancel')">Отмена</button>
            <button type="submit" class="form__button form__button_primary">Отправить заявку</button>
        </div>
    </form>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;
@use "../assets/scss/mixins" as m;

.form {
    display: flex;
    flex-direction: column;
    gap: v.$space-m;

    &__specialist {
        margin: 0;
        color: v.$color-muted;
    }

    &__row {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: v.$space-m;

        @include m.tablet {
            grid-template-columns: repeat(2, minmax(0, 1fr));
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
    }

    &__input {
        @include m.field;
        resize: vertical;

        &_invalid {
            border-color: v.$color-danger;
        }
    }

    &__error {
        font-size: 14px;
        color: v.$color-danger;
    }

    &__estimate {
        margin: 0;
        padding: v.$space-m;
        background-color: v.$color-soft;
        border-radius: 8px;
    }

    &__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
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

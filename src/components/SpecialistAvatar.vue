<script setup>
import { computed } from "vue";

// Аватар специалиста: инициалы и индикатор «в сети».
const props = defineProps({
    name: {
        type: String,
        required: true
    },
    isOnline: {
        type: Boolean,
        default: false
    }
});

// Инициалы из имени и фамилии: «Мария Волкова» → «МВ».
const initials = computed(() => props.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase());
</script>

<template>
    <span class="avatar" :class="{ avatar_online: isOnline }" :title="isOnline ? 'В сети' : 'Не в сети'">
        {{ initials }}
    </span>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;

.avatar {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    font-size: 18px;
    font-weight: 700;
    color: v.$color-primary-dark;
    background-color: v.$color-soft;
    border: 3px solid v.$color-border;
    border-radius: 50%;

    // Вариант 16: модификатор назначается через :class по пропсу isOnline.
    &_online {
        border-color: v.$color-online;

        &::after {
            content: "";
            position: absolute;
            right: -2px;
            bottom: -2px;
            width: 14px;
            height: 14px;
            background-color: v.$color-online;
            border: 2px solid v.$color-surface;
            border-radius: 50%;
        }
    }
}
</style>

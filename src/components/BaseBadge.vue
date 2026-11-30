<script setup>
// Атомарный компонент: оформление задаётся props, текст — через слот.
defineProps({
    variant: {
        type: String,
        default: "neutral",
        validator: (value) => ["neutral", "accent", "success"].includes(value)
    },
    size: {
        type: String,
        default: "m",
        validator: (value) => ["s", "m"].includes(value)
    }
});
</script>

<template>
    <span class="badge" :class="[`badge_${variant}`, `badge_size_${size}`]">
        <slot></slot>
    </span>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as v;

.badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
    border-radius: 999px;

    &_size_s {
        padding: 3px 10px;
        font-size: 13px;
    }

    &_size_m {
        padding: 5px 12px;
        font-size: 14px;
    }

    &_neutral {
        color: v.$color-muted;
        background-color: v.$color-soft;
    }

    &_accent {
        color: v.$color-surface;
        background-color: v.$color-primary;
    }

    &_success {
        color: v.$color-surface;
        background-color: v.$color-online;
    }
}
</style>

import { defineStore } from "pinia";
import { fetchSpecialists } from "../api.js";

// Хранилище каталога: все специалисты и состояние загрузки.
export const useCatalogStore = defineStore("catalog", {
    state: () => ({
        items: [],
        // true с самого начала, чтобы страницы не показывали «не найдено» до загрузки.
        isLoading: true,
        error: ""
    }),

    getters: {
        // Геттер возвращает функцию: catalog.getById(5).
        getById: (state) => (id) => state.items.find((item) => item.id === id),

        specializations: (state) => [...new Set(state.items.map((item) => item.specialization))],

        onlineCount: (state) => state.items.filter((item) => item.isOnline).length,

        // Три специалиста с наибольшим числом отзывов — для главной страницы.
        popular: (state) => [...state.items]
            .sort((a, b) => b.reviewsCount - a.reviewsCount)
            .slice(0, 3)
    },

    actions: {
        async loadSpecialists() {
            if (this.items.length > 0) {
                return;
            }

            this.isLoading = true;
            this.error = "";

            try {
                this.items = await fetchSpecialists();
            } catch (error) {
                this.error = error.message;
            } finally {
                this.isLoading = false;
            }
        }
    }
});

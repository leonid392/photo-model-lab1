import { defineStore } from "pinia";

// Ключи те же, что в ЛР5–ЛР8: сохранённые ранее данные подхватываются.
const SHORTLIST_KEY = "photobirzha.shortlist";
const REQUESTS_KEY = "photobirzha.requests";

function loadList(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

// Хранилище пользовательской коллекции (вариант 16):
// шорт-лист специалистов и оформленные заявки на съёмку.
export const useShortlistStore = defineStore("shortlist", {
    state: () => ({
        ids: loadList(SHORTLIST_KEY),
        requests: loadList(REQUESTS_KEY),
        // Специалист, выбранный для заявки на странице /specialist/:id.
        selectedSpecialistId: null
    }),

    getters: {
        count: (state) => state.ids.length,

        has: (state) => (id) => state.ids.includes(id),

        requestsCount: (state) => state.requests.length,

        requestsHours: (state) => state.requests.reduce((sum, request) => sum + request.hours, 0),

        requestsTotal: (state) => state.requests.reduce((sum, request) => sum + request.estimate, 0)
    },

    actions: {
        toggleShortlist(id) {
            const index = this.ids.indexOf(id);

            if (index === -1) {
                this.ids.push(id);
            } else {
                this.ids.splice(index, 1);
            }
        },

        clearShortlist() {
            this.ids = [];
        },

        selectForRequest(id) {
            this.selectedSpecialistId = id;
        },

        createShootRequest(specialist, formData) {
            this.requests.push({
                id: Date.now(),
                specialistId: specialist.id,
                specialistName: specialist.name,
                hourlyRate: specialist.hourlyRate,
                ...formData
            });

            this.selectedSpecialistId = null;
        },

        cancelRequest(id) {
            this.requests = this.requests.filter((request) => request.id !== id);
        }
    }
});

// Сохранение в localStorage при каждом изменении state.
// Вызывается один раз в main.js после подключения Pinia.
// detached: true — подписка не снимается при размонтировании компонентов.
export function syncShortlistWithStorage(pinia) {
    const store = useShortlistStore(pinia);

    store.$subscribe((mutation, state) => {
        localStorage.setItem(SHORTLIST_KEY, JSON.stringify(state.ids));
        localStorage.setItem(REQUESTS_KEY, JSON.stringify(state.requests));
    }, { detached: true });
}

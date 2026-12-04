// Работа с localStorage. Ключ шорт-листа тот же, что в ЛР5 и ЛР6,
// поэтому сохранённый ранее список подхватывается.
export const SHORTLIST_KEY = "photobirzha.shortlist";
export const REQUESTS_KEY = "photobirzha.requests";

export function loadList(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export function saveList(key, list) {
    try {
        localStorage.setItem(key, JSON.stringify(list));
    } catch {
        // Хранилище может быть недоступно (приватный режим, переполнение) —
        // приложение продолжает работать без сохранения.
    }
}

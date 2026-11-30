// Локальное состояние пользователя: шорт-лист хранится в localStorage.
const SHORTLIST_KEY = "photobirzha.shortlist";

// В шорт-листе сохраняются только id специалистов, сами профили приходят с сервера.
export function loadShortlist() {
    try {
        const saved = JSON.parse(localStorage.getItem(SHORTLIST_KEY));

        if (!Array.isArray(saved)) {
            return [];
        }

        // В ЛР5 в шорт-лист записывались объекты целиком — берём из них id.
        return saved
            .map((item) => (typeof item === "object" && item !== null ? item.id : item))
            .filter(Number.isInteger);
    } catch {
        return [];
    }
}

export function saveShortlist(ids) {
    try {
        localStorage.setItem(SHORTLIST_KEY, JSON.stringify(ids));
        return true;
    } catch {
        return false;
    }
}

export function isShortlistKey(key) {
    return key === null || key === SHORTLIST_KEY;
}

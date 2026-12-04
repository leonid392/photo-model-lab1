const rubFormat = new Intl.NumberFormat("ru-RU");

// 12500 → «12 500 ₽»
export function formatRub(value) {
    return `${rubFormat.format(value)} ₽`;
}

// «2026-12-20» → «20.12.2026»
export function formatDate(isoDate) {
    const [year, month, day] = isoDate.split("-");
    return `${day}.${month}.${year}`;
}

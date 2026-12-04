// Загрузка каталога. Файл public/data/specialists.json раздаёт сервер Vite,
// поэтому отдельный json-server из ЛР6 запускать не нужно.
const CATALOG_URL = `${import.meta.env.BASE_URL}data/specialists.json`;

export async function fetchSpecialists() {
    let response;

    try {
        response = await fetch(CATALOG_URL);
    } catch {
        throw new Error("Нет соединения с сервером. Проверьте, что запущен npm run dev.");
    }

    // fetch не отклоняет промис при статусах 404/500, поэтому проверяем ok.
    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку ${response.status}. Попробуйте позже.`);
    }

    return response.json();
}

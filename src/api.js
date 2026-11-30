// Модуль сетевых запросов к мок-серверу json-server.
export const API_URL = "http://localhost:3000";

// Общая функция запроса: сетевой сбой и HTTP-ошибки превращаются
// в Error с понятным для пользователя текстом.
async function request(path, options = {}) {
    try {
        const response = await fetch(API_URL + path, options);

        // fetch не отклоняет промис при статусах 404/500, поэтому проверяем ok.
        if (!response.ok) {
            throw new Error(`Сервер вернул ошибку ${response.status}. Попробуйте позже.`);
        }

        return await response.json();
    } catch (error) {
        // TypeError возникает, когда запрос не дошёл до сервера.
        if (error instanceof TypeError) {
            throw new Error("Нет соединения с сервером. Проверьте подключение и запуск json-server.");
        }

        throw error;
    }
}

function postJson(path, data) {
    return request(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
}

// GET: список профилей специалистов.
export function getSpecialists() {
    return request("/specialists");
}

// GET: отзывы о фотографах, опубликованные через форму.
export function getReviews() {
    return request("/reviews");
}

// POST: новый отзыв о фотографе.
export function createReview(review) {
    return postJson("/reviews", review);
}

// POST: заявка на организацию фотосъёмки с выбранным специалистом.
export function createShootingRequest(shootingRequest) {
    return postJson("/requests", shootingRequest);
}

// Точка входа: связывает сетевые запросы, интерфейс и локальное хранилище.
import { API_URL, getSpecialists, getReviews, createReview, createShootingRequest } from "./api.js";
import {
    renderCards, showCardsLoading, showError, updateShortlistButton, setStatus,
    setFormBusy, fillSelect, setSelectLoading, renderReviews, formatRate
} from "./ui.js";
import { loadShortlist, saveShortlist, isShortlistKey } from "./storage.js";

const state = {
    specialists: [],
    reviews: [],
    shortlist: loadShortlist(),
    loaded: false
};

const catalog = document.querySelector("#catalog-container");
const shortlistContainer = document.querySelector("#shortlist-container");
const shortlistStatus = document.querySelector("#shortlist-status");
const shortlistEmpty = document.querySelector("#shortlist-empty");

const reviewForm = document.querySelector("#review-form");
const photographerSelect = document.querySelector("#review-photographer");
const reviewStatus = document.querySelector("#review-status");
const reviewList = document.querySelector("#review-list");
const reviewListTitle = document.querySelector("#review-list-title");
const reviewsEmpty = document.querySelector("#reviews-empty");

const requestForm = document.querySelector("#request-form");
const specialistSelect = document.querySelector("#request-specialist");
const hoursInput = document.querySelector("#hours");
const requestSummary = document.querySelector("#request-summary");
const requestStatus = document.querySelector("#request-status");

// Число отзывов = исходное значение из профиля + отзывы, опубликованные через форму.
function withReviewCounts(specialists) {
    return specialists.map((person) => ({
        ...person,
        reviewsCount: person.reviewsCount + state.reviews.filter((review) => review.specialistId === person.id).length
    }));
}

// Два GET-запроса выполняются параллельно.
async function loadCatalogData() {
    const [specialists, reviews] = await Promise.all([getSpecialists(), getReviews()]);
    state.specialists = specialists;
    state.reviews = reviews;
    state.loaded = true;
}

function toggleShortlist(id) {
    const isSaved = state.shortlist.includes(id);
    const next = isSaved ? state.shortlist.filter((savedId) => savedId !== id) : [...state.shortlist, id];

    if (!saveShortlist(next)) {
        setStatus(shortlistStatus, "Не удалось сохранить шорт-лист. Проверьте настройки браузера.", "error");
        return null;
    }

    state.shortlist = next;
    const person = state.specialists.find((entry) => entry.id === id);
    setStatus(shortlistStatus, isSaved
        ? `${person.name} — профиль убран из шорт-листа.`
        : `${person.name} — профиль добавлен в шорт-лист.`);
    return !isSaved;
}

// ---------- Каталог ----------

function renderCatalog() {
    renderCards(catalog, withReviewCounts(state.specialists), new Set(state.shortlist));
}

function renderSelectedReviews() {
    const id = Number(photographerSelect.value);
    const photographer = state.specialists.find((person) => person.id === id);
    reviewListTitle.textContent = photographer ? `Отзывы — ${photographer.name}` : "Отзывы";
    renderReviews(reviewList, reviewsEmpty, state.reviews.filter((review) => review.specialistId === id));
}

function fillReviewForm() {
    const photographers = state.specialists.filter((person) => person.profession === "Фотограф");
    fillSelect(photographerSelect, photographers, "— Выберите фотографа —", (person) => person.name);

    const requestedId = Number(new URLSearchParams(location.search).get("photographer"));
    const preselected = photographers.find((person) => person.id === requestedId)
        ?? photographers.find((person) => state.reviews.some((review) => review.specialistId === person.id));

    if (preselected) {
        photographerSelect.value = String(preselected.id);
    }

    reviewForm.querySelector("[type=submit]").disabled = false;
    renderSelectedReviews();
}

function logAnalytics(city) {
    const photographers = state.specialists.filter((person) => person.profession === "Фотограф" && person.city === city);
    const averageRate = photographers.length
        ? photographers.reduce((total, person) => total + person.hourlyRate, 0) / photographers.length
        : null;
    const mostReviewed = withReviewCounts(state.specialists)
        .reduce((best, person) => (best === null || person.reviewsCount > best.reviewsCount ? person : best), null);

    console.log("Лабораторная работа №6. Вариант 16");
    console.log(`GET ${API_URL}/specialists — получено профилей: ${state.specialists.length}`);
    console.log(`Средняя ставка фотографов (${city}): ${averageRate === null ? "нет данных" : formatRate(averageRate)}`);

    if (mostReviewed) {
        console.log(`Больше всего отзывов: ${mostReviewed.name} — ${mostReviewed.reviewsCount}`);
    }
}

async function initCatalog() {
    showCardsLoading(catalog, "Загружаем специалистов с сервера…");
    setSelectLoading(photographerSelect, "Загрузка фотографов…");
    reviewForm.querySelector("[type=submit]").disabled = true;

    try {
        await loadCatalogData();
    } catch (error) {
        showError(catalog, error.message, initCatalog);
        setSelectLoading(photographerSelect, "Список недоступен");
        return;
    }

    renderCatalog();
    fillReviewForm();
    logAnalytics("Уфа");
}

// Делегирование: один обработчик на контейнере карточек.
function handleCatalogClick(event) {
    const action = event.target.closest("[data-action]");

    if (!action || !catalog.contains(action)) {
        return;
    }

    const id = Number(action.closest(".card[data-id]").dataset.id);

    if (action.dataset.action === "review") {
        event.preventDefault();
        photographerSelect.value = String(id);
        setStatus(reviewStatus, "");
        renderSelectedReviews();
        photographerSelect.focus();
        return;
    }

    if (action.dataset.action === "shortlist") {
        const isSaved = toggleShortlist(id);

        if (isSaved !== null) {
            updateShortlistButton(action, isSaved);
        }
    }
}

async function handleReviewSubmit(event) {
    event.preventDefault();
    const fields = new FormData(reviewForm);
    const specialistId = Number(fields.get("specialistId"));
    const author = String(fields.get("author") ?? "").trim();
    const text = String(fields.get("text") ?? "").trim();
    const photographer = state.specialists.find((person) => person.id === specialistId && person.profession === "Фотограф");

    if (!photographer || !author || !text) {
        setStatus(reviewStatus, "Выберите фотографа, укажите имя и напишите отзыв.", "error");
        return;
    }

    setFormBusy(reviewForm, true, "Публикация…");
    setStatus(reviewStatus, "Отправляем отзыв на сервер…", "loading");

    try {
        const saved = await createReview({ specialistId, author, text, createdAt: new Date().toISOString() });
        state.reviews.push(saved);
        reviewForm.reset();
        photographerSelect.value = String(specialistId);
        renderCatalog();
        renderSelectedReviews();
        setStatus(reviewStatus, "Отзыв опубликован.", "success");
    } catch (error) {
        setStatus(reviewStatus, error.message, "error");
    } finally {
        setFormBusy(reviewForm, false);
    }
}

// ---------- Шорт-лист ----------

function renderShortlist() {
    const profiles = new Map(withReviewCounts(state.specialists).map((person) => [person.id, person]));
    const saved = state.shortlist.map((id) => profiles.get(id)).filter(Boolean);
    renderCards(shortlistContainer, saved, new Set(state.shortlist));
    shortlistEmpty.hidden = saved.length !== 0;
}

async function initCollection() {
    shortlistEmpty.hidden = true;

    if (state.shortlist.length === 0) {
        shortlistContainer.replaceChildren();
        shortlistEmpty.hidden = false;
        return;
    }

    showCardsLoading(shortlistContainer, "Загружаем профили из шорт-листа…", Math.min(state.shortlist.length, 4));

    try {
        await loadCatalogData();
    } catch (error) {
        showError(shortlistContainer, error.message, initCollection);
        return;
    }

    renderShortlist();
}

function handleShortlistClick(event) {
    const action = event.target.closest("[data-action=shortlist]");

    if (!action || !shortlistContainer.contains(action)) {
        return;
    }

    if (toggleShortlist(Number(action.closest(".card[data-id]").dataset.id)) === null) {
        return;
    }

    renderShortlist();
    const nextButton = shortlistContainer.querySelector("[data-action=shortlist]");
    (nextButton ?? document.querySelector('.section__link[href="catalog.html"]')).focus();
}

// Шорт-лист мог измениться в другой вкладке или при возврате по истории.
function syncShortlist() {
    state.shortlist = loadShortlist();

    if (catalog && state.loaded) {
        renderCatalog();
    } else if (shortlistContainer) {
        if (state.loaded) {
            renderShortlist();
        } else {
            initCollection();
        }
    }
}

// ---------- Заявка на съёмку ----------

function updateRequestSummary() {
    const specialist = state.specialists.find((person) => person.id === Number(specialistSelect.value));
    const hours = Number(hoursInput.value);

    requestSummary.textContent = specialist && hours > 0
        ? `Ставка: ${formatRate(specialist.hourlyRate)}. Ориентировочная стоимость: ${(hours * specialist.hourlyRate).toLocaleString("ru-RU")} ₽.`
        : "";
}

async function initCheckout() {
    const submit = requestForm.querySelector("[type=submit]");
    setSelectLoading(specialistSelect, "Загрузка специалистов…");
    submit.disabled = true;
    setStatus(requestStatus, "Загружаем список специалистов с сервера…", "loading");

    try {
        state.specialists = await getSpecialists();
    } catch (error) {
        setSelectLoading(specialistSelect, "Список недоступен");
        setStatus(requestStatus, "");
        showError(requestStatus, error.message, initCheckout);
        return;
    }

    fillSelect(specialistSelect, state.specialists, "— Выберите специалиста —");
    const requestedId = Number(new URLSearchParams(location.search).get("specialist"));

    if (state.specialists.some((person) => person.id === requestedId)) {
        specialistSelect.value = String(requestedId);
    }

    submit.disabled = false;
    setStatus(requestStatus, "");
    updateRequestSummary();
}

async function handleRequestSubmit(event) {
    event.preventDefault();
    const fields = new FormData(requestForm);
    const specialist = state.specialists.find((person) => person.id === Number(fields.get("specialistId")));

    if (!specialist) {
        setStatus(requestStatus, "Выберите специалиста из списка.", "error");
        return;
    }

    const hours = Number(fields.get("hours"));
    const shootingRequest = {
        specialistId: specialist.id,
        specialistName: specialist.name,
        shootingType: fields.get("shooting_type"),
        shootingDate: fields.get("shooting_date"),
        hours,
        totalPrice: hours * specialist.hourlyRate,
        location: fields.get("location"),
        stylingHelp: fields.has("styling_help"),
        concept: String(fields.get("concept")).trim(),
        client: {
            name: String(fields.get("client_name")).trim(),
            email: String(fields.get("email")).trim(),
            phone: String(fields.get("phone")).trim()
        },
        status: "new",
        createdAt: new Date().toISOString()
    };

    setFormBusy(requestForm, true, "Отправка…");
    setStatus(requestStatus, "Отправляем заявку на сервер…", "loading");

    try {
        const saved = await createShootingRequest(shootingRequest);
        requestForm.reset();
        specialistSelect.value = String(specialist.id);
        setTimeout(updateRequestSummary);
        setStatus(requestStatus, `Заявка №${saved.id} отправлена. ${specialist.name} свяжется с вами по указанным контактам.`, "success");
        console.log("POST /requests — заявка сохранена на сервере:", saved);
    } catch (error) {
        setStatus(requestStatus, error.message, "error");
    } finally {
        setFormBusy(requestForm, false);
    }
}

// ---------- Инициализация страниц ----------

if (catalog) {
    catalog.addEventListener("click", handleCatalogClick);
    reviewForm.addEventListener("submit", handleReviewSubmit);
    photographerSelect.addEventListener("change", () => {
        setStatus(reviewStatus, "");
        renderSelectedReviews();
    });
    initCatalog();
}

if (shortlistContainer) {
    shortlistContainer.addEventListener("click", handleShortlistClick);
    initCollection();
}

if (catalog || shortlistContainer) {
    window.addEventListener("storage", (event) => {
        if (isShortlistKey(event.key)) {
            syncShortlist();
        }
    });
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            syncShortlist();
        }
    });
}

if (requestForm) {
    requestForm.addEventListener("submit", handleRequestSubmit);
    specialistSelect.addEventListener("change", updateRequestSummary);
    hoursInput.addEventListener("input", updateRequestSummary);
    // Событие reset наступает до очистки полей, поэтому пересчёт откладываем.
    requestForm.addEventListener("reset", () => {
        setStatus(requestStatus, "");
        setTimeout(updateRequestSummary);
    });
    initCheckout();
}

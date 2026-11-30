// Модуль интерфейса: создание элементов и состояния загрузки, ошибки, успеха.
const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

export function formatRate(value) {
    return `${numberFormat.format(value)} ₽/ч`;
}

export function updateShortlistButton(button, isSaved) {
    button.textContent = isSaved ? "Убрать из шорт-листа" : "Добавить в шорт-лист";
    button.classList.toggle("button_secondary", isSaved);
}

class Specialist {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.profession = data.profession;
        this.city = data.city;
        this.hourlyRate = data.hourlyRate;
        this.reviewsCount = data.reviewsCount;
        this.experienceYears = data.experienceYears;
        this.worksRemotely = data.worksRemotely;
        this.specializations = data.specializations;
        this.image = data.image;
        this.anchor = data.anchor;
        this.profileUrl = data.profileUrl;
    }

    createLink(href, text, action) {
        const link = document.createElement("a");
        link.className = "card__link";
        link.href = href;
        link.textContent = text;

        if (action) {
            link.dataset.action = action;
        }

        return link;
    }

    render(isSaved) {
        const card = document.createElement("article");
        card.className = "page__card card";
        card.dataset.id = this.id;
        card.id = this.anchor ?? `specialist-${this.id}`;

        const title = document.createElement("h3");
        title.className = "card__title";
        title.textContent = this.name;

        const image = document.createElement("img");
        image.className = "card__image";
        image.src = this.image.src;
        image.alt = this.image.alt;
        image.width = 300;
        image.height = 200;
        image.loading = "lazy";

        const subtitle = document.createElement("p");
        subtitle.className = "card__text";
        subtitle.textContent = `${this.profession} · ${this.city}`;

        const details = document.createElement("ul");
        details.className = "card__list";
        const format = this.worksRemotely ? "дистанционно" : "очно";
        const fields = [
            `Специализация: ${this.specializations.join(", ")}`,
            `Опыт работы (лет): ${this.experienceYears}`,
            `Ставка: ${formatRate(this.hourlyRate)}`,
            `Отзывы: ${this.reviewsCount}`,
            `Формат работы: ${format}`
        ];

        fields.forEach((text) => {
            const item = document.createElement("li");
            item.className = "card__item";
            item.textContent = text;
            details.append(item);
        });

        const actions = document.createElement("div");
        actions.className = "card__actions";

        if (this.profileUrl) {
            actions.append(this.createLink(this.profileUrl, "Подробнее о фотографе"));
        }

        actions.append(this.createLink(`checkout.html?specialist=${this.id}`, "Заказать съёмку"));

        if (this.profession === "Фотограф") {
            actions.append(this.createLink(
                `catalog.html?photographer=${this.id}#review-section`,
                "Оставить отзыв",
                "review"
            ));
        }

        const shortlistButton = document.createElement("button");
        shortlistButton.type = "button";
        shortlistButton.className = "button";
        shortlistButton.dataset.action = "shortlist";
        updateShortlistButton(shortlistButton, isSaved);
        actions.append(shortlistButton);

        card.append(title, image, subtitle, details, actions);
        return card;
    }
}

export function renderCards(container, specialists, shortlistIds) {
    const cards = specialists.map((data) => new Specialist(data).render(shortlistIds.has(data.id)));
    container.replaceChildren(...cards);
    container.removeAttribute("aria-busy");
}

// Индикатор загрузки: текст с анимацией и скелетоны карточек.
export function showCardsLoading(container, text, skeletons = 4) {
    const loader = document.createElement("p");
    loader.className = "loader";
    loader.setAttribute("role", "status");
    loader.textContent = text;

    const placeholders = Array.from({ length: skeletons }, () => {
        const skeleton = document.createElement("div");
        skeleton.className = "skeleton";
        skeleton.setAttribute("aria-hidden", "true");
        return skeleton;
    });

    container.setAttribute("aria-busy", "true");
    container.replaceChildren(loader, ...placeholders);
}

// Сообщение об ошибке с кнопкой повторного запроса.
export function showError(container, message, onRetry) {
    const notice = document.createElement("div");
    notice.className = "notice notice_error";
    notice.setAttribute("role", "alert");

    const text = document.createElement("span");
    text.textContent = message;
    notice.append(text);

    if (onRetry) {
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "button button_secondary";
        retry.textContent = "Повторить";
        retry.addEventListener("click", onRetry, { once: true });
        notice.append(retry);
    }

    container.removeAttribute("aria-busy");
    container.replaceChildren(notice);
}

// Статус под формой: загрузка, ошибка или успех.
export function setStatus(element, text, type = "") {
    element.textContent = text;
    element.classList.toggle("loader", type === "loading");
    element.classList.toggle("notice", type === "error" || type === "success");
    element.classList.toggle("notice_error", type === "error");
    element.classList.toggle("notice_success", type === "success");
    element.setAttribute("role", type === "error" ? "alert" : "status");
}

// Блокировка формы на время отправки запроса.
export function setFormBusy(form, isBusy, busyText) {
    const submit = form.querySelector("[type=submit]");
    submit.dataset.text ??= submit.textContent.trim();
    submit.textContent = isBusy ? busyText : submit.dataset.text;
    submit.disabled = isBusy;
    form.setAttribute("aria-busy", String(isBusy));
}

// Заполнение выпадающего списка специалистами, полученными с сервера.
function specialistLabel(person) {
    return `${person.name} — ${person.profession.toLowerCase()}, ${formatRate(person.hourlyRate)}`;
}

export function fillSelect(select, specialists, placeholder, getLabel = specialistLabel) {
    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;

    const options = specialists.map((person) => {
        const option = document.createElement("option");
        option.value = person.id;
        option.textContent = getLabel(person);
        return option;
    });

    select.replaceChildren(first, ...options);
    select.disabled = false;
}

export function setSelectLoading(select, text) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = text;
    select.replaceChildren(option);
    select.disabled = true;
}

export function renderReviews(list, emptyMessage, reviews) {
    const items = reviews.map(({ author, text }) => {
        const item = document.createElement("li");
        item.className = "section__item";

        const name = document.createElement("strong");
        name.textContent = author;

        const content = document.createElement("p");
        content.className = "section__text";
        content.textContent = text;

        item.append(name, content);
        return item;
    });

    list.replaceChildren(...items);
    emptyMessage.hidden = reviews.length !== 0;
}

import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import CatalogView from "../views/CatalogView.vue";

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: "/",
            name: "home",
            component: HomeView
        },
        {
            path: "/catalog",
            name: "catalog",
            component: CatalogView
        },
        {
            // Динамический сегмент :id — идентификатор специалиста.
            path: "/specialist/:id",
            name: "specialist",
            component: () => import("../views/DetailView.vue")
        },
        {
            path: "/collection",
            name: "collection",
            component: () => import("../views/CollectionView.vue")
        },
        {
            path: "/checkout",
            name: "checkout",
            component: () => import("../views/CheckoutView.vue")
        },
        {
            // Любой адрес, не совпавший с маршрутами выше.
            path: "/:pathMatch(.*)*",
            name: "not-found",
            component: () => import("../views/NotFoundView.vue")
        }
    ],
    // При переходе на новую страницу прокручиваем её к началу.
    scrollBehavior() {
        return { top: 0 };
    }
});

export default router;

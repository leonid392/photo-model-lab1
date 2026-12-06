import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router/index.js";
import { syncShortlistWithStorage } from "./stores/collection.js";
import "./assets/scss/main.scss";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

syncShortlistWithStorage(pinia);

app.mount("#app");

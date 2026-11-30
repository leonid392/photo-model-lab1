import { createApp } from "vue";
import App from "./App.vue";
import "./assets/scss/main.scss";

// Корневой компонент App.vue монтируется в контейнер #app из index.html.
createApp(App).mount("#app");

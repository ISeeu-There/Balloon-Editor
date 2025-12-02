import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
// import BalloonEditor from "vue-global-balloon";
// import "vue-global-balloon/dist/vue-balloon-editor.css";

const app = createApp(App);
// app.use(BalloonEditor);

app.mount("#app");

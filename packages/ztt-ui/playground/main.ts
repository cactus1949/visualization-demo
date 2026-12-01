import { createApp } from "vue";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "element-plus/theme-chalk/dark/css-vars.css";
import "../src/styles/theme.css";
import { setZttTheme, type ZttThemeName } from "../src/index";
import App from "./App.vue";

const params = new URLSearchParams(window.location.search);
const requested = params.get("theme") as ZttThemeName | null;
const initialTheme: ZttThemeName =
  requested === "pc" ||
  requested === "screen-blue" ||
  requested === "screen-yellow" ||
  requested === "screen-green"
    ? requested
    : "pc";

setZttTheme(initialTheme);

createApp(App).use(ElementPlus, { locale: zhCn, size: "default" }).mount("#app");

import { createApp } from "vue";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "element-plus/theme-chalk/dark/css-vars.css";
import "@ztt/ui/theme.css";
import { setZttTheme } from "@ztt/ui";
import { registerWebIcons } from "./icons/registerWebIcons";
import App from "./App.vue";
import "./style.css";

// 默认应用中国铁塔大屏端蓝色主题（Q/ZTT 4003—2024）
setZttTheme("screen-blue");
registerWebIcons();

createApp(App).use(ElementPlus, { locale: zhCn, size: "default" }).mount("#app");

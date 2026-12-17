import React from "react";
import { createRoot } from "react-dom/client";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@fontsource/pt-sans/400.css";
import "@fontsource/pt-sans/400-italic.css";
import "@fontsource/pt-sans/700.css";
import "@fontsource/pt-sans/700-italic.css";
import "./fonts/carplates.css";
import "./theme/built/xcom.css";
import "./theme/built/xcom-sheet.css";
import "@fontsource/pt-sans-narrow/400.css";
import "@fontsource/pt-sans-narrow/700.css";
import "./print.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);

import { ViteReactSSG } from "vite-react-ssg";
import { routes } from "./components/Router";
// Self-hosted fonts (no Google CDN). Cormorant Garamond 500/600 + italic for headings and labels,
// Pretendard Variable for body (dynamic subset: Latin plus Korean, fetched per glyph range),
// Gowun Batang as the Korean fallback for headings.
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource-variable/pretendard/dynamic-subset.css";
import "@fontsource/gowun-batang/korean-400.css";
import "./index.css";

export const createRoot = ViteReactSSG({ routes });

import { ViteReactSSG } from "vite-react-ssg";
import { routes } from "./components/Router";
import "./tokens.css";
import "./index.css";

export const createRoot = ViteReactSSG({ routes });

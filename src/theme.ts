import { createTheme } from "@mui/material/styles";
// MUI needs real color strings (it computes shades from them), so read them from the one token file.
import tokensCss from "./tokens.css?raw";

const raw: Record<string, string> = {};
for (const m of tokensCss.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim();

const token = (name: string): string => {
  const v = raw[`--color-${name}`];
  const alias = v?.match(/^var\((--color-[\w-]+)\)$/);
  return alias ? token(alias[1].replace("--color-", "")) : v;
};

export const theme = createTheme({
  palette: {
    primary: {
      main: token("deep-sage"),
      dark: token("deep-sage-dark"),
      contrastText: token("white"),
    },
    secondary: {
      main: token("deep-sage"),
      dark: token("deep-sage-dark"),
      contrastText: token("white"),
    },
    error: { main: token("error") },
    text: { primary: token("dark-gray"), secondary: token("gray-muted") },
    background: { default: token("warm-ivory"), paper: token("white") },
  },
  components: {
    // The FAQ chevrons default to a translucent black; make them the brand color
    MuiAccordionSummary: {
      styleOverrides: { expandIconWrapper: { color: token("deep-sage") } },
    },
  },
});

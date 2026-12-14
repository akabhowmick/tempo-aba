// Interactive states that the plain page load never shows: contact/career form errors and the chat dialog.
import { HEIGHT_FOR } from "./config.mjs";
import { scrollThrough, settle, runLayout, runSemantics } from "./lib.mjs";

const WIDTHS = [320, 375, 768, 1280];

export const run = async ({ base, browsers, engines, report }) => {
  console.log("  announcement bar: N/A on this site (there is none; the layout stage would flag a header taller than --header-height)");
  for (const engine of engines) for (const width of WIDTHS) {
    const ctx = await browsers[engine].newContext({ viewport: { width, height: HEIGHT_FOR(width) }, hasTouch: width <= 1024, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const emit = (route, state, list) => list.forEach((i) => report({ engine, mode: "states", width, route, state, ...i }));
    for (const [choice, formState] of [["Services for my child", "parent-form"], ["Careers at TEMPO ABA", "career-form"]]) {
      await page.goto(base + "/contact", { waitUntil: "load" }); await settle(page);
      await page.getByRole("button", { name: choice }).click();
      await page.waitForTimeout(150);
      emit("/contact", `${formState}-empty`, await runLayout(page, width));
      await page.locator('form button[type="submit"]').first().click();
      await page.waitForTimeout(250);
      const alerts = await page.locator('form [role="alert"]').count();
      if (!alerts) emit("/contact", `${formState}-errors`, [{ type: "no-error-shown", detail: "submitting an empty form showed no role=alert error" }]);
      emit("/contact", `${formState}-errors`, await runLayout(page, width));
      const sem = await runSemantics(page);
      emit("/contact", `${formState}-errors`, sem.issues.filter((i) => ["field-label", "field-error-link"].includes(i.type)));
      const invalid = await page.locator('form [aria-invalid="true"]').count();
      const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-invalid"));
      if (invalid && focused !== "true") emit("/contact", `${formState}-errors`, [{ type: "focus-not-moved-to-error", detail: "after a failed submit, focus is not on the first invalid field" }]);
    }
    // chat dialog
    await page.goto(base + "/about/methods", { waitUntil: "load" }); await settle(page); await scrollThrough(page);
    await page.getByRole("button", { name: "Chat" }).click();
    await page.waitForTimeout(200);
    emit("/about/methods", "chat-open", await runLayout(page, width));
    await page.locator('#support-chat-dialog button[type="submit"], #support-chat-dialog form button').last().click().catch(() => {});
    await page.waitForTimeout(200);
    emit("/about/methods", "chat-errors", await runLayout(page, width));
    const sem = await runSemantics(page);
    emit("/about/methods", "chat-errors", sem.issues.filter((i) => ["field-label", "field-error-link"].includes(i.type)));
    await ctx.close();
  }
};

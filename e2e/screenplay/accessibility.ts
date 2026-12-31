import AxeBuilder from "@axe-core/playwright";
import { Question } from "@serenity-js/core";
import {
  BrowseTheWebWithPlaywright,
  type PlaywrightPage,
} from "@serenity-js/playwright";

export const AccessibilityViolations = Question.about(
  "the accessibility violations",
  async (actor) => {
    const current = (await BrowseTheWebWithPlaywright.as(
      actor,
    ).currentPage()) as PlaywrightPage;
    const { violations } = await new AxeBuilder({
      page: await current.nativePage(),
    }).analyze();
    return violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
  },
);

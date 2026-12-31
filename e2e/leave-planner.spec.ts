import { Ensure, equals, isPresent, not } from "@serenity-js/assertions";
import { AccessibilityViolations } from "./screenplay/accessibility";
import {
  AboutHeading,
  AppHeading,
  DismissActiveDialog,
  FeedbackDialog,
  OpenAboutView,
  OpenFeedbackDialog,
  OpenPlanner,
} from "./screenplay/planner";
import { describe, it } from "./screenplay/serenity";

describe("Leave Planner", () => {
  it("renders the planner and About view without accessibility violations", async ({
    actor,
  }) => {
    await actor.attemptsTo(
      OpenPlanner(),
      Ensure.that(AppHeading, isPresent()),
      Ensure.that(AccessibilityViolations, equals([])),
      OpenAboutView(),
      Ensure.that(AboutHeading, isPresent()),
      Ensure.that(AccessibilityViolations, equals([])),
    );
  });

  it("opens and closes the native Send Feedback dialog with Escape", async ({
    actor,
  }) => {
    await actor.attemptsTo(
      OpenPlanner(),
      OpenFeedbackDialog(),
      Ensure.that(FeedbackDialog, isPresent()),
      Ensure.that(AccessibilityViolations, equals([])),
      DismissActiveDialog(),
      Ensure.that(FeedbackDialog, not(isPresent())),
    );
  });
});

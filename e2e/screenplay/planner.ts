import { Task } from "@serenity-js/core";
import { By, Click, Key, Navigate, PageElement, Press } from "@serenity-js/web";

export const AppHeading = PageElement.located(
  By.role("heading", { name: "Leave Planner" }),
).describedAs("the Leave Planner heading");

export const AboutHeading = PageElement.located(
  By.role("heading", { name: "About Leave Planner" }),
).describedAs("the About Leave Planner heading");

export const FeedbackDialog = PageElement.located(
  By.role("dialog", { name: "Send Feedback" }),
).describedAs("the Send Feedback dialog");

const aboutNavButton = PageElement.located(
  By.role("button", { name: "About" }),
).describedAs("the About navigation button");

const feedbackNavButton = PageElement.located(
  By.role("button", { name: "Send Feedback…" }),
).describedAs("the Send Feedback navigation button");

export const OpenPlanner = () =>
  Task.where("#actor opens the leave planner", Navigate.to("/"));

export const OpenAboutView = () =>
  Task.where("#actor opens the About view", Click.on(aboutNavButton));

export const OpenFeedbackDialog = () =>
  Task.where(
    "#actor opens the Send Feedback dialog",
    Click.on(feedbackNavButton),
  );

export const DismissActiveDialog = () =>
  Task.where("#actor dismisses the active dialog", Press.the(Key.Escape));

import { expect, type Page } from "@playwright/test";

export async function openAdvancedTools(page: Page) {
  const toggle = page.getByRole("button", {
    name: "Filters & tools",
    exact: true,
  });
  if ((await toggle.getAttribute("aria-expanded")) !== "true")
    await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
}

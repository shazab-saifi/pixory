import { test, expect } from "@playwright/test";

test.describe("SearchBar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.goto("/");
  });

  test("renders search input and actions", async ({ page }) => {
    const input = page.getByRole("textbox", { name: "Search input" });
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute(
      "placeholder",
      "Search free Photos and Videos"
    );
    await expect(
      page.getByRole("button", { name: "Search", exact: true })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Photos" })).toBeVisible();
  });

  test("shows validation toast when searching with empty input", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(
      page.getByText("Please fill the input before searching!")
    ).toBeVisible();
    await expect(page).toHaveURL("/");
  });

  test("clears input with clear button", async ({ page }) => {
    const input = page.getByRole("textbox", { name: "Search input" });
    await input.fill("mountains");
    const clearButton = page.getByRole("button", { name: "Clear search" });
    await expect(clearButton).toBeVisible();
    await clearButton.click();
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
    await expect(clearButton).toBeHidden();
  });

  test("submits search with button and stores recent search", async ({
    page,
  }) => {
    const input = page.getByRole("textbox", { name: "Search input" });
    await input.fill("ocean waves");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(page).toHaveURL(/\/search\?query=ocean\+waves&type=photos/);
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("recentSearches")))
      .toContain("ocean waves");
  });

  test("submits search with Enter key", async ({ page }) => {
    const input = page.getByRole("textbox", { name: "Search input" });
    await input.fill("forest");
    await input.press("Enter");

    await expect(page).toHaveURL(/\/search\?query=forest&type=photos/);
  });

  test("switches media type to videos before searching", async ({ page }) => {
    await page.getByRole("button", { name: "Photos" }).click();
    await page.locator("div.cursor-pointer", { hasText: /^Videos$/ }).click();

    const input = page.getByRole("textbox", { name: "Search input" });
    await input.fill("sunset");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    await expect(page).toHaveURL(/\/search\?query=sunset&type=videos/);
  });

  test("focuses input with Ctrl+K", async ({ page }) => {
    const input = page.getByRole("textbox", { name: "Search input" });
    await expect(input).not.toBeFocused();
    await page.keyboard.press("Control+K");
    await expect(input).toBeFocused();
  });

  test("shows and clears recent searches from localStorage", async ({
    page,
  }) => {
    await page.evaluate(() => {
      localStorage.setItem(
        "recentSearches",
        JSON.stringify(["cats", "dogs", "birds"])
      );
    });
    await page.goto("/");

    const input = page.getByRole("textbox", { name: "Search input" });
    await input.click();

    await expect(page.getByText("Recent Searches")).toBeVisible();
    await expect(page.getByRole("button", { name: "cats" })).toBeVisible();
    await expect(page.getByRole("button", { name: "dogs" })).toBeVisible();
    await expect(page.getByRole("button", { name: "birds" })).toBeVisible();

    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(page.getByText("Recent Searches")).toBeHidden();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("recentSearches")))
      .toBeNull();
  });

  test("clicking a recent search navigates with selected media type", async ({
    page,
  }) => {
    await page.evaluate(() => {
      localStorage.setItem("recentSearches", JSON.stringify(["city skyline"]));
    });
    await page.goto("/");

    await page.getByRole("button", { name: "Photos" }).click();
    await page.locator("div.cursor-pointer", { hasText: /^Videos$/ }).click();

    const input = page.getByRole("textbox", { name: "Search input" });
    await input.click();
    await page.getByRole("button", { name: "city skyline" }).click();

    await expect(page).toHaveURL(/\/search\?query=city\+skyline&type=videos/);
  });
});

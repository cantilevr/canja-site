import { expect, test } from "@playwright/test";

const heads = [
  {
    path: "/pt/",
    canonical: "https://canja.pt/pt/",
    alternates: {
      pt: "https://canja.pt/pt/",
      en: "https://canja.pt/en/",
      "x-default": "https://canja.pt/",
    },
  },
  {
    path: "/en/services",
    canonical: "https://canja.pt/en/services",
    alternates: {
      pt: "https://canja.pt/pt/services",
      en: "https://canja.pt/en/services",
      "x-default": "https://canja.pt/pt/services",
    },
  },
];

for (const { path, canonical, alternates } of heads) {
  test(`${path} names its canonical address and both languages`, async ({ page }) => {
    await page.goto(path);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    for (const [hreflang, href] of Object.entries(alternates)) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${hreflang}"]`)).toHaveAttribute(
        "href",
        href,
      );
    }
  });
}

test("robots.txt names the sitemap, which lists each page with its other language", async ({
  request,
}) => {
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Sitemap: https://canja.pt/sitemap-index.xml",
  );
  expect((await request.get("/sitemap-index.xml")).status()).toBe(200);
  const sitemap = await (await request.get("/sitemap-0.xml")).text();

  expect(sitemap).toContain(
    '<url><loc>https://canja.pt/pt/services</loc><xhtml:link rel="alternate" hreflang="en" href="https://canja.pt/en/services"/>',
  );
});

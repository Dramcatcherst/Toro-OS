// Run only against a local preview build without service credentials.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:32609";
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({viewport:{width,height:800}});
    page.setDefaultTimeout(7000);
    let changes = 0;
    const external = [];
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        external.push(url.hostname);
        return route.abort();
      }
      if (url.pathname === "/api/auth/password") {
        changes++;
        return route.fulfill({json:{changed:true}});
      }
      return route.continue();
    });
    await page.goto(origin+"/login",{waitUntil:"networkidle"});
    assert.doesNotMatch(await page.locator("body").innerText(), /DreamTeam/i);
    await page.getByRole("button",{name:"Cambiar mi contraseña"}).click();
    await page.locator('[name="identifier"]').fill("fixture");
    await page.locator('[name="password"]').fill("current-synthetic");
    const fields = page.locator('[autocomplete="new-password"]');
    await fields.first().fill("replacement-synthetic");
    await fields.last().fill("different-synthetic");
    const save = page.getByRole("button",{name:"Guardar contraseña"});
    await save.click();
    await page.getByRole("alert").getByText(/no coinciden/).or(page.getByText(/no coinciden/)).first().waitFor();
    assert.equal(changes,0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
    await fields.last().fill("replacement-synthetic");
    await save.click();
    await page.getByText(/Contraseña actualizada/).waitFor();
    assert.equal(changes,1);
    assert.equal(await page.locator('[name="password"]').inputValue(),"");
    assert.deepEqual(external,[]);
    await page.close();
    console.log("PASS", width);
  }
} finally {
  await browser.close();
}

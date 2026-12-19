import { expect, test } from "@playwright/test";
import { expectNoAxeViolations } from "./helpers/axe";

// Faithful worst-case diary data: long notes/reasons, cancelled and installation rows.
const rule = { id: "r1", unit_id: "u", mode: "weekday_rule", installation_month: 10, installation_ordinal: "3", installation_weekday: 3, fixed_day: null, applies_from_year: null, unit_number: "6787", default_venue: "Guildford Masonic Centre, Hitherbury Close, Portsmouth Road, Guildford GU2 4DR", election_month: 5, ritual: "Emulation", consecration_date: "1949-01-01" };
const meetings = [
  { id: "m0", meeting_date: "2026-09-12", meeting_type: "dispensation", status: "draft", notes: "Dispensation for a Saturday meeting granted by the Provincial Grand Master, reference PGM/2026/14", cancelled_at: null, cancel_reason: null, series_id: null },
  { id: "m1", meeting_date: "2026-10-21", meeting_type: "installation", status: "published", notes: null, public_label: "Installation of the Worshipful Master and Investiture of Officers for the year", cancelled_at: null, cancel_reason: null, series_id: null },
  { id: "m2", meeting_date: "2026-12-09", meeting_type: "regular", status: "draft", notes: null, cancelled_at: null, cancel_reason: null, series_id: null },
  { id: "m4", meeting_date: "2027-02-17", meeting_type: "regular", status: "draft", notes: null, cancelled_at: null, cancel_reason: null, series_id: null },
  { id: "m5", meeting_date: "2027-05-12", meeting_type: "regular", status: "draft", notes: null, cancelled_at: null, cancel_reason: null, series_id: null },
  { id: "m3", meeting_date: "2028-02-16", meeting_type: "emergency", status: "draft", notes: null, cancelled_at: "2026-10-01T00:00:00Z", cancel_reason: "Venue unavailable because of the extended refurbishment of the main temple and dining room", series_id: null },
];

test("Meeting diary has no overflow at 320px", { timeout: 90_000 }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.route("**/rest/v1/installation_rule_settings**", (r) => r.fulfill({ json: rule }));
  await page.route("**/rest/v1/officer_installation_dates**", (r) => r.fulfill({ json: [{ lodge_year: 2026, installation_date: "2026-10-21" }] }));
  await page.route("**/rest/v1/festive_board_meetings**", (r) => r.fulfill({ json: meetings }));
  await page.route("**/rest/v1/meeting_series**", (r) => r.fulfill({ json: [] }));
  await page.route("**/rest/v1/meeting_diary_audit**", (r) => r.fulfill({ json: [] }));
  await page.route("**/rest/v1/rpc/meeting_dependencies**", (r) => r.fulfill({ json: { attendance: 30, bookings: 4, summonses: 1, dining_invoices: 2, booking_page: 1 } }));
  page.on("pageerror", (e) => console.log("PAGEERR", e.message)); page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text().slice(0, 200)));
  // Fixed "today" so the 21 Oct 2026 Installation is still upcoming (movable) whatever the real date.
  await page.clock.setFixedTime(new Date("2026-10-01T09:00:00Z"));
  await page.goto("/members/admin/diary");
  const heading = page.getByRole("heading", { name: "Installation rule and meeting diary" });
  if (!(await heading.waitFor({ timeout: 25000 }).then(() => true).catch(() => false))) { console.log((await page.locator("body").innerText()).slice(0, 600)); test.skip(true, "Synthetic identity cannot open the diary"); }
  await expect(page.getByTestId("rule-preview")).toContainText("2027");
  const check = async (ctx: string) => {
    const bad = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      return [...document.querySelectorAll<HTMLElement>("button, input, select, textarea, li, p, h1, h2")]
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > w + 1); })
        .map((el) => el.tagName + ":" + (el.innerText || "").slice(0, 40));
    });
    expect(bad, ctx).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), ctx).toBeLessThanOrEqual(1);
  };
  await check("page");
  const fieldIssues = await page.evaluate(() => {
    const rgb = (c: string) => (c.match(/[\d.]+/g) || []).slice(0, 4).map(Number);
    const lum = (c: number[]) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const issues: string[] = [];
    for (const el of document.querySelectorAll<HTMLInputElement>("main input:not([type=hidden]):not([type=checkbox]), main select, main textarea")) {
      if (!el.getBoundingClientRect().width) continue;
      const name = (el.labels?.[0]?.innerText || el.getAttribute("aria-label") || "").trim();
      if (!name) issues.push("unlabelled " + el.outerHTML.slice(0, 80));
      const cs = getComputedStyle(el); const bg = rgb(cs.backgroundColor);
      if (bg[3] === 0) issues.push(name + ": transparent field");
      const t = ratio(rgb(cs.color), bg); if (t < 4.5) issues.push(`${name}: text ${t.toFixed(2)}`);
      if (el.placeholder) { const p = ratio(rgb(getComputedStyle(el, "::placeholder").color), bg); if (p < 4.5) issues.push(`${name}: placeholder ${p.toFixed(2)}`); }
      if (el.getBoundingClientRect().height < 44) issues.push(name + ": under 44px");
    }
    return issues;
  });
  expect(fieldIssues).toEqual([]);
  for (const l of await page.locator("main label:has(input[type=checkbox])").all()) expect((await l.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByText("Format dd/mm/yyyy")).toBeVisible();
  await page.getByPlaceholder("e.g. Emulation").fill("Emulation working");
  await expect(page.getByTestId("one-off-meetings")).toContainText("12 Sep");
  await expect(page.getByTestId("outside-schedule")).toHaveCount(0);
  await page.getByLabel("March", { exact: true }).check();
  await expect(page.getByLabel("March week", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Add \d+ new meeting|No new meetings/ })).toBeVisible();
  await check("schedule");
  await expectNoAxeViolations(page, "diary page");
  for (const b of await page.locator("main button:visible").all()) {
    const box = await b.boundingBox();
    if (box) expect(box.height, await b.innerText()).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole("button", { name: "Move" }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("30 attendance records");
  await dialog.getByLabel("New date").fill("2027-10-27");
  await expect(dialog.getByTestId("kpi-effect")).toBeVisible();
  await check("move dialog");
  await expectNoAxeViolations(page, "move dialog");
  await page.screenshot({ path: "/tmp/browser/diary-move-320.png" });
  await dialog.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "Drop" }).first().click();
  await expect(page.getByRole("dialog")).toContainText("nothing is deleted");
  await check("drop dialog");
  await expectNoAxeViolations(page, "drop dialog");
  await page.getByRole("dialog").getByRole("button", { name: "Back" }).click();
  await expect(page.getByTestId("diary-meetings")).toContainText("Website: Installation of the Worshipful Master");
  const lbl = page.getByRole("button", { name: /^Website label for .*21 Oct/ });
  await lbl.hover();
  await expectNoAxeViolations(page, "hovered website label button");
  await lbl.click();
  const ld = page.getByRole("dialog");
  const input = ld.getByLabel("Public ceremony label (shown on the website)");
  await expect(input).toHaveValue(/Installation of the Worshipful Master/);
  await input.fill("Initiation Ceremony followed by the Festive Board and white table");
  await check("label dialog");
  await expectNoAxeViolations(page, "label dialog");
  const box = await input.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await ld.getByRole("button", { name: "Back" }).click();

  // Guarded Delete: cancelled rows only, confirmation dialog, refusal shown, keyboard reachable.
  let refuse = true; const deleteCalls: unknown[] = [];
  await page.route("**/rest/v1/rpc/diary_delete_meeting**", (r) => {
    deleteCalls.push(r.request().postDataJSON());
    return refuse
      ? r.fulfill({ status: 400, json: { message: "This meeting has records, so it cannot be deleted. Restore it instead." } })
      : r.fulfill({ status: 204, body: "" });
  });
  const delBtns = page.getByRole("button", { name: /^Delete cancelled meeting / });
  await expect(delBtns).toHaveCount(1);
  const delBtn = page.getByRole("button", { name: "Delete cancelled meeting 16 Feb 2028", exact: true });
  const cancelledRow = page.getByTestId("diary-meetings").getByRole("listitem").filter({ hasText: "Cancelled: Venue unavailable" });
  await expect(cancelledRow.getByRole("button", { name: "Restore" })).toBeVisible();
  expect((await delBtn.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await delBtn.hover();
  await expectNoAxeViolations(page, "hovered delete button");
  await delBtn.focus();
  await expectNoAxeViolations(page, "focused delete button");
  await page.keyboard.press("Enter");
  const dd = page.getByRole("dialog", { name: "Delete cancelled meeting" });
  await expect(dd).toContainText("Delete 16 Feb 2028, Emergency (cancelled: Venue unavailable because of the extended refurbishment of the main temple and dining room)? This cannot be undone.");
  await check("delete dialog");
  await expectNoAxeViolations(page, "delete dialog");
  for (const name of ["Delete", "Keep"]) expect((await dd.getByRole("button", { name, exact: true }).boundingBox())!.height).toBeGreaterThanOrEqual(48);
  expect(deleteCalls).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dd).toHaveCount(0);
  await expect(delBtn).toBeFocused();
  expect(deleteCalls).toEqual([]);
  await delBtn.click();
  await dd.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(dd.getByRole("alert")).toContainText("This meeting has records, so it cannot be deleted. Restore it instead. The meeting is still in the diary.");
  expect(deleteCalls).toEqual([{ _meeting_id: "m3" }]);
  await check("delete refused");
  await expectNoAxeViolations(page, "delete refused");
  await page.screenshot({ path: "/tmp/browser/diary-delete-320.png" });
  await dd.getByRole("button", { name: "Keep", exact: true }).click();
  await expect(cancelledRow).toBeVisible();
  refuse = false;
  await page.unroute("**/rest/v1/festive_board_meetings**");
  await page.route("**/rest/v1/festive_board_meetings**", (r) => r.fulfill({ json: meetings.filter((m) => m.id !== "m3") }));
  await delBtn.click();
  await dd.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Cancelled meeting deleted")).toBeVisible();
  await expect(cancelledRow).toHaveCount(0);
  await expect(delBtns).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Meetings", exact: true })).toBeFocused();
});

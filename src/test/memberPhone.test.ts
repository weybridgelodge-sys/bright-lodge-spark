// Member "Mobile phone" field: the Admin form sends it, and the edge function
// writes it only when the caller sent the key — a caller that omits phone must
// never wipe an existing number (an UPDATE payload without the key leaves the
// profiles.phone column untouched).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const FN = "supabase/functions/admin-invite-member/index.ts";
const ADMIN = "src/pages/members/Admin.tsx";

const fnSrc = readFileSync(FN, "utf8");
const adminSrc = readFileSync(ADMIN, "utf8");

/** Pull the real `const profileFields = { ... }` object literal out of the function. */
function profileFieldsLiteral(src: string): string {
  const start = src.indexOf("const profileFields = {");
  expect(start, "profileFields is still built in admin-invite-member").toBeGreaterThan(-1);
  const open = src.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") {
      depth--;
      if (depth === 0) return src.slice(open, i + 1);
    }
  }
  throw new Error("profileFields literal is unbalanced");
}

/** Run the shipped literal against a stub body, exactly as the function would. */
function buildProfileFields(b: Record<string, unknown>): Record<string, unknown> {
  const literal = profileFieldsLiteral(fnSrc);
  return new Function("b", `const full_name = "Bro J Smith"; return ${literal};`)(b) as Record<
    string,
    unknown
  >;
}

describe("admin-invite-member: phone is written only when sent", () => {
  it("accepts an optional phone of at most 40 characters in the body schema", () => {
    expect(fnSrc).toMatch(/phone:\s*z\.string\(\)\.trim\(\)\.max\(40\)\.optional\(\)\.nullable\(\)/);
  });

  it("omits the phone key entirely when the caller did not send one", () => {
    const fields = buildProfileFields({ email: "a@b.co", first_name: "J", last_name: "S" });
    expect("phone" in fields).toBe(false);
  });

  it("writes the number when the caller sends one", () => {
    const fields = buildProfileFields({ email: "a@b.co", phone: "07700 900123" });
    expect(fields.phone).toBe("07700 900123");
  });

  it("clears the number when the caller sends an empty string or null", () => {
    expect(buildProfileFields({ email: "a@b.co", phone: "" }).phone).toBe(null);
    expect(buildProfileFields({ email: "a@b.co", phone: null }).phone).toBe(null);
  });

  it("still writes every other profile field", () => {
    const fields = buildProfileFields({ email: "a@b.co", first_name: "J", last_name: "S" });
    expect(fields.full_name).toBe("Bro J Smith");
    expect(fields.email).toBe("a@b.co");
    expect(fields.postcode).toBe(null);
  });
});

describe("Admin.tsx: Mobile phone field", () => {
  it("loads the saved number into the form and sends it on save", () => {
    expect(adminSrc).toMatch(/phone:\s*p\.phone \?\? ""/);
    expect(adminSrc).toMatch(/phone:\s*form\.phone\.trim\(\) \|\| null/);
  });

  it("renders an optional tel input labelled Mobile phone", () => {
    const field = adminSrc.slice(
      adminSrc.indexOf("Mobile phone"),
      adminSrc.indexOf("Mobile phone") + 600,
    );
    expect(field).toContain("inputMode=\"tel\"");
    expect(field).toContain("maxLength={40}");
    expect(field).toContain("min-h-[44px]");
    expect(field).toContain("value={form.phone}");
  });
});

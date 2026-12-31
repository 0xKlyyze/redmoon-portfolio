/** Run: npx tsx --test lib/company.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_COMPANY_INFO } from "./defaultCompany";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMPANY_FIXTURE_PATH = path.join(REPO_ROOT, "scripts/perf/fixtures/company.json");
const MISSING_FIXTURE_PATH = path.join(REPO_ROOT, "scripts/perf/fixtures/nonexistent-company.json");

async function withEnv<T>(
  overrides: Record<string, string | undefined>,
  fn: () => Promise<T>,
): Promise<T> {
  const previous = new Map<string, string | undefined>();
  for (const [key, value] of Object.entries(overrides)) {
    previous.set(key, process.env[key]);
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  try {
    return await fn();
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
}

// Import ./company once while Firebase client env vars are unset so lib/firebase.ts
// deterministically evaluates as unconfigured even if the host shell sets them.
let companyModulePromise: Promise<typeof import("./company")> | undefined;

function getCompanyModule(): Promise<typeof import("./company")> {
  if (!companyModulePromise) {
    companyModulePromise = withEnv(
      {
        NEXT_PUBLIC_FIREBASE_API_KEY: undefined,
        NEXT_PUBLIC_FIREBASE_PROJECT_ID: undefined,
      },
      () => import("./company"),
    );
  }
  return companyModulePromise;
}

test("loadCompanyInfo loads company fixture when COMPANY_FIXTURE is set", async () => {
  const { loadCompanyInfo } = await getCompanyModule();
  const result = await withEnv({ COMPANY_FIXTURE: COMPANY_FIXTURE_PATH }, () => loadCompanyInfo());

  assert.equal(result.source, "firestore");
  assert.equal(result.company.companyName, "Redmoon");
  assert.equal(result.company.foundedYear, 2025);
  assert.ok(result.company.tagline);
  assert.equal(result.company.contact?.email, "contact@redmoon.red");
  assert.equal(result.company.contact?.supportEmail, "support@redmoon.red");
  assert.equal(result.company.address?.city, "Tallinn");
  assert.equal(result.company.address?.country, "Estonia");
  assert.ok(result.company.social?.twitter);
  assert.ok(result.company.social?.github);
  assert.ok(result.company.social?.linkedin);
  assert.ok(result.company.legal?.privacyPolicy);
  assert.ok(result.company.legal?.termsOfService);
  assert.ok(result.company.legal?.cookiePolicy);
  assert.ok(result.company.legal?.refundPolicy);
  assert.ok(result.company.seo?.title);
  assert.ok(result.company.seo?.description);
  assert.ok(Array.isArray(result.company.seo?.keywords) && result.company.seo.keywords.length > 0);
  assert.equal(result.company.branding?.logo, "/redmoon-logo.png");
});

test("loadCompanyInfo falls back to DEFAULT_COMPANY_INFO without throwing when COMPANY_FIXTURE is missing", async () => {
  const { loadCompanyInfo } = await getCompanyModule();
  const result = await withEnv({ COMPANY_FIXTURE: MISSING_FIXTURE_PATH }, () => loadCompanyInfo());

  assert.equal(result.source, "static_error");
  assert.deepEqual(result.company, DEFAULT_COMPANY_INFO);
});

test("loadCompanyInfo falls back to DEFAULT_COMPANY_INFO when COMPANY_FIXTURE and Firebase env vars are unset", async () => {
  const { loadCompanyInfo } = await getCompanyModule();
  const result = await withEnv(
    {
      COMPANY_FIXTURE: undefined,
      NEXT_PUBLIC_FIREBASE_API_KEY: undefined,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: undefined,
    },
    () => loadCompanyInfo(),
  );

  assert.equal(result.source, "static");
  assert.deepEqual(result.company, DEFAULT_COMPANY_INFO);
});

test("loadCompanyInfo accepts a bare CompanyInfo fixture object", async () => {
  const { loadCompanyInfo } = await getCompanyModule();
  const dir = mkdtempSync(path.join(tmpdir(), "company-test-"));
  const file = path.join(dir, "bare.json");
  try {
    writeFileSync(file, JSON.stringify({ ...DEFAULT_COMPANY_INFO, companyName: "Redmoon Bare" }));
    const result = await withEnv({ COMPANY_FIXTURE: file }, () => loadCompanyInfo());
    assert.equal(result.source, "firestore");
    assert.equal(result.company.companyName, "Redmoon Bare");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("loadCompanyInfo falls back to DEFAULT_COMPANY_INFO on invalid fixture shape", async () => {
  const { loadCompanyInfo } = await getCompanyModule();
  const dir = mkdtempSync(path.join(tmpdir(), "company-test-"));
  const file = path.join(dir, "invalid.json");
  try {
    writeFileSync(file, JSON.stringify({ unexpected: true }));
    const result = await withEnv({ COMPANY_FIXTURE: file }, () => loadCompanyInfo());
    assert.equal(result.source, "static_error");
    assert.deepEqual(result.company, DEFAULT_COMPANY_INFO);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("DEFAULT_COMPANY_INFO has all required About modal fields", () => {
  assert.equal(DEFAULT_COMPANY_INFO.companyName, "Redmoon");
  assert.ok(typeof DEFAULT_COMPANY_INFO.tagline === "string" && DEFAULT_COMPANY_INFO.tagline.length > 0);
  assert.equal(typeof DEFAULT_COMPANY_INFO.foundedYear, "number");
  assert.ok((DEFAULT_COMPANY_INFO.foundedYear ?? 0) >= 2020);
  assert.ok(DEFAULT_COMPANY_INFO.contact.email?.includes("@"));
  assert.ok(DEFAULT_COMPANY_INFO.contact.supportEmail?.includes("@"));
  assert.ok(typeof DEFAULT_COMPANY_INFO.address?.city === "string" && DEFAULT_COMPANY_INFO.address.city.length > 0);
  assert.ok(
    typeof DEFAULT_COMPANY_INFO.seo?.description === "string" &&
      DEFAULT_COMPANY_INFO.seo.description.length > 0,
  );
  for (const key of ["privacyPolicy", "termsOfService", "cookiePolicy", "refundPolicy"] as const) {
    const href = DEFAULT_COMPANY_INFO.legal?.[key];
    assert.ok(typeof href === "string" && (href.startsWith("https://") || href.startsWith("/")));
  }
});

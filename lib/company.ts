import { readFileSync } from "node:fs";
import { doc, getDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEFAULT_COMPANY_INFO, type CompanySource } from "@/lib/defaultCompany";
import type { CompanyInfo } from "@/types";

export type { CompanySource };

export interface CompanyResult {
  company: CompanyInfo;
  source: CompanySource;
  error?: string;
}

const TIMEOUT_MS = 5000;

/** Server only. Reads company info from Firestore, falling back to static defaults. Never throws. */
export async function loadCompanyInfo(): Promise<CompanyResult> {
  // Lets scripts/perf build against a saved API response, without Firestore.
  if (process.env.COMPANY_FIXTURE) {
    try {
      const fixture = JSON.parse(readFileSync(process.env.COMPANY_FIXTURE, "utf8")) as
        | Partial<CompanyResult>
        | CompanyInfo;
      if (fixture && typeof fixture === "object" && "company" in fixture && fixture.company) {
        return {
          company: fixture.company,
          source: fixture.source ?? "firestore",
          ...(fixture.error ? { error: fixture.error } : {}),
        };
      }
      if (fixture && typeof fixture === "object" && "companyName" in fixture) {
        return { company: fixture as CompanyInfo, source: "firestore" };
      }
      return {
        company: DEFAULT_COMPANY_INFO,
        source: "static_error",
        error: "Failed to read company fixture",
      };
    } catch (error) {
      console.error("Error reading company fixture:", error);
      return {
        company: DEFAULT_COMPANY_INFO,
        source: "static_error",
        error: "Failed to read company fixture",
      };
    }
  }
  if (!isFirebaseConfigured()) return { company: DEFAULT_COMPANY_INFO, source: "static" };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // getDoc retries forever while offline, which would hang a build.
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Firestore timed out")), TIMEOUT_MS);
    });
    const snap = await Promise.race([getDoc(doc(db, "settings", "company")), timeout]);
    if (snap.exists()) {
      // Timestamps are class instances, which cannot cross to a client component.
      const company = JSON.parse(JSON.stringify(snap.data())) as CompanyInfo;
      return { company, source: "firestore" };
    }
    return { company: DEFAULT_COMPANY_INFO, source: "static_fallback" };
  } catch (error) {
    console.error("Error fetching company info:", error);
    return {
      company: DEFAULT_COMPANY_INFO,
      source: "static_error",
      error: "Failed to fetch from Firestore",
    };
  } finally {
    clearTimeout(timer);
  }
}

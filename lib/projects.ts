import { readFileSync } from "node:fs";
import { collection, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { ASTEROIDS, isVisibleInScene } from "@/data/asteroids";
import type { AsteroidData } from "@/types";

export interface ProjectsResult {
  projects: AsteroidData[];
  source: "static" | "firestore";
  error?: string;
}

const TIMEOUT_MS = 5000;

/** Server only. Reads the scene's projects, falling back to the static list. Never throws. */
export async function loadProjects(): Promise<ProjectsResult> {
  // Lets scripts/perf build against a saved API response, without Firestore.
  if (process.env.PROJECTS_FIXTURE) {
    const fixture: ProjectsResult = JSON.parse(readFileSync(process.env.PROJECTS_FIXTURE, "utf8"));
    return { ...fixture, projects: fixture.projects.filter(isVisibleInScene) };
  }
  if (!isFirebaseConfigured()) return { projects: ASTEROIDS, source: "static" };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    // getDocs retries forever while offline, which would hang a build.
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Firestore timed out")), TIMEOUT_MS);
    });
    const snapshot = await Promise.race([getDocs(collection(db, "projects")), timeout]);
    if (snapshot.empty) return { projects: ASTEROIDS, source: "static" };
    const projects = (
      JSON.parse(
        JSON.stringify(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))),
      ) as AsteroidData[]
    ).filter(isVisibleInScene);
    if (projects.length === 0) return { projects: ASTEROIDS, source: "static" };
    // Timestamps are class instances, which cannot cross to a client component.
    return { projects, source: "firestore" };
  } catch (error) {
    console.error("Error fetching projects:", error);
    return { projects: ASTEROIDS, source: "static", error: "Failed to fetch from Firestore" };
  } finally {
    clearTimeout(timer);
  }
}

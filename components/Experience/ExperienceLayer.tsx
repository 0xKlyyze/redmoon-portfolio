"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useState } from "react";
import UIOverlay from "@/components/UI";
import LoadingScreen from "@/components/Fallback/LoadingScreen";
import ErrorBoundary from "@/components/ErrorBoundary";
import { isWebGLAvailable } from "@/utils/webgl";
import { useAppStore } from "@/store/useAppStore";
import type { ProjectsResult } from "@/lib/projects";

export const VIEW_MODE_KEY = "redmoon-view-mode";

type Mode = "pending" | "3d" | "text";

const Scene = dynamic(() => import("@/components/Scene"), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

/**
 * Decides whether to show the 3D experience. Mirrors the inline pre-paint
 * script in app/page.tsx; keep the two in sync.
 */
function resolveMode(): Exclude<Mode, "pending"> {
  // The pre-paint script already said yes; do not create another WebGL context to ask again.
  if (document.documentElement.dataset.experience === "3d") return "3d";
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("view");
  if (requested === "text") {
    localStorage.setItem(VIEW_MODE_KEY, "text");
    return "text";
  }
  if (requested === "3d") {
    localStorage.removeItem(VIEW_MODE_KEY);
  } else if (localStorage.getItem(VIEW_MODE_KEY) === "text") {
    return "text";
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "text";
  return isWebGLAvailable() ? "3d" : "text";
}

/**
 * Client-only progressive-enhancement layer. Renders nothing in text mode so
 * the server-rendered page underneath is simply the page. In 3D mode it
 * covers the page with the WebGL scene and marks the page content inert.
 */
export default function ExperienceLayer({ projects, source }: Pick<ProjectsResult, "projects" | "source">) {
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    let next: Exclude<Mode, "pending"> = "text";
    try {
      next = resolveMode();
    } catch {
      next = "text";
    }
    // Before the scene mounts: replacing the asteroids later would pop them.
    if (next === "3d") useAppStore.setState({ asteroids: projects, dataSource: source });
    setMode(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- decided once, on arrival
  }, []);

  useEffect(() => {
    if (mode === "pending") return;
    const root = document.documentElement;
    const content = document.getElementById("content");
    if (mode === "3d") {
      root.dataset.experience = "3d";
      document.body.classList.add("experience-active");
      content?.setAttribute("inert", "");
    } else {
      delete root.dataset.experience;
      document.body.classList.remove("experience-active");
      content?.removeAttribute("inert");
    }
    return () => {
      delete root.dataset.experience;
      document.body.classList.remove("experience-active");
      content?.removeAttribute("inert");
    };
  }, [mode]);

  if (mode !== "3d") return null;

  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-deep-void" role="presentation">
      <ErrorBoundary onFallback={() => setMode("text")}>
        <div className="absolute inset-0 z-0">
          <Suspense fallback={<LoadingScreen />}>
            <Scene />
          </Suspense>
        </div>
        <UIOverlay />
      </ErrorBoundary>
    </div>
  );
}

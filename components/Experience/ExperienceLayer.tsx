"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import UIOverlay from "@/components/UI";
import ErrorBoundary from "@/components/ErrorBoundary";
import { isWebGLAvailable } from "@/utils/webgl";
import { useAppStore } from "@/store/useAppStore";
import type { ProjectsResult } from "@/lib/projects";
import type { CompanyInfo } from "@/types";
import type { CompanySource } from "@/lib/defaultCompany";

export const VIEW_MODE_KEY = "redmoon-view-mode";

type Mode = "pending" | "3d" | "text";

// No loading state here: SceneCover is on screen until the scene has drawn.
const Scene = dynamic(() => import("@/components/Scene"), { ssr: false });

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

interface ExperienceLayerProps extends Pick<ProjectsResult, "projects" | "source"> {
  company: CompanyInfo;
  companySource: CompanySource;
}

/**
 * Client-only progressive-enhancement layer. Renders nothing in text mode so
 * the server-rendered page underneath is simply the page. In 3D mode it
 * covers the page with the WebGL scene and marks the page content inert.
 */
export default function ExperienceLayer({ projects, source, company, companySource }: ExperienceLayerProps) {
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    let next: Exclude<Mode, "pending"> = "text";
    try {
      next = resolveMode();
    } catch {
      next = "text";
    }
    // Before the scene mounts: replacing the asteroids later would pop them.
    // ?poster is how scripts/perf/poster.mjs photographs the scene without them.
    const isPoster = new URLSearchParams(window.location.search).has("poster");
    if (next === "3d") {
      useAppStore.setState({
        asteroids: isPoster ? [] : projects,
        dataSource: source,
        companyInfo: company,
        companySource,
      });
    }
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

  const isSceneReady = useAppStore((state) => state.isSceneReady);
  useEffect(() => {
    if (!isSceneReady) return;
    document.documentElement.dataset.scene = "ready";
    return () => {
      delete document.documentElement.dataset.scene;
    };
  }, [isSceneReady]);

  if (mode !== "3d") return null;

  return (
    <ErrorBoundary onFallback={() => setMode("text")}>
      {/* SceneCover (z-39) lies between the canvas and the UI */}
      <div className="fixed inset-0 z-[38] overflow-hidden bg-deep-void" role="presentation">
        <Scene />
      </div>
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" role="presentation">
        <UIOverlay />
      </div>
    </ErrorBoundary>
  );
}

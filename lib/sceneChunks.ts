import { workAsyncStorage } from "next/dist/server/app-render/work-async-storage.external";

/**
 * Server only. URLs of the JS chunks behind `import("@/components/Scene")`, so
 * the pre-paint script can start them with the HTML instead of after hydration.
 *
 * Next does this itself for ssr:true dynamic imports (PreloadChunks reads the
 * same manifest), but not for ssr:false. This is an internal API: if it moves,
 * the list comes back empty and the scene simply loads later. check-load.ts
 * fails the build when that happens, so it cannot go unnoticed.
 */
export function sceneChunkUrls(): string[] {
  const store = workAsyncStorage.getStore();
  const manifest = store?.reactLoadableManifest;
  if (!store || !manifest) return [];
  const key = Object.keys(manifest).find((k) => k.endsWith("-> @/components/Scene"));
  if (!key) return [];
  return manifest[key].files
    .filter((file: string) => file.endsWith(".js"))
    .map((file: string) => `${store.assetPrefix ?? ""}/_next/${file}`);
}

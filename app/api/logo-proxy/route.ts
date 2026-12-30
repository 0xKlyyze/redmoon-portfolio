import { NextRequest, NextResponse } from "next/server";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MiB

const ALLOWED_PRODUCT_HOSTS = new Set([
    "yomimaru.app",
    "www.yomimaru.app",
    "yomitabi.com",
    "www.yomitabi.com",
    "tangence.app",
    "www.tangence.app",
    "redmoon.red",
    "www.redmoon.red",
]);

function getAllowedStorageBuckets(): Set<string> {
    const buckets = new Set<string>([
        "redmoon-portfolio.firebasestorage.app",
        "redmoon-portfolio.appspot.com",
    ]);
    const envBucket = process.env.FIREBASE_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    if (envBucket) buckets.add(envBucket.trim());
    return buckets;
}

function isAllowedLogoUrl(parsed: URL): boolean {
    if (parsed.protocol !== "https:") return false;

    const host = parsed.hostname.toLowerCase();
    if (ALLOWED_PRODUCT_HOSTS.has(host)) return true;

    if (host === "firebasestorage.googleapis.com") {
        // Only allow paths under /v0/b/<our-bucket>/o/...
        const match = /^\/v0\/b\/([^/]+)\/o\//.exec(parsed.pathname);
        if (!match) return false;
        return getAllowedStorageBuckets().has(decodeURIComponent(match[1]));
    }

    return false;
}

/**
 * Same-origin image proxy for WebGL logo textures stored on Firebase Storage or
 * Redmoon's own product domains. Avoids cross-origin canvas tainting when baking
 * procedural stone-carving and geode-emblem masks in the 3D scene.
 */
export async function GET(request: NextRequest) {
    const rawUrl = request.nextUrl.searchParams.get("url");
    if (!rawUrl) {
        return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
    }

    let parsed: URL;
    try {
        parsed = new URL(rawUrl);
    } catch {
        return NextResponse.json({ error: "Invalid url" }, { status: 400 });
    }

    if (!isAllowedLogoUrl(parsed)) {
        return NextResponse.json({ error: "Host not allowed" }, { status: 403 });
    }

    try {
        const upstream = await fetch(parsed.toString(), {
            headers: { Accept: "image/*" },
            next: { revalidate: 3600 },
        });

        if (!upstream.ok) {
            return NextResponse.json({ error: "Upstream logo fetch failed" }, { status: 502 });
        }

        const contentType = upstream.headers.get("content-type") || "";
        if (!contentType.toLowerCase().startsWith("image/")) {
            return NextResponse.json({ error: "Upstream resource is not an image" }, { status: 415 });
        }

        const contentLength = Number(upstream.headers.get("content-length") || "0");
        if (contentLength > MAX_BYTES) {
            return NextResponse.json({ error: "Image too large" }, { status: 413 });
        }

        const buffer = await upstream.arrayBuffer();
        if (buffer.byteLength > MAX_BYTES) {
            return NextResponse.json({ error: "Image too large" }, { status: 413 });
        }

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Logo proxy error:", error);
        return NextResponse.json({ error: "Failed to proxy logo" }, { status: 502 });
    }
}

/**
 * Production-like edge in front of `next start`, for scripts/perf/bench.mjs.
 *
 * `next start` on localhost flatters the site: HTTP/1.1, gzip, and API routes
 * that answer in 5 ms. redmoon.red is HTTP/2 + brotli behind Netlify, where
 * /api/* waits about 0.6-1.0 s on Firestore. This proxy restores those costs.
 */
import http from "node:http";
import http2 from "node:http2";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// What production answers on /api/projects (logo URLs made local). Without it the
// bench would miss the static -> Firestore asteroid swap that real visitors see.
const PROJECTS = readFileSync(new URL("./fixtures/projects.json", import.meta.url));

const COMPRESSIBLE = /^(text\/|application\/(javascript|json|manifest)|image\/svg)/;

function selfSigned() {
  const dir = mkdtempSync(path.join(tmpdir(), "edge-"));
  const key = path.join(dir, "k.pem"), cert = path.join(dir, "c.pem");
  execFileSync("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1",
    "-nodes", "-keyout", key, "-out", cert, "-days", "2", "-subj", "/CN=localhost"], { stdio: "ignore" });
  const out = { key: readFileSync(key), cert: readFileSync(cert) };
  rmSync(dir, { recursive: true });
  return out;
}

export function startEdge({ origin, port, apiDelay = 600 }) {
  const cache = new Map();
  const fetchOrigin = (req) => new Promise((resolve, reject) => {
    const r = http.request({ host: "127.0.0.1", port: origin, path: req.url, method: req.method,
      headers: { host: "localhost", accept: req.headers.accept ?? "*/*" } }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        let body = Buffer.concat(chunks);
        const type = res.headers["content-type"] ?? "";
        const headers = { "content-type": type, "cache-control": res.headers["cache-control"] ?? "" };
        if (COMPRESSIBLE.test(type)) {
          body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } });
          headers["content-encoding"] = "br";
        }
        resolve({ status: res.statusCode, headers, body });
      });
    });
    r.on("error", reject);
    r.end();
  });

  const server = http2.createSecureServer({ ...selfSigned(), allowHTTP1: true }, async (req, res) => {
    try {
      const isApi = req.url.startsWith("/api/");
      if (isApi) await new Promise((r) => setTimeout(r, apiDelay));
      if (req.url === "/api/projects") {
        res.writeHead(200, { "content-type": "application/json", "content-encoding": "br", "cache-control": "no-cache" });
        return res.end(zlib.brotliCompressSync(PROJECTS));
      }
      let hit = !isApi && cache.get(req.url);
      if (!hit) {
        hit = await fetchOrigin(req);
        if (!isApi && hit.status === 200) cache.set(req.url, hit);
      }
      res.writeHead(hit.status, hit.headers);
      res.end(hit.body);
    } catch (e) {
      res.writeHead(502);
      res.end(String(e));
    }
  });
  return new Promise((r) => server.listen(port, "127.0.0.1", () => r(server)));
}

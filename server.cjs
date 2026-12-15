const fs = require("node:fs/promises");
const path = require("node:path");

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8"
};

const maxBytes = 32 * 1024 * 1024;
const cache = new Map();
let bytes = 0;
const idle = setTimeout(() => {
  cache.clear();
  bytes = 0;
}, 5 * 60 * 1000).unref();

function evict(file) {
  bytes -= cache.get(file).size;
  cache.delete(file);
}

function readAsset(file, size, tag) {
  idle.refresh();
  const hit = cache.get(file);
  if (hit?.tag === tag) {
    cache.delete(file);
    cache.set(file, hit);
    return hit.data;
  }
  if (hit) evict(file);

  if (size > maxBytes) return fs.readFile(file);
  while (bytes + size > maxBytes) evict(cache.keys().next().value);
  const data = fs.readFile(file);
  cache.set(file, { tag, size, data });
  bytes += size;
  data.catch(() => {
    if (cache.get(file)?.data === data) evict(file);
  });
  return data;
}

function cachePolicy(ext, url) {
  if ((ext === ".js" || ext === ".css") && /[?&]v=[^&]+/.test(url)) {
    return "private, max-age=3600";
  }
  if (types[ext].startsWith("image/")) return "private, max-age=300";
  return "private, no-cache";
}

function isFresh(headers, tag, mtime) {
  const match = headers["if-none-match"];
  if (match !== undefined) {
    return match.split(",").some(value => {
      const token = value.trim();
      return token === "*" || token.replace(/^W\//, "") === tag;
    });
  }
  const since = headers["if-modified-since"];
  return since && Math.floor(mtime / 1000) * 1000 <= Date.parse(since);
}

async function serveGame(req, res, relative) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let file;
  try {
    file = path.resolve(__dirname, decodeURIComponent(relative || "index.html"));
  } catch {
    res.writeHead(400).end("Bad Request");
    return;
  }
  if (!file.startsWith(__dirname + path.sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  const ext = path.extname(file).toLowerCase();
  if (!types[ext]) {
    res.writeHead(404).end("Not Found");
    return;
  }

  try {
    const stat = await fs.stat(file);
    if (!stat.isFile()) {
      res.writeHead(404).end("Not Found");
      return;
    }
    const tag = `"${stat.size}-${stat.mtimeMs}"`;
    const headers = {
      "Cache-Control": cachePolicy(ext, req.url),
      "Last-Modified": stat.mtime.toUTCString(),
      ETag: "W/" + tag
    };
    if (isFresh(req.headers, tag, stat.mtimeMs)) {
      res.writeHead(304, headers).end();
      return;
    }
    const data = req.method === "HEAD" ? null : await readAsset(file, stat.size, tag);
    headers["Content-Type"] = types[ext];
    headers["Content-Length"] = data ? data.length : stat.size;
    res.writeHead(200, headers).end(data);
  } catch {
    res.writeHead(404).end("Not Found");
  }
}

module.exports = serveGame;

if (require.main === module) {
  const rootPayload = Buffer.from(JSON.stringify({
    app: "morgue-b2-standalone",
    root: path.resolve(__dirname),
    pid: process.pid
  }));
  require("node:http").createServer((req, res) => {
    const url = (req.url || "/").split("?")[0];
    if (url === "/favicon.ico") return res.writeHead(204).end();
    if (url === "/__morgue_root") {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Length": rootPayload.length
      }).end(req.method === "HEAD" ? null : rootPayload);
      return;
    }
    return serveGame(req, res, url.replace(/^\/+/, ""));
  }).listen(Number(process.env.PORT || 4150), "127.0.0.1");
}

// Zero-dependency HTTP server: REST API + static frontend.
// Run with Node 22+ (built-in TypeScript type stripping): npm start
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Store } from "./store.ts";

const store = new Store();
const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const port = Number(process.env.PORT ?? 3001);

function sendJson(res: any, status: number, body: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req: any): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  try {
    if (url.pathname === "/api/products" && req.method === "GET") {
      return sendJson(res, 200, store.listProducts(url.searchParams.get("q") ?? "", url.searchParams.get("category") ?? ""));
    }
    if (url.pathname === "/api/cart" && req.method === "GET") {
      return sendJson(res, 200, { items: store.cartItems(), totals: store.cartTotals() });
    }
    if (url.pathname === "/api/cart" && req.method === "POST") {
      const body = await readJson(req);
      store.addToCart(String(body.productId), Number(body.quantity ?? 1));
      return sendJson(res, 200, { items: store.cartItems(), totals: store.cartTotals() });
    }
    if (url.pathname === "/api/cart/remove" && req.method === "POST") {
      const body = await readJson(req);
      store.removeFromCart(String(body.productId));
      return sendJson(res, 200, { items: store.cartItems(), totals: store.cartTotals() });
    }
    if (url.pathname === "/api/checkout" && req.method === "POST") {
      return sendJson(res, 201, store.checkout());
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const html = await readFile(join(publicDir, "index.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(html);
    }
    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    return sendJson(res, 400, { error: err instanceof Error ? err.message : "Bad request" });
  }
});

server.listen(port, () => {
  console.log(`Franchise Frizz running at http://localhost:${port}`);
});

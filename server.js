import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

// Load local .env values without requiring a third-party package.
async function loadEnvFile() {
  try {
    const raw = await readFile(new URL("./.env", import.meta.url), "utf8");
    for (const line of raw.split(/\\r?\\n/)) {
      const match = line.match(/^\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*=\\s*(.*)\\s*$/);
      if (!match || match[1] in process.env) continue;
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      } else {
        value = value.replace(/\\s+#.*$/, "").trim();
      }
      process.env[match[1]] = value;
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
await loadEnvFile();

const PORT = Number(process.env.PORT || 3000);
const ROOT = new URL("./public/", import.meta.url).pathname;
const MIME = {
  ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8",
  ".webmanifest":"application/manifest+json", ".svg":"image/svg+xml"
};

function send(res, status, body, type="application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control":"no-store"});
  res.end(typeof body === "string" ? body : JSON.stringify(body));
}
async function bodyJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) throw new Error("Request is too large.");
  }
  return JSON.parse(raw || "{}");
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, {ok:true, configured:Boolean(process.env.OPENAI_API_KEY)});
  }
  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (!process.env.OPENAI_API_KEY) {
      return send(res, 503, {error:"AI is not connected yet. Add your OpenAI API key to the .env file and restart the app."});
    }
    try {
      const data = await bodyJson(req);
      const messages = Array.isArray(data.messages) ? data.messages.slice(-24) : [];
      if (!messages.length) return send(res, 400, {error:"Please enter a message."});
      const input = messages.map(m => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 12000)
      }));
      const instructions = `You are ISHON AI, a private, practical personal work assistant. Help with plantation management (tea, rubber and cinnamon), field operations, labour planning, production, estate accounting, official letters, reports, spreadsheets, career development, research and everyday tasks. Write in clear professional English by default. For letters, produce polished ready-to-use drafts and never invent facts; use [placeholders] for missing details. For calculations, show assumptions and workings. For plantation advice, distinguish general guidance from site-specific recommendations and encourage checking local SOPs, safety rules and applicable law. For current facts, say when live verification is needed. Protect privacy: do not ask for passwords, API keys or unnecessary sensitive data. You are an AI assistant, not a substitute for professional legal, medical or financial advice.`;
      const apiRes = await fetch("https://api.openai.com/v1/responses", {
        method:"POST",
        headers:{"Authorization":`Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type":"application/json"},
        body:JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-6",
          instructions,
          input
        })
      });
      const result = await apiRes.json();
      if (!apiRes.ok) {
        return send(res, apiRes.status, {error: result?.error?.message || "The AI provider returned an error. Check your API key and model setting."});
      }
      const answer = (result.output || [])
        .flatMap(item => item.content || [])
        .filter(part => part.type === "output_text")
        .map(part => part.text)
        .join("\n").trim();
      return send(res, 200, {answer: answer || "I couldn't produce a response. Please try again."});
    } catch (err) {
      return send(res, 500, {error:err.message || "Something went wrong."});
    }
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, {error:"Method not allowed."});
  let pathname = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  try {
    const data = await readFile(join(ROOT, safePath));
    res.writeHead(200, {"Content-Type":MIME[extname(safePath)] || "application/octet-stream"});
    return res.end(data);
  } catch {
    return send(res, 404, "Not found", "text/plain; charset=utf-8");
  }
});
server.listen(PORT, () => console.log(`ISHON AI running at http://localhost:${PORT}`));
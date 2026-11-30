// MCP server for carsonr.ai: lets AI agents look up Carson's services, contact
// details and work directly. Read-only and stateless (Streamable HTTP transport,
// plain JSON responses, no sessions). Every answer comes from ../carson.json,
// the same file served at /carson.json, so the page, llms.txt and this server
// can't drift apart on prices or links unless that one file does.

const profile = require("../carson.json");

const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const SERVER_INFO = { name: "carsonr-ai", title: "Carson Roell", version: "1.0.0" };

const INSTRUCTIONS =
  "Facts about Carson Roell, a builder in Toronto who sells podcast clip editing " +
  "(US$200 trial, US$400 a month) and fixed-scope lead follow-up installs (C$750). " +
  "Call get_services for offers, prices and buy links; get_contact to reach him; " +
  "get_work for what he has built. Everything is read-only.";

const NO_INPUT = { type: "object", properties: {}, additionalProperties: false };
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const TOOLS = [
  {
    name: "get_services",
    title: "Services and prices",
    description:
      "What Carson Roell sells: podcast clips (free sample, US$200 trial, US$400 a month), the FollowUp Machine lead-response install (C$750), and a free intro call. Includes what each option contains, its price, and the link to buy or start.",
    inputSchema: NO_INPUT,
    annotations: READ_ONLY,
  },
  {
    name: "get_contact",
    title: "Contact and booking",
    description: "How to reach Carson Roell: email, booking link, LinkedIn, GitHub, location and time zone.",
    inputSchema: NO_INPUT,
    annotations: READ_ONLY,
  },
  {
    name: "get_work",
    title: "Systems, products and packages",
    description:
      "What Carson Roell has built and runs: live products with links, private systems, published npm and PyPI packages, and résumé links for hiring.",
    inputSchema: NO_INPUT,
    annotations: READ_ONLY,
  },
];

const HANDLERS = {
  get_services: () => ({
    services: profile.services,
    note: "Clip prices are in US dollars; FollowUp Machine is in Canadian dollars.",
    updated: profile.updated,
  }),
  get_contact: () => ({
    name: profile.name,
    url: profile.url,
    contact: profile.contact,
    location: profile.location,
  }),
  get_work: () => ({
    summary: profile.summary,
    work: profile.work,
    packages: profile.packages,
    hiring: profile.hiring,
  }),
};

function ok(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function fail(id, code, message) {
  return { jsonrpc: "2.0", id: id === undefined ? null : id, error: { code, message } };
}

function handle(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return fail(msg && msg.id, -32600, "Invalid Request");
  }
  const isNotification = !("id" in msg);
  const params = msg.params || {};

  switch (msg.method) {
    case "initialize": {
      const asked = params.protocolVersion;
      return ok(msg.id, {
        protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return isNotification ? null : ok(msg.id, {});
    case "tools/list":
      return ok(msg.id, { tools: TOOLS });
    case "tools/call": {
      const run = HANDLERS[params.name];
      if (!run) return fail(msg.id, -32602, `Unknown tool: ${params.name}`);
      return ok(msg.id, {
        content: [{ type: "text", text: JSON.stringify(run(), null, 2) }],
        isError: false,
      });
    }
    case "resources/list":
      return ok(msg.id, { resources: [] });
    case "prompts/list":
      return ok(msg.id, { prompts: [] });
    default:
      // notifications/initialized, notifications/cancelled, etc. need no reply.
      if (isNotification) return null;
      return fail(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

module.exports = function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "content-type, accept, mcp-protocol-version, mcp-session-id");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();

  if (req.method === "GET") {
    // No server-initiated stream. Tell a human (or a curious crawler) what this is.
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({
      error: "This is an MCP server (Streamable HTTP). POST JSON-RPC to it.",
      tools: TOOLS.map((t) => t.name),
      docs: "https://www.carsonr.ai/llms.txt",
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).end();
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json(fail(null, -32700, "Parse error"));
    }
  }
  if (!body || typeof body !== "object") return res.status(400).json(fail(null, -32600, "Invalid Request"));

  const batch = Array.isArray(body);
  const replies = (batch ? body : [body]).map(handle).filter(Boolean);

  if (replies.length === 0) return res.status(202).end();
  return res.status(200).json(batch ? replies : replies[0]);
};

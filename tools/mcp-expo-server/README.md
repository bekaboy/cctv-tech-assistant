# MCP Expo Preview Server

Read-only [Model Context Protocol](https://modelcontextprotocol.io/) server for inspecting the Expo app from an agent.

**Status:** scaffolded and limited to static, read-only inspection. It does not start Metro, drive a device, or capture
screenshots yet.

## Implemented tools

| Tool                  | What it returns                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `expo_project_status` | App name/slug/version, Android package and permissions, Expo SDK, scripts, implementation gaps |
| `list_screens`        | `.tsx` files under `apps/mobile/src/screens` with size and exported functions                  |
| `read_screen`         | Source of one bare `.tsx` screen filename; paths and traversal are rejected                    |
| `navigation_status`   | Whether expo-router or React Navigation is installed and wired in `App.tsx`                    |
| `list_evidence`       | PNG evidence under `docs/evidence` with byte size and real pixel dimensions                    |

All tools are read-only, restricted to the repository, and do not execute shell commands or make network requests.

## Planned, not implemented

- Live React component tree from a running Metro/dev client.
- Navigation graph parsed from mounted routes rather than dependencies.
- Screenshot capture of the running app or exported web build.
- Metro/device log tailing.

These need a running app, a browser or device bridge, and a safety review before they are exposed to agents. Do not
describe this server as a live preview server until those tools exist.

## Build and run

```bash
pnpm --filter @cctv/mcp-expo-server build
node tools/mcp-expo-server/dist/index.js
```

The process speaks MCP over stdio and writes no application logs to stdout. Point an MCP client at the built
`dist/index.js`; example client configuration:

```json
{
  "mcpServers": {
    "cctv-expo": {
      "command": "node",
      "args": ["/absolute/path/to/repo/tools/mcp-expo-server/dist/index.js"]
    }
  }
}
```

## Scope and safety

- No camera/NVR credentials, tokens, or `.env` files are read.
- Screen reads are limited to bare `.tsx` filenames in `apps/mobile/src/screens`.
- Evidence reads are limited to PNG files under `docs/evidence`.
- The server reports missing implementation; it must not infer that a screen or flow works.

# Antigravity MCP Configuration

Use this JSON in Antigravity settings:

## Option 1: Using npx (Recommended)

```json
{
  "mcpServers": {
    "content-repurposer": {
      "command": "npx",
      "args": ["content-mcp"],
      "env": {}
    }
  }
}
```

## Option 2: Using full path to node

```json
{
  "mcpServers": {
    "content-repurposer": {
      "command": "/opt/homebrew/opt/node@24/bin/node",
      "args": ["/Users/ronakmunjapara/Desktop/Ronak/Learnings/MCP/dist/server.js"],
      "env": {}
    }
  }
}
```

## Option 3: Using npm start

```json
{
  "mcpServers": {
    "content-repurposer": {
      "command": "npm",
      "args": ["start", "--prefix", "/Users/ronakmunjapara/Desktop/Ronak/Learnings/MCP"],
      "env": {}
    }
  }
}
```

---

**For Antigravity, try Option 1 first:**
- Make sure to run `npm install -g content-mcp` first
- Or ensure npx cache is updated: `npx content-mcp --version`

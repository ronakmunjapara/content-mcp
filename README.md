[![npm version](https://img.shields.io/npm/v/content-mcp)](https://www.npmjs.com/package/content-mcp)
[![License: MIT](https://img.shields.io/npm/l/content-mcp)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/node/v/content-mcp)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ES%20Modules-blue)](https://www.typescriptlang.org/)

<div align="center">
  <img src="https://via.placeholder.com/800x200/6366f1/ffffff?text=Content+Repurposer+MCP+Server" alt="Content Repurposer MCP Server" />
  <h1>Content Repurposer MCP Server</h1>
  <p>Production-ready Model Context Protocol server that transforms content into viral multi-platform outputs</p>
  
  <p>
    <a href="#installation"><strong>Installation</strong></a> •
    <a href="#quick-start"><strong>Quick Start</strong></a> •
    <a href="#tools"><strong>Tools</strong></a> •
    <a href="#configuration"><strong>Configuration</strong></a> •
    <a href="#examples"><strong>Examples</strong></a>
  </p>
</div>

---

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Tools](#tools)
  - [repurpose\_content](#1-repurpose_content)
  - [generate\_hooks](#2-generate_hooks)
  - [extract\_script](#3-extract_script)
  - [multi\_platform\_pack](#4-multi_platform_pack)
- [Configuration](#configuration)
  - [Claude Desktop](#claude-desktop)
  - [Cursor](#cursor)
  - [Other MCP Clients](#other-mcp-clients)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

---

## Features

| Feature | Description |
|---------|-------------|
| 🚀 **4 Powerful Tools** | Repurpose content, generate hooks, extract scripts, multi-platform packs |
| 📱 **Multi-Platform** | Instagram, LinkedIn, Twitter, YouTube support |
| ⚡ **High Performance** | In-memory caching with 5-minute TTL |
| 🔄 **Retry Logic** | Built-in retry mechanism for LLM API calls |
| 📝 **Type-Safe** | Zod validation for all inputs |
| 🏗️ **ES Modules** | Modern Node.js module system |
| 📦 **Zero Dependencies** | Lightweight - only uses proven libraries |
| 🎯 **MCP Compliant** | Full Model Context Protocol support |

---

## Installation

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Install from npm

```bash
# Global installation
npm install -g content-mcp

# Or use npx without installing
npx content-mcp
```

### Install from source

```bash
# Clone the repository
git clone https://github.com/RonakMunjapara/content-mcp.git
cd content-mcp

# Install dependencies
npm install

# Build the project
npm run build
```

---

## Quick Start

### CLI Usage

```bash
# Run in stdio mode (for Claude Desktop)
npm start

# Run in HTTP mode
npm run start:http

# Development mode with hot reload
npm run dev
```

### HTTP Mode

```bash
# Start HTTP server on default port 8080
node dist/server.js --http

# Custom port
PORT=3000 node dist/server.js --http

# Test the server
curl http://localhost:8080/health
```

---

## Tools

### 1. repurpose_content

Transforms content into platform-specific viral posts with optimized hooks, captions, and hashtags.

**Input:**
```json
{
  "content": "Your original content here...",
  "platform": "instagram" | "linkedin" | "twitter" | "youtube"
}
```

**Output:**
```json
{
  "caption": "Optimized caption for the platform",
  "hashtags": ["#relevant", "#hashtags"],
  "hook": "Engaging hook to grab attention"
}
```

**Platform-Specific Formatting:**

| Platform | Max Length | Tone | CTA Style |
|----------|------------|------|-----------|
| Instagram | 2,200 | Conversational, emoji-friendly | Comment prompt |
| LinkedIn | 3,000 | Professional, thought-leadership | Discussion prompt |
| Twitter | 280 | Concise, punchy | RT request |
| YouTube | 5,000 | Exciting, curiosity-driven | Subscribe prompt |

---

### 2. generate_hooks

Generates 10 viral hooks using proven psychological patterns.

**Input:**
```json
{
  "content": "Your content to generate hooks for..."
}
```

**Output:**
```json
{
  "hooks": [
    "What nobody tells you about [topic]...",
    "The secret to [topic] nobody talks about...",
    "Stop struggling with [topic]. Here's the fix...",
    "This [topic] mistake costs you years...",
    "I spent years learning this about [topic]...",
    "What if [topic] is actually simpler?",
    "You're doing [topic] wrong. Here's why...",
    "The hidden truth about [topic]...",
    "Why most people fail at [topic]...",
    "Ready to transform your [topic] game?"
  ]
}
```

**Hook Styles:**
- 🔥 **Curiosity** - Pique interest with the unknown
- ⚡ **Urgency** - Create FOMO with time-sensitive language
- 😱 **Shock** - Use surprising statistics or revelations
- 😤 **Pain** - Address common frustrations
- 🎯 **Result** - Show measurable outcomes
- ❓ **Question** - Engage with direct questions

---

### 3. extract_script

Converts content into a 20-30 second reel/short script optimized for maximum engagement.

**Input:**
```json
{
  "content": "Your long-form content..."
}
```

**Output:**
```json
{
  "script": "[HOOK - 3 seconds]\nAttention-grabbing opening\n\n[BODY - 20 seconds]\nCore content with key points\n\n[CTA - 4 seconds]\nEngagement call-to-action"
}
```

**Script Structure:**

| Segment | Duration | Purpose |
|---------|----------|---------|
| Hook | 3 seconds | Grab attention immediately |
| Body | 20 seconds | Deliver core value |
| CTA | 4 seconds | Drive engagement |

---

### 4. multi_platform_pack

Generates optimized content for all platforms simultaneously.

**Input:**
```json
{
  "content": "Your content to repurpose..."
}
```

**Output:**
```json
{
  "instagram": {
    "caption": "...",
    "hashtags": ["..."]
  },
  "linkedin": {
    "post": "..."
  },
  "twitter": {
    "thread": ["tweet1", "tweet2", "..."]
  },
  "youtube": {
    "title": "...",
    "description": "..."
  }
}
```

---

## Configuration

### Claude Desktop

#### Method 1: Using npm start (Recommended)

```json
{
  "mcpServers": {
    "content-repurposer": {
      "command": "npm",
      "args": ["start", "--prefix", "/path/to/content-mcp"],
      "env": {}
    }
  }
}
```

#### Method 2: Using node directly

```json
{
  "mcpServers": {
    "content-repurposer": {
      "command": "node",
      "args": ["/path/to/content-mcp/dist/server.js"],
      "env": {}
    }
  }
}
```

#### Method 3: Using npx (After publishing)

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

**Config File Locations:**

| OS | Path |
|----|------|
| macOS | `~/Library/Application Support/Claude/settings.json` |
| Windows | `%APPDATA%\Claude\settings.json` |
| Linux | `~/.config/Claude/settings.json` |

---

### Cursor

```json
{
  "mcpServers": {
    "content-repurposer": {
      "command": "npm",
      "args": ["start", "--prefix", "/path/to/content-mcp"],
      "env": {}
    }
  }
}
```

---

### Other MCP Clients

#### Via HTTP

```bash
# Start the server in HTTP mode
node dist/server.js --http

# The server will be available at
http://localhost:8080
```

#### Via Stdio

```bash
# Pipe JSON-RPC commands to stdin
echo '{"jsonrpc":"2.0","method":"initialize","params":{...}}' | node dist/server.js
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 8080 | HTTP server port |
| NODE_ENV | development | Environment (development/production) |

---

## API Reference

### MCP Protocol

The server implements the full MCP protocol with these methods:

#### initialize

Initialize the server and get capabilities.

```json
{
  "jsonrpc": "2.0",
  "id": "1",
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "claude-desktop",
      "version": "1.0.0"
    }
  }
}
```

#### tools/list

List available tools.

```json
{
  "jsonrpc": "2.0",
  "id": "2",
  "method": "tools/list",
  "params": {}
}
```

#### tools/call

Call a specific tool.

```json
{
  "jsonrpc": "2.0",
  "id": "3",
  "method": "tools/call",
  "params": {
    "name": "repurpose_content",
    "arguments": {
      "content": "Your content...",
      "platform": "instagram"
    }
  }
}
```

---

## Development

### Project Structure

```
content-mcp/
├── src/
│   ├── server.ts          # Main MCP server
│   ├── utils/
│   │   ├── logger.ts       # Logging utility
│   │   ├── cache.ts        # In-memory cache
│   │   └── retry.ts       # Retry logic
│   └── tools/
│       ├── repurposeContent.ts
│       ├── generateHooks.ts
│       ├── extractScript.ts
│       └── multiPlatformPack.ts
├── package.json
├── tsconfig.json
├── README.md
└── RUN.md
```

### Available Scripts

```bash
# Build TypeScript
npm run build

# Start server (stdio mode)
npm start

# Start server (HTTP mode)
npm run start:http

# Development with hot reload
npm run dev

# Type checking
npm run typecheck
```

### Adding LLM Support

The retry utility is ready for LLM integration. To add OpenAI or Anthropic:

```typescript
import { retry } from './utils/retry.js';
import axios from 'axios';

async function callLLM(prompt: string) {
  return retry(async () => {
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }]
    }, {
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }
    });
    return response.data;
  }, { maxAttempts: 3, delayMs: 1000 });
}
```

---

## Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md) first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

MIT License - see [LICENSE](LICENSE) for details.

---

## Related

- [Model Context Protocol Documentation](https://modelcontextprotocol.io/)
- [MCP SDK](https://github.com/modelcontextprotocol/javascript-sdk)
- [Claude Desktop](https://claude.ai/desktop)

---

<div align="center">
  <p>Made with ❤️ by <a href="https://github.com/RonakMunjapara">RonakMunjapara</a></p>
</div>

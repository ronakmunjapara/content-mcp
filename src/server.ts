import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import http, { type IncomingMessage, type ServerResponse } from 'http';
import { logger } from './utils/logger.js';
import { repurposeContent, RepurposeContentInput } from './tools/repurposeContent.js';
import { generateHooks, GenerateHooksInput } from './tools/generateHooks.js';
import { extractScript, ExtractScriptInput } from './tools/extractScript.js';
import { multiPlatformPack, MultiPlatformPackInput } from './tools/multiPlatformPack.js';

const RepurposeContentArgs = RepurposeContentInput;
const GenerateHooksArgs = GenerateHooksInput;
const ExtractScriptArgs = ExtractScriptInput;
const MultiPlatformPackArgs = MultiPlatformPackInput;

const server = new Server(
  {
    name: 'content-repurposer-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'repurpose_content',
        description: 'Transforms content into platform-specific viral posts. Analyzes tone and rewrites content for Instagram, LinkedIn, Twitter, or YouTube with appropriate hooks, CTAs, and hashtags.',
        inputSchema: {
          type: 'object',
          properties: {
            content: {
              type: 'string',
              description: 'The original content to repurpose (article, blog post, or idea)',
            },
            platform: {
              type: 'string',
              enum: ['instagram', 'linkedin', 'twitter', 'youtube'],
              description: 'Target social media platform',
            },
          },
          required: ['content', 'platform'],
        },
      },
      {
        name: 'generate_hooks',
        description: 'Generates 10 viral hooks for content. Uses curiosity, urgency, shock, pain, result, and question patterns. Each hook is under 12 words for maximum engagement.',
        inputSchema: {
          type: 'object',
          properties: {
            content: {
              type: 'string',
              description: 'The content to generate hooks for',
            },
          },
          required: ['content'],
        },
      },
      {
        name: 'extract_script',
        description: 'Converts content into a 20-30 second reel/short script. Includes hook (3s), body (20s), and CTA (4s) segments for maximum viral potential.',
        inputSchema: {
          type: 'object',
          properties: {
            content: {
              type: 'string',
              description: 'The content to convert into a script',
            },
          },
          required: ['content'],
        },
      },
      {
        name: 'multi_platform_pack',
        description: 'Generates content for all platforms at once: Instagram (caption + hashtags), LinkedIn (professional post), Twitter (thread), and YouTube (title + description).',
        inputSchema: {
          type: 'object',
          properties: {
            content: {
              type: 'string',
              description: 'The content to repurpose across all platforms',
            },
          },
          required: ['content'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    logger.info('Tool called', { tool: name, args });

    switch (name) {
      case 'repurpose_content': {
        const input = RepurposeContentArgs.parse(args);
        const result = await repurposeContent(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'generate_hooks': {
        const input = GenerateHooksArgs.parse(args);
        const result = await generateHooks(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'extract_script': {
        const input = ExtractScriptArgs.parse(args);
        const result = await extractScript(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'multi_platform_pack': {
        const input = MultiPlatformPackArgs.parse(args);
        const result = await multiPlatformPack(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    logger.error('Tool execution failed', { tool: name, error });
    
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ error: message }),
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const useHttp = process.argv.includes('--http');
  const port = parseInt(process.env.PORT || '8080', 10);

  logger.info('Starting Content Repurposer MCP Server', { useHttp, port });

  if (useHttp) {
    const serverHttp = http.createServer((req: IncomingMessage, res: ServerResponse) => {
      if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));
        return;
      }

      res.writeHead(404);
      res.end();
    });

    serverHttp.listen(port, () => {
      logger.info(`HTTP server running on port ${port}`);
    });
  } else {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    logger.info('MCP Server connected via stdio');
  }
}

main().catch((error) => {
  logger.error('Server failed to start', { error });
  process.exit(1);
});

export { server };

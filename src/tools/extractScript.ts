import { z } from 'zod';
import { cache } from '../utils/cache.js';
import { logger } from '../utils/logger.js';

const ExtractScriptInput = z.object({
  content: z.string().min(1),
});

type ExtractScriptInput = z.infer<typeof ExtractScriptInput>;

interface ExtractScriptOutput {
  script: string;
}

interface ScriptSegment {
  type: 'hook' | 'body' | 'cta';
  duration: string;
  content: string;
}

function createViralHook(content: string): string {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const firstSentence = sentences[0]?.trim() || content.substring(0, 100);
  
  const hookTemplates = [
    `Wait until you see what happened with ${firstSentence.substring(0, 50)}...`,
    `POV: You just discovered the secret to ${firstSentence.substring(0, 40)}...`,
    `Most people don't know this about ${firstSentence.substring(0, 40)}...`,
    `Here's the truth about ${firstSentence.substring(0, 40)} that nobody talks about...`,
    `What if everything you knew about ${firstSentence.substring(0, 35)} was wrong?`,
  ];
  
  return hookTemplates[Math.floor(Math.random() * hookTemplates.length)];
}

function createBody(content: string): string {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 15);
  
  const keyPoints = sentences.slice(0, 3).map(s => s.trim());
  
  if (keyPoints.length === 0) {
    keyPoints.push(content.substring(0, 150));
  }

  const bodyTemplates = [
    keyPoints.length > 0 
      ? `Here's what you need to know:\n\n${keyPoints.map((point, i) => `${i + 1}. ${point}`).join('\n')}`
      : content.substring(0, 150),
    `Let me break this down for you:\n\n${keyPoints.join('. ')}`,
    `The key insights:\n\n${keyPoints.map(point => `→ ${point}`).join('\n')}`,
  ];
  
  return bodyTemplates[Math.floor(Math.random() * bodyTemplates.length)];
}

function createCTA(platform: string = 'reel'): string {
  const ctaTemplates = [
    'If this helped, drop a 💬 and follow for more!',
    'Save this for later and share with someone who needs to see this!',
    'Like, follow, and comment your thoughts below!',
    'Don\'t forget to hit that follow button - more content like this coming!',
    'What do you think? Let me know in the comments!',
  ];
  
  return ctaTemplates[Math.floor(Math.random() * ctaTemplates.length)];
}

function buildScript(segments: ScriptSegment[]): string {
  return segments.map(seg => {
    const label = seg.type.toUpperCase();
    return `[${label} - ${seg.duration}]\n${seg.content}\n`;
  }).join('\n');
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

function estimateReadingTime(text: string): string {
  const words = countWords(text);
  const minutes = Math.ceil(words / 150);
  return minutes < 1 ? '~15 sec' : `~${minutes} min`;
}

function compressContentForTimeLimit(content: string, targetSeconds: number): string {
  const targetWords = (targetSeconds / 60) * 150;
  const words = content.split(/\s+/);
  
  if (words.length <= targetWords) {
    return content;
  }

  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
  let result = '';
  
  for (const sentence of sentences) {
    if (countWords(result + sentence) > targetWords) break;
    result += sentence + '. ';
  }
  
  return result.trim() || content.substring(0, targetWords * 5);
}

export async function extractScript(
  input: ExtractScriptInput
): Promise<ExtractScriptOutput> {
  const cached = cache.get<ExtractScriptOutput>('script', input.content);
  if (cached) {
    logger.info('Returning cached script');
    return cached;
  }

  logger.info('Extracting script', { contentLength: input.content.length });

  const compressedContent = compressContentForTimeLimit(input.content, 30);

  const hook = createViralHook(compressedContent);
  const body = createBody(compressedContent);
  const cta = createCTA();

  const segments: ScriptSegment[] = [
    {
      type: 'hook',
      duration: '3 seconds',
      content: hook,
    },
    {
      type: 'body',
      duration: '20 seconds',
      content: body,
    },
    {
      type: 'cta',
      duration: '4 seconds',
      content: cta,
    },
  ];

  const script = buildScript(segments);

  const result: ExtractScriptOutput = {
    script,
  };

  cache.set(result, 'script', input.content);
  
  logger.info('Script extracted', { totalSegments: segments.length });
  
  return result;
}

export { ExtractScriptInput };

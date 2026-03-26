import { z } from 'zod';
import { cache } from '../utils/cache.js';
import { logger } from '../utils/logger.js';
import { repurposeContent } from './repurposeContent.js';
import { generateHooks } from './generateHooks.js';
import { extractScript } from './extractScript.js';

const MultiPlatformPackInput = z.object({
  content: z.string().min(1),
});

type MultiPlatformPackInput = z.infer<typeof MultiPlatformPackInput>;

interface InstagramOutput {
  caption: string;
  hashtags: string[];
}

interface LinkedInOutput {
  post: string;
}

interface TwitterOutput {
  thread: string[];
}

interface YouTubeOutput {
  title: string;
  description: string;
}

interface MultiPlatformPackOutput {
  instagram: InstagramOutput;
  linkedin: LinkedInOutput;
  twitter: TwitterOutput;
  youtube: YouTubeOutput;
}

function generateYouTubeTitle(content: string): string {
  const firstSentence = content.split(/[.!?]+/).find(s => s.trim().length > 10);
  const base = firstSentence?.trim().substring(0, 60) || content.substring(0, 60);
  
  const prefixes = ['🔥', 'Must Watch: ', 'ULTIMATE ', 'The Truth About ', 'How to '];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  
  return prefix + base;
}

function generateYouTubeDescription(content: string): string {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 15);
  
  const timestamp = new Date().toLocaleDateString();
  
  const description = `📅 Date: ${timestamp}

📝 Summary:
${sentences.slice(0, 3).map((s, i) => `${i + 1}. ${s.trim()}`).join('\n')}

👍 Like & Subscribe for more content like this!

🔔 Turn on notifications!

📱 Connect with me:
Twitter: 
LinkedIn: 

#content #viral #creator`;

  return description;
}

function generateTwitterThread(content: string, hook: string): string[] {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const keyPoints = sentences.slice(0, 4).map(s => s.trim());

  const thread: string[] = [
    hook + ' 🧵',
    ...keyPoints.map((point, i) => `${i + 1}/${keyPoints.length}: ${point}`),
    'Save this thread! Follow for more tips.',
  ];

  return thread;
}

export async function multiPlatformPack(
  input: MultiPlatformPackInput
): Promise<MultiPlatformPackOutput> {
  const cached = cache.get<MultiPlatformPackOutput>('multipack', input.content);
  if (cached) {
    logger.info('Returning cached multi-platform pack');
    return cached;
  }

  logger.info('Generating multi-platform pack', { contentLength: input.content.length });

  const [instagram, linkedin, twitter, youtube, hooksResult] = await Promise.all([
    repurposeContent({ content: input.content, platform: 'instagram' }),
    repurposeContent({ content: input.content, platform: 'linkedin' }),
    repurposeContent({ content: input.content, platform: 'twitter' }),
    repurposeContent({ content: input.content, platform: 'youtube' }),
    generateHooks({ content: input.content }),
  ]);

  const mainHook = hooksResult.hooks[0] || hooksResult.hooks[1] || 'Check this out!';

  const thread = generateTwitterThread(input.content, mainHook);

  const result: MultiPlatformPackOutput = {
    instagram: {
      caption: instagram.caption,
      hashtags: instagram.hashtags,
    },
    linkedin: {
      post: linkedin.caption,
    },
    twitter: {
      thread,
    },
    youtube: {
      title: generateYouTubeTitle(input.content),
      description: generateYouTubeDescription(input.content),
    },
  };

  cache.set(result, 'multipack', input.content);
  
  logger.info('Multi-platform pack generated', { platforms: 4 });
  
  return result;
}

export { MultiPlatformPackInput };

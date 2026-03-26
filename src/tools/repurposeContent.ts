import { z } from 'zod';
import { cache } from '../utils/cache.js';
import { logger } from '../utils/logger.js';

const RepurposeContentInput = z.object({
  content: z.string().min(1),
  platform: z.enum(['instagram', 'linkedin', 'twitter', 'youtube']),
});

type RepurposeContentInput = z.infer<typeof RepurposeContentInput>;

interface RepurposeContentOutput {
  caption: string;
  hashtags: string[];
  hook: string;
}

type Platform = RepurposeContentInput['platform'];

const platformStyles: Record<Platform, { tone: string; maxLength: number; cta: string }> = {
  instagram: {
    tone: 'conversational, engaging, emoji-friendly',
    maxLength: 2200,
    cta: '💬 Let me know in the comments!',
  },
  linkedin: {
    tone: 'professional, thought-leadership, value-driven',
    maxLength: 3000,
    cta: 'What are your thoughts? Let’s discuss below.',
  },
  twitter: {
    tone: 'concise, punchy, thread-worthy',
    maxLength: 280,
    cta: '🧵 RT if this helped!',
  },
  youtube: {
    tone: 'exciting, curiosity-driven, viewer-focused',
    maxLength: 5000,
    cta: '👍 Like & Subscribe for more!',
  },
};

function analyzeTone(content: string): string {
  const lower = content.toLowerCase();
  if (lower.includes('!') || lower.includes('amazing') || lower.includes('love')) {
    return 'excited';
  }
  if (lower.includes('?') || lower.includes('think') || lower.includes('why')) {
    return 'curious';
  }
  if (lower.includes('should') || lower.includes('must') || lower.includes('need')) {
    return 'urgent';
  }
  return 'informative';
}

function extractKeyPoints(content: string): string[] {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
  return sentences.slice(0, 3).map(s => s.trim());
}

function generateHashtags(platform: Platform, content: string): string[] {
  const baseHashtags: Record<Platform, string[]> = {
    instagram: ['#viral', '#content', '#creator'],
    linkedin: ['#leadership', '#professional', '#growth'],
    twitter: ['#tech', '#news', '#update'],
    youtube: ['#video', '#content', '#viral'],
  };

  const words = content.toLowerCase().split(/\s+/).filter(w => w.length > 4);
  const topicTags = words.slice(0, 2).map(w => `#${w.replace(/[^a-z]/g, '')}`);

  return [...baseHashtags[platform], ...topicTags].slice(0, 10);
}

function createHook(platform: Platform, tone: string): string {
  const hooks: Record<Platform, Record<string, string>> = {
    instagram: {
      excited: 'POV: You just discovered this game-changing secret 🤯',
      curious: 'Wait until you see what happens next...',
      urgent: 'Stop scrolling! This changes everything.',
      informative: 'Here’s what nobody tells you about...',
    },
    linkedin: {
      excited: 'I just discovered something that will transform how we work.',
      curious: 'What if everything we knew about this was wrong?',
      urgent: 'This is your wake-up call.',
      informative: 'Let me share some insights that changed my perspective.',
    },
    twitter: {
      excited: 'This is HUGE 🧵',
      curious: 'A thread on something nobody is talking about...',
      urgent: 'Stop everything. Read this.',
      informative: 'Let me share something important 👇',
    },
    youtube: {
      excited: 'YOU NEED TO SEE THIS! 🔥',
      curious: 'What happened next shocked everyone...',
      urgent: 'Don’t click away! This is important.',
      informative: 'In this video, I’ll explain everything you need to know.',
    },
  };

  return hooks[platform][tone];
}

function rewriteForPlatform(content: string, platform: Platform, keyPoints: string[]): string {
  const style = platformStyles[platform];
  const point = keyPoints[0] || content;

  const templates: Record<Platform, (point: string, points: string[]) => string> = {
    instagram: (p, pts) => {
      return `✨ ${p}\n\n${pts.slice(1).map((pt, i) => `${i + 1}. ${pt}`).join('\n')}\n\n${style.cta}`;
    },
    linkedin: (p, pts) => {
      const bulletPoints = pts.map(pt => `• ${pt}`).join('\n');
      return `${p}\n\nHere's what I've learned:\n\n${bulletPoints}\n\n${style.cta}`;
    },
    twitter: (p, pts) => {
      return `${p}\n\n${pts.slice(1).join(' ').substring(0, 200)} ${style.cta}`;
    },
    youtube: (p, pts) => {
      return `${p}\n\n${pts.join('. ')}. ${style.cta}`;
    },
  };

  return templates[platform](point, keyPoints);
}

export async function repurposeContent(
  input: RepurposeContentInput
): Promise<RepurposeContentOutput> {
  const cacheKey = `repurpose:${input.platform}:${input.content.substring(0, 50)}`;
  
  const cached = cache.get<RepurposeContentOutput>('repurpose', input.platform, input.content);
  if (cached) {
    logger.info('Returning cached repurpose result');
    return cached;
  }

  logger.info('Repurposing content', { platform: input.platform, contentLength: input.content.length });

  const tone = analyzeTone(input.content);
  const keyPoints = extractKeyPoints(input.content);
  const hook = createHook(input.platform, tone);
  const caption = rewriteForPlatform(input.content, input.platform, keyPoints);
  const hashtags = generateHashtags(input.platform, input.content);

  const result: RepurposeContentOutput = {
    caption,
    hashtags,
    hook,
  };

  cache.set(result, 'repurpose', input.platform, input.content);
  
  logger.info('Content repurposed successfully', { platform: input.platform });
  
  return result;
}

export { RepurposeContentInput };

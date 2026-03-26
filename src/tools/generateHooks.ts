import { z } from 'zod';
import { cache } from '../utils/cache.js';
import { logger } from '../utils/logger.js';

const GenerateHooksInput = z.object({
  content: z.string().min(1),
});

type GenerateHooksInput = z.infer<typeof GenerateHooksInput>;

interface GenerateHooksOutput {
  hooks: string[];
}

type HookStyle = 'curiosity' | 'urgency' | 'shock' | 'pain' | 'result' | 'question';

const hookTemplates: Record<HookStyle, string[]> = {
  curiosity: [
    'What happened when I tried {topic}...',
    'The secret nobody tells you about {topic}...',
    'I spent years learning this about {topic}...',
    'This one thing changed how I see {topic}...',
    'What if {topic} is actually the answer?',
    'You\'re doing {topic} wrong. Here\'s why...',
    'The hidden truth about {topic}...',
    'Nobody is talking about {topic}. But they should...',
    'I asked 100 experts about {topic}. Here\'s what they said...',
    'The {topic} mistake everyone makes...',
  ],
  urgency: [
    'Stop what you\'re doing. Read this about {topic} now.',
    'This about {topic} expires in 24 hours...',
    'You have 24 hours to act on {topic}...',
    'Don\'t make this {topic} mistake before reading this...',
    'Final warning about {topic}...',
    'Time is running out on {topic}...',
    'This {topic} alert is for everyone...',
    'Critical: Everything about {topic} you need to know...',
    'Last chance to learn about {topic}...',
    'Urgent update on {topic} - act now!',
  ],
  shock: [
    'I can\'t believe nobody talks about {topic}...',
    'This about {topic} blew my mind...',
    'You\'ll never guess what I discovered about {topic}...',
    'Shocking truth about {topic} that changed everything...',
    'Mind-blown by what I learned about {topic}...',
    'Nobody prepared me for this {topic} reality...',
    'The {topic} industry doesn\'t want you to know...',
    'This changed everything about {topic} for me...',
    'I wish I knew this about {topic} sooner...',
    'The most underrated {topic} insight you\'ll read today...',
  ],
  pain: [
    'Stop struggling with {topic}. Here\'s the fix...',
    'Your {topic} problems end today...',
    'Finally! A solution to all your {topic} issues...',
    'Why {topic} keeps failing you (and how to fix it)...',
    'The {topic} frustration ends here...',
    'Tired of {topic} not working? Read this...',
    'Your {topic} pain points, solved...',
    'No more {topic} headaches. Here\'s why...',
    'The {topic} struggle is over...',
    'End your {topic} pain with this one trick...',
  ],
  result: [
    'I {action} and here\'s what happened...',
    'How I achieved {result} in {timeframe}...',
    'The exact steps to {result}...',
    'From {before} to {after} - my {topic} journey...',
    'How to get {result} without {pain}...',
    'The {topic} method that delivers {result}...',
    'I went from {before} to {after} with {topic}...',
    'Finally! A way to {result}...',
    'My {result} journey with {topic}...',
    'Here\'s how {topic} gave me {result}...',
  ],
  question: [
    'What if you could master {topic} in 30 days?',
    'Why do most people fail at {topic}?',
    'How well do you really understand {topic}?',
    'What\'s the one thing missing from your {topic} strategy?',
    'Are you making this {topic} mistake?',
    'Want to know the secret to {topic}?',
    'Have you tried everything with {topic}?',
    'What would happen if you optimized {topic}?',
    'Why is {topic} so hard for most people?',
    'Ready to transform your {topic} game?',
  ],
};

function extractTopic(content: string): string {
  const words = content.toLowerCase().split(/\s+/);
  const stopWords = ['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which', 'who', 'whom', 'whose'];
  const meaningful = words.filter(w => w.length > 4 && !stopWords.includes(w));
  return meaningful[0] || 'this';
}

function extractAction(content: string): string {
  const lower = content.toLowerCase();
  if (lower.includes('learn')) return 'learned';
  if (lower.includes('build')) return 'built';
  if (lower.includes('create')) return 'created';
  if (lower.includes('start')) return 'started';
  if (lower.includes('try')) return 'tried';
  if (lower.includes('implement')) return 'implemented';
  if (lower.includes('grow')) return 'grew';
  return 'did';
}

function extractResult(content: string): string {
  const lower = content.toLowerCase();
  if (lower.includes('success')) return 'success';
  if (lower.includes('growth')) return '10x growth';
  if (lower.includes('money')) return '$10k';
  if (lower.includes('save time')) return '10 hours back';
  if (lower.includes('productivity')) return '2x productivity';
  if (lower.includes('learn')) return 'mastery';
  return 'results';
}

function extractTimeframe(content: string): string {
  const lower = content.toLowerCase();
  if (lower.includes('week')) return 'a week';
  if (lower.includes('month')) return '30 days';
  if (lower.includes('year')) return 'a year';
  if (lower.includes('day')) return '24 hours';
  return '30 days';
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

function generateStyleHooks(style: HookStyle, topic: string, action: string, result: string, time: string): string[] {
  const templates = hookTemplates[style];
  
  return templates.map(template => {
    return template
      .replace('{topic}', topic)
      .replace('{action}', action)
      .replace('{result}', result)
      .replace('{timeframe}', time)
      .replace('{before}', 'novice')
      .replace('{after}', 'expert')
      .replace('{pain}', 'struggle');
  });
}

export async function generateHooks(
  input: GenerateHooksInput
): Promise<GenerateHooksOutput> {
  const cached = cache.get<GenerateHooksOutput>('hooks', input.content);
  if (cached) {
    logger.info('Returning cached hooks');
    return cached;
  }

  logger.info('Generating hooks', { contentLength: input.content.length });

  const topic = extractTopic(input.content);
  const action = extractAction(input.content);
  const result = extractResult(input.content);
  const time = extractTimeframe(input.content);

  const allHooks: string[] = [];
  const styles: HookStyle[] = ['curiosity', 'urgency', 'shock', 'pain', 'result', 'question'];
  
  for (const style of styles) {
    const hooks = generateStyleHooks(style, topic, action, result, time);
    allHooks.push(...hooks.slice(0, 2));
  }

  const validHooks = allHooks
    .filter(hook => countWords(hook) <= 12)
    .slice(0, 10);

  const resultOutput: GenerateHooksOutput = {
    hooks: validHooks,
  };

  cache.set(resultOutput, 'hooks', input.content);
  
  logger.info('Hooks generated', { count: validHooks.length });
  
  return resultOutput;
}

export { GenerateHooksInput };

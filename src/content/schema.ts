import { z } from 'zod';

const explanation = z.object({ simple: z.string().min(12), mechanism: z.string().min(12), engineering: z.string().min(12) });
const quiz = z.object({ question: z.string(), options: z.array(z.string()).min(2), answer: z.number().int().nonnegative(), explanation: z.string() }).refine(q => q.answer < q.options.length, 'Answer must exist');
export const lessonSchema = z.object({
  id: z.enum(['refrigerator', 'toilet', 'light-switch']), version: z.literal(1),
  title: z.string(), subtitle: z.string(), question: z.string(), category: z.string(), room: z.string(),
  duration: z.number().positive(), keywords: z.array(z.string()), principle: z.string(),
  status: z.enum(['draft', 'ready-for-review', 'published']), reviewed: z.string(), reviewStatus: z.string(),
  steps: z.array(z.object({ title: z.string(), focus: z.string(), caption: z.string(), explanation })).length(8),
  components: z.array(z.object({ id: z.string(), name: z.string(), description: z.string() })),
  prediction: quiz, quiz: z.array(quiz).min(2),
  sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1),
  assumptions: z.array(z.string()).min(1), safety: z.string(),
  related: z.array(z.enum(['refrigerator', 'toilet', 'light-switch'])),
});
export type Lesson = z.infer<typeof lessonSchema>;

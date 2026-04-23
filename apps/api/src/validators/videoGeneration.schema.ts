import { z } from 'zod';

export const generateVideoSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title must be less than 200 characters'),
  prompt: z.string().min(10, 'Prompt must be at least 10 characters').max(500, 'Prompt must be less than 500 characters'),
  duration: z.number().int().min(5, 'Duration must be at least 5 seconds').max(180, 'Duration must be less than 3 minutes'),
  style: z.enum(['cinematic', 'casual', 'professional'], {
    errorMap: () => ({ message: 'Style must be cinematic, casual, or professional' }),
  }),
  music: z.boolean().default(false),
  subtitles: z.boolean().default(false),
});

export type GenerateVideoRequest = z.infer<typeof generateVideoSchema>;

export const validateGenerateVideoRequest = (data: unknown) => {
  try {
    const validated = generateVideoSchema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error.errors };
    }
    return { success: false, errors: [{ message: String(error) }] };
  }
};

/**
 * Client-side Zod schema for the task form. Mirrors the backend rules so users
 * get instant feedback and the two validation layers stay in agreement.
 */
import { z } from 'zod';

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(180, 'Title must be at most 180 characters'),
  description: z.string().trim().max(5000, 'Description is too long').optional(),
  status: z.enum(['pending', 'in_progress', 'completed']),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z.string().optional(),
  // Empty string = unassigned; otherwise a positive user id.
  assignedTo: z.string().optional(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

/** Flatten Zod issues into a `{ field: message }` map for the form UI. */
export function collectErrors(error: z.ZodError): Record<string, string> {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    acc[issue.path.join('.')] = issue.message;
    return acc;
  }, {});
}

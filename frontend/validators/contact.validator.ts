import { z } from "zod";

export const contactMessageFormSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(20, "Message must be at least 20 characters").max(4000),
  website: z.string().max(200).optional(),
}).strict();

export type ContactMessageFormValues = z.infer<typeof contactMessageFormSchema>;

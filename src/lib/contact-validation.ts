import { z } from "zod";

export const CONTACT_FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 160,
  subjectMin: 3,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
} as const;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(CONTACT_FIELD_LIMITS.nameMin, "Please enter your name (at least 2 characters).")
    .max(CONTACT_FIELD_LIMITS.nameMax, `Name must be at most ${CONTACT_FIELD_LIMITS.nameMax} characters.`),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(CONTACT_FIELD_LIMITS.emailMax, `Email must be at most ${CONTACT_FIELD_LIMITS.emailMax} characters.`),
  subject: z
    .string()
    .trim()
    .min(CONTACT_FIELD_LIMITS.subjectMin, "Please enter a subject (at least 3 characters).")
    .max(
      CONTACT_FIELD_LIMITS.subjectMax,
      `Subject must be at most ${CONTACT_FIELD_LIMITS.subjectMax} characters.`,
    ),
  message: z
    .string()
    .trim()
    .min(CONTACT_FIELD_LIMITS.messageMin, "Please include a bit more detail (at least 10 characters).")
    .max(
      CONTACT_FIELD_LIMITS.messageMax,
      `Message must be at most ${CONTACT_FIELD_LIMITS.messageMax} characters.`,
    ),
  website: z.string().max(200).optional().default(""),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

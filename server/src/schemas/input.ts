import { z } from 'zod';
export const email = z.string().trim().toLowerCase().max(254).email();
export const password = z.string().min(12).max(128);
export const login = z.object({ email, password });
const field = z.string().trim().min(1).max(200);
export const schemas = {
  products: z.object({
    photo_url: z
      .string()
      .max(700000)
      .regex(/^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/)
      .optional(),
    name: field,
    category: field,
    description: z.string().max(5000),
    price: z.number().nonnegative()
  }),
  users: z.object({
    first_name: field,
    last_name: field,
    email,
    phone: z.string().max(60),
    role: field,
    status: field
  })
};

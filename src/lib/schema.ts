import { z } from 'zod';

export const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export const RegisterSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
});

export const ProductSchema = z.object({
    title: z.string().min(3),
    price: z.number().nonnegative(),
    oldPrice: z.number().nonnegative().optional(),
    image: z.string().min(1),
    category: z.string().min(1),
    subcategory: z.string().min(1),
    brand: z.string().min(1),
    stock: z.number().int().nonnegative().default(0),
    images: z.array(z.string()).default([]),
    description: z.string().default(''),
});

import {z} from 'zod';

const schema = z.object({
    PORT: z.coerce.number().default(4000),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is missing'),
});

const runtimeEnv = (globalThis as typeof globalThis & {
    process?: {env?: Record<string, string | undefined>};
}).process?.env ?? {};

export const env = schema.parse(runtimeEnv)
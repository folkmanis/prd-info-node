import { z } from 'zod';

export const COUNTER_TYPES = z.enum(['lastInvoiceId', 'lastJobId']);
export type CounterType = z.infer<typeof COUNTER_TYPES>;

export const CounterSchema = z.object({
  counter: COUNTER_TYPES,
  lastId: z.number(),
});

export type Counter = z.infer<typeof CounterSchema>;

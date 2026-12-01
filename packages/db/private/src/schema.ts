import { pgSchema, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const privateSchema = pgSchema('private');

export const privateNotes = privateSchema.table('private_notes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  cryptId: uuid('crypt_id').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

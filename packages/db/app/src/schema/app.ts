import { pgSchema, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

export const appSchema = pgSchema('app');

export const usersProfile = appSchema.table('users_profile', {
  userId: text('user_id').primaryKey(),
  displayName: text('display_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const works = appSchema.table('works', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  kind: text('kind', { enum: ['book'] }).notNull().default('book'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const crypts = appSchema.table(
  'crypts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    workId: uuid('work_id')
      .notNull()
      .references(() => works.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique().on(t.userId, t.workId)],
);

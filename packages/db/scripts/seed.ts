import { appDb, authUser, crypts, usersProfile, works } from '../app/src/index';

const USER_ID = 'seed-user-1';
const WORK_ID = '00000000-0000-4000-8000-000000000001';
const CRYPT_ID = '00000000-0000-4000-8000-000000000002';

// Auth and the shared works catalogue have no per-user RLS.
await appDb.db
  .insert(authUser)
  .values({ id: USER_ID, name: 'Seed Reader', email: 'seed.reader@example.com', emailVerified: true })
  .onConflictDoNothing();
await appDb.db
  .insert(works)
  .values({ id: WORK_ID, title: 'East of Eden', author: 'John Steinbeck', kind: 'book' })
  .onConflictDoNothing();

await appDb.withUser(USER_ID, async (tx) => {
  await tx
    .insert(usersProfile)
    .values({ userId: USER_ID, displayName: 'Seed Reader' })
    .onConflictDoNothing();
  await tx.insert(crypts).values({ id: CRYPT_ID, userId: USER_ID, workId: WORK_ID }).onConflictDoNothing();
});

console.log('seeded 1 user, 1 work (East of Eden), 1 crypt');
await appDb.close();

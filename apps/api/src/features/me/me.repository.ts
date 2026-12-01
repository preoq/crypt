import { eq } from 'drizzle-orm';
import type { Db } from '../../core/db';
import { authUser } from '../auth/auth.schema';

export interface User {
  id: string;
  name: string;
  email: string;
}

/** Routes depend on this interface; tests pass an in-memory fake, production passes the Drizzle one. */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
}

export function createUserRepository(db: Db): UserRepository {
  return {
    async findById(id) {
      const [row] = await db
        .select({ id: authUser.id, name: authUser.name, email: authUser.email })
        .from(authUser)
        .where(eq(authUser.id, id))
        .limit(1);
      return row ?? null;
    },
  };
}

import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { roles, users } from './schema.ts';

const INITIAL_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

export async function ensureRoleId(roleName: 'user' | 'admin'): Promise<number | null> {
  try {
    const existing = await db
      .select()
      .from(roles)
      .where(eq(roles.name, roleName))
      .limit(1);
    if (existing[0]) return existing[0].id;

    const inserted = await db
      .insert(roles)
      .values({
        name: roleName,
        description:
          roleName === 'admin'
            ? 'Full access to manage medical content, users, and analytics.'
            : 'Standard HealthLens member with saved items and history.',
      })
      .onConflictDoNothing()
      .returning();

    if (inserted[0]) return inserted[0].id;

    const retry = await db
      .select()
      .from(roles)
      .where(eq(roles.name, roleName))
      .limit(1);
    return retry[0]?.id ?? null;
  } catch (error) {
    console.error('Failed to ensure role:', error);
    throw new Error('Could not resolve user role. Please try again.', { cause: error });
  }
}

export async function getOrCreateFirebaseUser(
  uid: string,
  email: string,
  name?: string | null,
  avatarUrl?: string | null
) {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const displayName = (name && name.trim()) || normalizedEmail.split('@')[0] || 'HealthLens Member';

    const existingByUid = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existingByUid[0]) {
      const updated = await db
        .update(users)
        .set({
          email: normalizedEmail,
          name: existingByUid[0].name || displayName,
          avatarUrl: avatarUrl ?? existingByUid[0].avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingByUid[0].id))
        .returning();
      return updated[0];
    }

    const existingByEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existingByEmail[0]) {
      const updated = await db
        .update(users)
        .set({
          uid,
          // Google has proved who owns this email. A password set earlier may belong to someone else.
          passwordHash: null,
          avatarUrl: avatarUrl ?? existingByEmail[0].avatarUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingByEmail[0].id))
        .returning();
      return updated[0];
    }

    const isDefaultAdmin = Boolean(INITIAL_ADMIN_EMAIL) && normalizedEmail === INITIAL_ADMIN_EMAIL;
    const assignedRole: 'admin' | 'user' = isDefaultAdmin ? 'admin' : 'user';
    const roleId = await ensureRoleId(assignedRole);

    const inserted = await db
      .insert(users)
      .values({
        uid,
        name: displayName,
        email: normalizedEmail,
        role: assignedRole,
        roleId,
        avatarUrl: avatarUrl ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          avatarUrl: avatarUrl ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateFirebaseUser:', error);
    throw new Error('Unable to synchronize user account. Please try again.', { cause: error });
  }
}

export async function getUserById(id: number) {
  try {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getUserById:', error);
    throw new Error('Unable to load user profile. Please try again.', { cause: error });
  }
}

export async function getUserByEmail(email: string) {
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    return result[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getUserByEmail:', error);
    throw new Error('Unable to look up account. Please try again.', { cause: error });
  }
}

/** Makes an existing account an admin. Returns false if nobody has signed up with that email yet. */
export async function promoteToAdmin(email: string): Promise<boolean> {
  const user = await getUserByEmail(email);
  if (!user) return false;
  if (user.role !== 'admin') {
    await db.update(users).set({ role: 'admin', roleId: await ensureRoleId('admin'), updatedAt: new Date() }).where(eq(users.id, user.id));
  }
  return true;
}

export type Role = 'admin' | 'student';

export interface CurrentUser {
  userId: string;
  role: Role;
}

const PRESET_USERS: Record<string, Role> = {
  admin: 'admin',
  alice: 'student',
  bob: 'student',
  carol: 'student',
};

export function findUser(userId: unknown): CurrentUser | null {
  if (typeof userId !== 'string') return null;
  const role = PRESET_USERS[userId];
  return role ? { userId, role } : null;
}

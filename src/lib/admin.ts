import "server-only";
import { prisma } from "@/lib/db";
import { isAdminEmail, type SessionPayload } from "@/lib/session";

/**
 * True bila sesi ini admin: super-admin (email di ADMIN_EMAIL) ATAU admin
 * tambahan (flag isAdmin di database). Dipakai untuk semua gerbang /admin.
 */
export async function isAdminSession(
  session: SessionPayload | null | undefined,
): Promise<boolean> {
  if (!session) return false;
  if (isAdminEmail(session.email)) return true; // super-admin
  const u = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { isAdmin: true },
  });
  return Boolean(u?.isAdmin);
}

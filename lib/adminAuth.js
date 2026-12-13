import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";

// NOTE: this is a simple shared-password gate suitable for a solo operator.
// It stores the password itself in an httpOnly cookie and compares on each
// request. For anything beyond one admin user, replace this with real auth
// (e.g. NextAuth, Clerk, or a hashed session token in the database) — see
// README "Hardening for production".
export function isAdminAuthed() {
  const cookieStore = cookies();
  const session = cookieStore.get(COOKIE_NAME);
  return Boolean(session && session.value === process.env.ADMIN_PASSWORD);
}

export function setAdminSession(password) {
  cookies().set(COOKIE_NAME, password, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours
  });
}

export function clearAdminSession() {
  cookies().delete(COOKIE_NAME);
}

"use server";

import { prisma } from "@/lib/prisma";
import { setAdminSession, clearAdminSession, isAdminAuthed } from "@/lib/adminAuth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function login(formData) {
  const password = formData.get("password");
  if (password === process.env.ADMIN_PASSWORD) {
    setAdminSession(password);
  }
  revalidatePath("/admin");
}

export async function logout() {
  clearAdminSession();
  revalidatePath("/admin");
}

function assertAuthed() {
  if (!isAdminAuthed()) {
    throw new Error("Not authorized");
  }
}

export async function approveProvider(id) {
  assertAuthed();
  await prisma.provider.update({ where: { id }, data: { status: "ACTIVE" } });
  revalidatePath("/admin");
}

export async function rejectProvider(id) {
  assertAuthed();
  await prisma.provider.update({ where: { id }, data: { status: "REJECTED" } });
  revalidatePath("/admin");
}

export async function expireProvider(id) {
  assertAuthed();
  await prisma.provider.update({ where: { id }, data: { status: "EXPIRED" } });
  revalidatePath("/admin");
}

import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSession } from "./session";

export const getCurrentUser = cache(async () => {
  return getSession();
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");
  return user;
}

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "builder";

/**
 * Builder writes files into the project, so it only exists on the dev server.
 * A deployed site answers 404 for it.
 */
export const builderEnabled = process.env.NODE_ENV === "development";

export const hasPassword = () => Boolean(process.env.BUILDER_PASSWORD);

const sign = (password: string) =>
  createHmac("sha256", password).update("builder-session").digest();

const session = () => sign(process.env.BUILDER_PASSWORD ?? "");

export async function isLoggedIn() {
  if (!builderEnabled || !hasPassword()) return false;
  const given = Buffer.from((await cookies()).get(COOKIE)?.value ?? "", "hex");
  const wanted = session();
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export async function logIn(password: string) {
  if (!builderEnabled || !hasPassword()) return false;
  if (!timingSafeEqual(sign(password), session())) {
    // Slows down guessing from other devices on the network.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return false;
  }
  (await cookies()).set(COOKIE, session().toString("hex"), {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return true;
}

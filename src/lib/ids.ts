import { randomBytes } from "node:crypto";

export function createId(prefix = "p") {
  return `${prefix}_${randomBytes(6).toString("hex")}`;
}

export function createEditKey() {
  return randomBytes(18).toString("base64url");
}

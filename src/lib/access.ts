import type { Portfolio } from "./types";

export function canEdit(portfolio: Portfolio, editKey: string | null | undefined) {
  return Boolean(editKey) && portfolio.editKey === editKey;
}

export function canViewPublic(portfolio: Portfolio) {
  return portfolio.published && portfolio.visibility === "public";
}

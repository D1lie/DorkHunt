const NEW_FOR_DAYS = 30

/** True for dorks a scheduled update found in the last month. */
export function isNew(added: string | undefined, now = Date.now()): boolean {
  return added !== undefined && now - Date.parse(added) < NEW_FOR_DAYS * 86_400_000
}

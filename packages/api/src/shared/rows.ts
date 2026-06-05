export function requireRow<T>(row: T | undefined, message = "database did not return a row"): T {
  if (!row) {
    throw new Error(message);
  }

  return row;
}

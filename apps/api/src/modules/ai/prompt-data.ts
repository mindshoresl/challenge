/**
 * The data that goes inside a delimited block of a prompt. It comes from outside (NASA or the
 * person), so `<` is escaped: a text cannot close the delimiter.
 */
export function toPromptData(value: unknown): string {
  return JSON.stringify(value, null, 2).replaceAll('<', '\\u003c');
}

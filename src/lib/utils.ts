type ClassValue = string | false | null | undefined;

/** Minimal cn (no clsx/tailwind-merge in this project): join truthy classes. */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(' ');
}

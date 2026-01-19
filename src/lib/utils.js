import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/**
 * Formats a student ID from backend format to display format.
 * Backend: {YEAR}{SEQUENCE}MN0 (e.g., "202600001MN0")
 * Display: {YEAR}-{SEQUENCE}-MN-0 (e.g., "2026-00001-MN-0")
 * @param {string} studentId
 * @returns {string}
 */
export function formatStudentId(studentId) {
  if (!studentId || typeof studentId !== "string") return studentId;

  // Already formatted for display
  if (/^\d{4}-\d{5}-MN-0$/.test(studentId)) {
    return studentId;
  }

  // Backend format: 9 digits + "MN0" (total length 12)
  if (!/^\d{9}MN0$/.test(studentId)) {
    return studentId;
  }

  const year = studentId.substring(0, 4);
  const sequence = studentId.substring(4, 9);
  const suffix = studentId.substring(9, 12); // "MN0"

  return `${year}-${sequence}-${suffix.substring(0, 2)}-${suffix.charAt(2)}`;
}


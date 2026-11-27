import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cx(...args) {
  return twMerge(clsx(...args));
}

export function formatCurrency(value) {
  return `GH₵ ${Number(value).toLocaleString()}`;
}

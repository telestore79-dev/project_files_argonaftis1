import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getStatusBadgeColor(status: string) {
  switch(status) {
    case "confirmed": return "success";
    case "pending": return "warning";
    case "cancelled": return "destructive";
    default: return "default";
  }
}

export function getPaymentStatusBadgeColor(status?: string) {
  switch(status) {
    case "paid": return "success";
    case "reserved": return "warning";
    default: return "default";
  }
}

import type { AppError } from "@/types/error";
import { mapSupabaseError } from "./supabaseErrors";

const DEFAULT_MESSAGE = "Something went wrong";

export const toAppError = (error: unknown, fallback = DEFAULT_MESSAGE): AppError => {
  if (error instanceof Error) {
    const withMeta = error as Error & { code?: string; status?: number };
    // If it has a Postgres/Supabase code, apply friendly mapping
    if (withMeta.code) {
      const friendlyMessage = mapSupabaseError(error, error.message || fallback);
      return {
        name: error.name || "Error",
        message: friendlyMessage,
        code: withMeta.code,
        status: withMeta.status,
        cause: error.cause,
      };
    }
    return {
      name: error.name || "Error",
      message: error.message || fallback,
      code: withMeta.code,
      status: withMeta.status,
      cause: error.cause,
    };
  }

  if (typeof error === "string") {
    return {
      name: "Error",
      message: error || fallback,
      cause: error,
    };
  }

  if (error && typeof error === "object") {
    const value = error as { message?: string; code?: string; status?: number };
    // Supabase errors are plain objects with a `code` field
    const friendlyMessage = value.code
      ? mapSupabaseError(error, value.message || fallback)
      : (value.message || fallback);
    return {
      name: "Error",
      message: friendlyMessage,
      code: value.code,
      status: value.status,
      cause: error,
    };
  }

  return {
    name: "Error",
    message: fallback,
    cause: error,
  };
};

export const getErrorMessage = (error: unknown, fallback = DEFAULT_MESSAGE): string =>
  toAppError(error, fallback).message;


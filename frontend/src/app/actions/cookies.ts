"use server";

import { cookies } from "next/headers";

interface CookieOptions {
  expires?: Date;
  httpOnly?: boolean;
  maxAge?: number;
  path?: string;
  sameSite?: "strict" | "lax" | "none";
  secure?: boolean;
}

export async function getServerCookie(
  name: string
): Promise<string | undefined> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(name);
  const decodedValue = cookie?.value
    ? decodeURIComponent(cookie.value)
    : undefined;
  return decodedValue;
}

export async function setServerCookie(
  name: string,
  value: string,
  options?: CookieOptions
): Promise<void> {
  const encodedValue = encodeURIComponent(value);
  (await cookies()).set(name, encodedValue, options);
}

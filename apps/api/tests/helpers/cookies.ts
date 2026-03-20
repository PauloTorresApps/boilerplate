export function readCookie(setCookieHeaders: string[] | undefined, cookieName: string): string | null {
  if (!setCookieHeaders) {
    return null;
  }

  for (const header of setCookieHeaders) {
    if (!header.startsWith(`${cookieName}=`)) {
      continue;
    }

    const token = header.split(";")[0]?.split("=")[1];
    return token || null;
  }

  return null;
}

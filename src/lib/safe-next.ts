/** Only same-site paths, so a crafted link can't send someone to another site after login. */
export const safeNext = (n: string | null | undefined) => (n && /^\/(?!\/)[\w\-/]*$/.test(n) ? n : "/dashboard");

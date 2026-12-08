// Compare the public endpoint only. The result is safe to include in deployment logs.
export function tourDatabaseTarget(publicUrl: string | undefined) {
  if (!publicUrl) return "sin configurar";
  return URL.canParse(publicUrl) &&
    new URL(publicUrl).origin === "https://abtyrbqlqbsastmridzp.supabase.co"
    ? "coincide"
    : "diferente";
}

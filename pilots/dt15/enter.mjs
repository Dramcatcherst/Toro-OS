// Pilot only. No routes, shared storage, legacy cookies or account creation.
const project = 'https://abtyrbqlqbsastmridzp.supabase.co'

export async function enter({ createClient, publicKey, request = fetch }) {
  if (globalThis.location?.origin !== 'https://toro.dreamcatcherhotel.com')
    return { state: 'wrong_origin' }
  const client = createClient(project, publicKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false,
      experimental: { passkey: true } }
  })
  let accepted = false
  try {
    const { data, error } = await client.auth.signInWithPasskey()
    const token = data?.session?.access_token
    if (error || !token) return { state: 'sign_in' }
    const response = await request(project + '/functions/v1/toro-access-v1', {
      method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + token, apikey: publicKey }
    })
    const result = await response.json()
    if (response.status !== 200 || result?.state !== 'verified')
      return { state: 'denied' }
    accepted = true
    return { state: 'verified', client }
  } catch {
    return { state: 'unavailable' }
  } finally {
    if (!accepted) {
      try { await client.auth.signOut({ scope: 'local' }) } catch {
        // Discard this isolated client even if remote revocation fails.
      }
    }
  }
}

// Pilot only. No route, stored session, legacy cookie, automatic account or factor creation.
const project = 'https://abtyrbqlqbsastmridzp.supabase.co'
const portalOrigin = 'https://toro.dreamcatcherhotel.com'
// Proposed callback: must exist and be allowlisted before any real request.
// The token_hash callback requires the corresponding Auth email template.
const pilotCallback = portalOrigin + '/ingreso-piloto/confirm'
const validCode = value => typeof value === 'string' && /^\d{6}$/.test(value)

export function createEmailAccess({ createClient, publicKey, request = fetch } = {}) {
  if (globalThis.location?.origin !== portalOrigin) return { state: 'wrong_origin' }
  if (typeof createClient !== 'function' || !publicKey) return { state: 'unavailable' }

  let client
  try {
    client = createClient(project, publicKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'pkce' }
    })
  } catch { return { state: 'unavailable' } }

  let phase = 'ready', pendingEmail = null, factorIds = [], busy = false, cancelled = false
  const result = state => ({ state })
  const discard = async state => {
    if (phase === 'closed') return result(state)
    phase = 'closed'
    pendingEmail = null
    factorIds = []
    try { await client.auth.signOut({ scope: 'local' }) } catch {
      // The isolated client is never returned on failure, even if sign-out fails.
    }
    return result(state)
  }
  const run = async operation => {
    if (busy) return result('busy')
    if (phase === 'closed' || phase === 'verified') return result('closed')
    if (globalThis.location?.origin !== portalOrigin) return discard('wrong_origin')
    busy = true
    try {
      const outcome = await operation()
      return cancelled ? await discard('cancelled') : outcome
    } catch {
      return discard(cancelled ? 'cancelled' : 'unavailable')
    } finally { busy = false }
  }

  const afterEmail = async verification => {
    pendingEmail = null
    if (verification.error || !verification.data?.session?.access_token) return discard('sign_in')
    // Existing factors only; onboarding and recovery require their own verified flow.
    const factors = await client.auth.mfa.listFactors()
    if (factors.error || !Array.isArray(factors.data?.totp)) return discard('unavailable')
    factorIds = [...new Set(factors.data.totp
      .filter(f => f?.status === 'verified' && typeof f.id === 'string' && f.id)
      .map(f => f.id))]
    if (!factorIds.length) return discard('second_factor_setup_required')
    phase = 'totp_pending'
    return { state: 'second_factor_required', factorIds: [...factorIds] }
  }

  return {
    state: 'ready',
    // Explicit user action only. No automatic send, sign-up or resend.
    requestEmail: email => run(async () => {
      if (phase !== 'ready') return result('invalid_state')
      if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return result('invalid_email')
      pendingEmail = email.trim()
      phase = 'email_pending'
      try {
        await client.auth.signInWithOtp({
          email: pendingEmail,
          options: { shouldCreateUser: false, emailRedirectTo: pilotCallback }
        })
      } catch {
        // Same public response for unavailable or unknown accounts; no account enumeration.
      }
      return result('check_email')
    }),
    confirmEmailOtp: token => run(async () => {
      if (phase !== 'email_pending' || !pendingEmail) return result('invalid_state')
      if (!validCode(token)) return result('invalid_code')
      return afterEmail(await client.auth.verifyOtp({ email: pendingEmail, token, type: 'email' }))
    }),
    // Only a token hash from the proposed trusted callback; no session import or URL parsing.
    confirmMagicLink: tokenHash => run(async () => {
      if (!['ready','email_pending'].includes(phase)) return result('invalid_state')
      if (typeof tokenHash !== 'string' || !/^[A-Za-z0-9_-]{16,512}$/.test(tokenHash)) return result('invalid_link')
      return afterEmail(await client.auth.verifyOtp({ token_hash: tokenHash, type: 'email' }))
    }),
    verifyTotp: (factorId, code) => run(async () => {
      if (phase !== 'totp_pending') return result('invalid_state')
      if (!factorIds.includes(factorId) || !validCode(code)) return result('invalid_factor_or_code')
      const verified = await client.auth.mfa.challengeAndVerify({ factorId, code })
      if (verified.error) return discard('second_factor_failed')
      const level = await client.auth.mfa.getAuthenticatorAssuranceLevel()
      if (level.error || level.data?.currentLevel !== 'aal2') return discard('second_factor_failed')
      // Read the updated SDK session only for transport, not as authorization.
      const current = await client.auth.getSession()
      const token = current.data?.session?.access_token
      if (current.error || !token) return discard('sign_in')
      if (cancelled) return discard('cancelled')
      const response = await request(project + '/functions/v1/toro-access-v1', {
        method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store',
        signal: AbortSignal.timeout(10000),
        headers: { Authorization: 'Bearer ' + token, apikey: publicKey }
      })
      const verdict = await response.json()
      if (response.status !== 200 || verdict?.state !== 'verified') return discard('denied')
      phase = 'verified'
      factorIds = []
      return { state: 'verified', client }
    }),
    cancel: async () => {
      cancelled = true
      if (busy) return result('cancelling')
      if (phase === 'closed') return result('closed')
      return discard('cancelled')
    }
  }
}

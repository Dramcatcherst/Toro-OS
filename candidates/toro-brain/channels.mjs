// Server-side bridge. Channel authentication is injected by the host, never by the client.
export function createChannelBridge({consult, authenticators}) {
 const channels = new Set(['portal','whatsapp','chrome']);
 return async ({channel, session, query} = {}) => {
  if (!channels.has(channel) || typeof authenticators[channel] !== 'function') return {status:'denied'};
  if (typeof query !== 'string' || !query.trim() || query.length > 5200) return {status:'invalid'};
  try {
   const verified = await authenticators[channel](session);
   if (!verified || verified.channel !== channel || !verified.session) return {status:'denied'};
   return await consult({query,session:verified.session});
  } catch { return {status:'unavailable'}; }
 };
}

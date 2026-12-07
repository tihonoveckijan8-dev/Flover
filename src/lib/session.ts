import {cookies} from 'next/headers';
import {randomBytes} from 'node:crypto';
export const SESSION_COOKIE_NAME='florea_sid';
export async function getSessionId(){const s=(await cookies()).get(SESSION_COOKIE_NAME)?.value;return s&&/^[a-f0-9]{32}$/.test(s)?s:null}
export async function getOrCreateSessionId(){const existing=await getSessionId();return {sessionId:existing??randomBytes(16).toString('hex'),isNew:!existing}}
export function attachSessionCookie(response:Response,sessionId:string){response.headers.append('Set-Cookie',`${SESSION_COOKIE_NAME}=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${process.env.NODE_ENV==='production'?'; Secure':''}`);response.headers.set('Cache-Control','private, no-store');return response}

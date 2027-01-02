import { createAuthClient } from 'better-auth/react'
import { anonymousClient } from 'better-auth/client/plugins'

/** Talks to Better Auth at /api/auth/* on the same origin. The anonymous
 *  plugin gives a temporary account so owners can build before signing up. */
export const authClient = createAuthClient({ basePath: '/api/auth', plugins: [anonymousClient()] })

export const { useSession, signIn, signUp, signOut } = authClient

/** True while the owner is on a temporary account (hasn't signed up yet). */
export function useIsTemporary(): boolean {
  const { data } = useSession()
  return Boolean((data?.user as { isAnonymous?: boolean | null } | undefined)?.isAnonymous)
}

/** Resolves once a temporary account exists when one is being created, so API
 *  calls made right away (the new-guide form opens instantly) wait for it. */
let ready: Promise<unknown> = Promise.resolve()
export const authReady = () => ready
export function startTemporary(): Promise<boolean> {
  const p = signIn.anonymous().then(({ error }) => !error).catch(() => false)
  ready = p
  return p
}

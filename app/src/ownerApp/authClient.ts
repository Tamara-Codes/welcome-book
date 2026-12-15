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

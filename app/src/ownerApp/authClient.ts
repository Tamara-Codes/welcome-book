import { createAuthClient } from 'better-auth/react'

/** Talks to Better Auth at /api/auth/* on the same origin. */
export const authClient = createAuthClient({ basePath: '/api/auth' })

export const { useSession, signIn, signUp, signOut } = authClient

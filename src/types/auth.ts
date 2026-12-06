import type { z } from 'zod'

import type { forgotPasswordSchema, loginSchema, registerSchema } from '@/schemas/auth'
import type { TAB_MAP } from '@/constants/auth'

export type TLoginSchema = z.output<typeof loginSchema>
export type TRegisterSchema = z.output<typeof registerSchema>
export type TForgotPasswordSchema = z.output<typeof forgotPasswordSchema>
export type TTabSlug = (typeof TAB_MAP)[number]

export type IJwtPayload = {
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier': string
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name': string
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': string
  orgId: string
  orgType: string
  exp: number
}

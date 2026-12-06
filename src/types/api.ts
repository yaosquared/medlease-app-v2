export type TApiErrorResponse = {
  success: boolean
  errorMessage?: string
  validationErrors?: {
    field: string
    messages: string[]
  }[]
}
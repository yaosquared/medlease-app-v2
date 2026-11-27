export type TApiErrorResponse = {
  success: boolean
  errorMessage: string
  errors?: {
    field: string
    messages: string[]
  }[]
}
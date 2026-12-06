import type { TApiErrorResponse } from "@/types/api"
import type { AxiosError } from "axios"

export const getApiErrorMessages = (error: unknown): string[] => {
  const err = error as AxiosError<TApiErrorResponse>
  const data = err?.response?.data

  if (!data) {
    return ['Something went wrong.']
  }

  if (data.validationErrors?.length) {
    return data.validationErrors.flatMap(e => e.messages)
  }

  return [data.errorMessage ?? 'Something went wrong.']
}
<script setup lang="ts">
import { useMutation } from '@pinia/colada'
import { computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import type { AxiosError } from 'axios'
import type { FormSubmitEvent } from '@nuxt/ui'

import { forgotPassword } from '@/apis/auth'
import { getApiErrorMessages } from '@/utils/errors'
import { forgotPasswordSchema } from '@/schemas/auth'
import type { TForgotPasswordSchema } from '@/types/auth'
import type { TApiErrorResponse } from '@/types/api'

const toast = useToast()
const router = useRouter()

const emit = defineEmits<{
  back: []
}>()

const state = reactive({
  email: '',
})

const { mutate, isLoading, error } = useMutation({
  mutation: (data: TForgotPasswordSchema) => forgotPassword (data),
  onSuccess(data) {
    toast.add({ title: 'Password reset request submitted.', description: data.message, color: 'success' })
    router.push('/login')
  },
  onError(err: AxiosError<TApiErrorResponse>) {
    toast.add({
      title: 'Password reset failed',
      description: err?.response?.data?.errorMessage ?? 'Something went wrong. Please try again.',
      color: 'error',
    })
  },
})

const onSubmit = (payload: FormSubmitEvent<TForgotPasswordSchema>) => {
  mutate(payload.data)
}

const errorMessage = computed(() => (error.value ? getApiErrorMessages(error.value) : null))
</script>

<template>
    <UForm :schema="forgotPasswordSchema" :state="state" @submit="onSubmit">
    <div class="flex flex-col items-center gap-2 mb-6">
      <UIcon name="i-lucide-user-plus" class="size-8" />
      <div class="text-center">
        <p class="font-semibold text-lg">Reset your password</p>
        <p class="text-sm text-muted">Enter your email address and we'll send you a link to reset your password.</p>
      </div>
    </div>
    <UFormField label="Email" name="email">
        <UInput
            v-model="state.email"
            type="email"
            placeholder="juan@example.com"
            class="w-full"
            :ui="{ base: 'text-sm' }"
        />
    </UFormField>
    <div class="mt-4">
      <ApiErrorAlert :messages="errorMessage" />
    </div>
    <div class="mt-4">
      <UButton type="submit" block class="cursor-pointer">
        {{
            isLoading ? 'Sending reset link...' : 'Send Reset Link'
        }}
      </UButton>
      <UButton
        variant="ghost"
        block
        class="cursor-pointer mt-2"
        @click="emit('back')"
      >
        Back to Login
      </UButton>
    </div>
  </UForm>
</template>
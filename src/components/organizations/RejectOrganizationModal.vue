<script setup lang="ts">
import { useMutation, useQueryCache } from '@pinia/colada'
import { reactive, ref } from 'vue'
import type { AxiosError } from 'axios'

import { rejectOrganization } from '@/apis/organizations'
import type { TApiErrorResponse } from '@/types/api'
import type { TRejectOrganizationSchema } from '@/schemas/organization'

const open = defineModel<boolean>('open')

const props = defineProps<{
  id: string
}>()

const toast = useToast()
const queryCache = useQueryCache()

const rejectionReasons = ref([
  { label: 'Invalid business registration documents', value: 'invalid_documents' },
  { label: 'Duplicate organization registration', value: 'duplicate_registration' },
  { label: 'Unable to verify organization details', value: 'verification_failed' },
  { label: 'Organization does not meet eligibility requirements', value: 'not_eligible' },
  { label: 'Suspicious or fraudulent submission', value: 'fraudulent_submission' },
])

const state = reactive({
  reason: '',
})

const { mutate, isLoading: isRejecting } = useMutation({
  mutation: (data : TRejectOrganizationSchema) => rejectOrganization(props.id, data),
  onSuccess: () => {
    open.value = false

    toast.add({
      title: 'Organization rejected',
      color: 'success',
    })
  },
  onError: (err: AxiosError<TApiErrorResponse>) => {
    toast.add({
      title: 'Rejection failed',
      description:
        err?.response?.data?.errorMessage ?? 'Something went wrong.',
      color: 'error',
    })
  },
  onSettled: () => {
    queryCache.invalidateQueries({
      key: ['organization'],
    })
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    title="Reject Organization"
  >
    <template #body>
      <UForm
        :state="state"
        class="flex flex-col gap-4"
      >
        <UFormField label="Rejection Reason" name="reason">
          <USelect
            v-model="state.reason"
            :items="rejectionReasons"
            placeholder="Select reason"
            class="w-full"
            :ui="{ base: 'text-sm' }"
          />
        </UFormField>
        <div class="flex justify-end gap-2">
          <UButton
            color="error"
            :loading="isRejecting"
            @click="mutate({ reason: state.reason })"
          >
            Reject
          </UButton>
        </div>
      </UForm>
    </template>
  </UModal>
</template>
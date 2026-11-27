<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation, useQueryCache } from '@pinia/colada'
import { CalendarDate } from '@internationalized/date'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { AxiosError } from 'axios'

import { createContract } from '@/apis/contracts'
import { createContractSchema } from '@/schemas/contract'
import { formatDate } from '@/utils/format'
import { getApiErrorMessages } from '@/utils/errors'
import type { TCreateContractSchema } from '@/schemas/contract'
import type { TApiErrorResponse } from '@/types/api'

const props = defineProps<{
  equipmentId: number
}>()

const open = defineModel<boolean>('open')

const toast = useToast()
const router = useRouter()
const queryCache = useQueryCache()

const startDateValue = shallowRef<CalendarDate | null>(null)
const endDateValue = shallowRef<CalendarDate | null>(null)

const state = reactive({
  equipmentId: props.equipmentId,
  startDate: null as string | null,
  endDate: null as string | null,
  notes: '',
})

const { mutate, asyncStatus, error } = useMutation({
  mutation: (payload: TCreateContractSchema) => createContract(payload),
  onSuccess: () => {
    open.value = false
    toast.add({ title: 'Contract created successfully', color: 'success' })
    router.push('/contracts')
  },
  onError: (err: AxiosError<TApiErrorResponse>) => {
    toast.add({
      title: 'Failed to create contract',
      description: err?.response?.data?.message ?? 'Something went wrong.',
      color: 'error',
    })
  },
  onSettled: () => queryCache.invalidateQueries({ key: ['contracts'] }),
})

const onSubmit = (payload: FormSubmitEvent<TCreateContractSchema>) => {
  mutate({
    equipmentId: payload.data.equipmentId,
    startDate: payload.data.startDate,
    endDate: payload.data.endDate,
    notes: payload.data.notes ?? '',
  })
}

const isLoading = computed(() => asyncStatus.value === 'loading')
const hasErrors = computed(() => !createContractSchema.safeParse(state).success)
const errorMessage = computed(() => (error.value ? getApiErrorMessages(error.value) : null))

watch(startDateValue, (value) => {
  state.startDate = value
    ? `${value.year}-${String(value.month).padStart(2, '0')}-${String(value.day).padStart(2, '0')}`
    : null
})

watch(endDateValue, (value) => {
  state.endDate = value
    ? `${value.year}-${String(value.month).padStart(2, '0')}-${String(value.day).padStart(2, '0')}`
    : null
})
</script>

<template>
  <UModal v-model:open="open" title="Create Lease Contract">
    <template #body>
      <UForm
        :schema="createContractSchema"
        :state="state"
        class="flex flex-col gap-4"
        @submit="onSubmit"
      >
        <div class="grid grid-cols-2 gap-4">
          <!-- <UFormField label="Start Date" name="startDate">
            <UInputDate v-model="state.startDate" :ui="{ base: 'justify-center' }" class="w-full" />
          </UFormField>
          <UFormField label="End Date" name="endDate">
            <UInputDate v-model="state.endDate" :ui="{ base: 'justify-center' }" class="w-full" />
          </UFormField> -->
          <UFormField label="Start Date" name="startDate">
            <UPopover>
              <UButton
                color="neutral"
                variant="outline"
                class="w-full justify-start"
                icon="i-lucide-calendar"
              >
                {{
                  state.startDate
                    ? formatDate(state.startDate)
                    : 'Select start date'
                }}
              </UButton>
              <template #content>
                <div class="w-(--reka-popover-trigger-width)">
                  <UCalendar v-model="startDateValue" class="p-2" />
                </div>
              </template>
            </UPopover>
          </UFormField>
          <UFormField label="End Date" name="endDate">
            <UPopover>
              <UButton
                color="neutral"
                variant="outline"
                class="w-full justify-start"
                icon="i-lucide-calendar"
              >
                {{
                  state.endDate
                    ? formatDate(state.startDate)
                    : 'Select end date'
                }}
              </UButton>
              <template #content>
                <div class="w-(--reka-popover-trigger-width)">
                  <UCalendar v-model="endDateValue" class="p-2" />
                </div>
              </template>
            </UPopover>
          </UFormField>
        </div>
        <UFormField label="Notes" name="notes">
          <UTextarea v-model="state.notes" placeholder="Optional notes" class="w-full" />
        </UFormField>
        <ApiErrorAlert :messages="errorMessage" />
        <div class="flex justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="isLoading"
            class="cursor-pointer"
            @click="open = false"
          >
            Cancel
          </UButton>
          <UButton
            type="submit"
            color="primary"
            :loading="isLoading"
            :disabled="hasErrors"
            :class="hasErrors ? 'cursor-not-allowed' : 'cursor-pointer'"
          >
            Create
          </UButton>
        </div>
      </UForm>
    </template>
  </UModal>
</template>

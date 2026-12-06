<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import RegisterForm from '@/components/auth/RegisterForm.vue'
import { TAB_MAP, TAB_NAV } from '@/constants/auth'
import type { TTabSlug } from '@/types/auth'

const route = useRoute()
const router = useRouter()

const showForgotPassword = ref(false)

const selectedTab = ref<TTabSlug>(
  TAB_MAP.includes(route.path.slice(1) as TTabSlug) ? (route.path.slice(1) as TTabSlug) : 'login',
)

watch(
  () => route.path,
  (path) => {
    const slug = path.slice(1) as TTabSlug
    if (TAB_MAP.includes(slug)) selectedTab.value = slug
  },
  { immediate: true },
)

watch(selectedTab, (slug) => {
  if (route.path.slice(1) !== slug) router.push(`/${slug}`)
})
</script>

<template>
  <UPageCard class="min-w-sm lg:min-w-lg max-w-md">
    <template v-if="showForgotPassword">
      <ForgotPasswordForm @back="showForgotPassword = false" />
    </template>
    <template v-else>
      <UTabs
        :items="TAB_NAV"
        v-model="selectedTab"
        :ui="{
          trigger: 'cursor-pointer'
        }"
      >
        <template #content>
          <div class="mt-10">
            <LoginForm
              v-if="selectedTab === 'login'"
              @forgot-password="showForgotPassword = true"
            />
            <RegisterForm v-else-if="selectedTab === 'register'" />
          </div>
        </template>
      </UTabs>
    </template>
  </UPageCard>
</template>
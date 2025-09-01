<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="border-b border-gray-200 pb-5">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
            API Tokens
          </h1>
          <p class="mt-1 text-sm text-gray-500">
            Manage your personal access tokens for API authentication
          </p>
        </div>
        <div>
          <button
            @click="showCreateModal = true"
            class="btn-primary"
          >
            <PlusIcon class="h-5 w-5 mr-1" />
            Create Token
          </button>
        </div>
      </div>
    </div>

    <!-- API Usage Info -->
    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <InformationCircleIcon class="h-5 w-5 text-blue-400" />
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-blue-800">
            API Documentation
          </h3>
          <div class="mt-2 text-sm text-blue-700">
            <p>Use these tokens to authenticate with our API. Include the token in the Authorization header:</p>
            <code class="mt-2 block bg-blue-100 px-2 py-1 rounded text-xs font-mono">
              Authorization: Bearer YOUR_TOKEN_HERE
            </code>
            <p class="mt-2">
              API Base URL: <code class="bg-blue-100 px-1 py-0.5 rounded text-xs font-mono">{{ apiBaseUrl }}</code>
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="loading && tokens.length === 0" class="space-y-4">
      <div v-for="i in 3" :key="i" class="animate-pulse">
        <div class="card">
          <div class="flex items-center space-x-4">
            <div class="h-12 w-12 bg-gray-200 rounded-lg"></div>
            <div class="flex-1">
              <div class="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div class="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
            <div class="h-8 w-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="tokens.length === 0" class="text-center py-12">
      <KeyIcon class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-lg font-medium text-gray-900">No API tokens</h3>
      <p class="mt-1 text-sm text-gray-500">
        Create your first API token to start using the workflow API.
      </p>
      <div class="mt-6">
        <button
          @click="showCreateModal = true"
          class="btn-primary"
        >
          <PlusIcon class="h-5 w-5 mr-1" />
          Create Your First Token
        </button>
      </div>
    </div>

    <!-- Tokens list -->
    <div v-else class="space-y-4">
      <div
        v-for="token in tokens"
        :key="token.id"
        class="card"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <div class="flex-shrink-0">
              <div class="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center">
                <KeyIcon class="h-6 w-6 text-gray-600" />
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="text-lg font-medium text-gray-900">
                {{ token.name }}
              </h3>
              <div class="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                <span>Created {{ formatDate(token.created_at) }}</span>
                <span v-if="token.last_used_at">
                  Last used {{ formatDate(token.last_used_at) }}
                </span>
                <span v-else class="text-orange-600">Never used</span>
                <span v-if="token.expires_at">
                  Expires {{ formatDate(token.expires_at) }}
                </span>
              </div>
              <div class="mt-2">
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="ability in token.abilities"
                    :key="ability"
                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {{ ability }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="flex items-center space-x-3">
            <!-- Status -->
            <span
              :class="[
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                isTokenExpired(token) 
                  ? 'bg-red-100 text-red-800'
                  : 'bg-green-100 text-green-800'
              ]"
            >
              {{ isTokenExpired(token) ? 'Expired' : 'Active' }}
            </span>
            
            <!-- Actions -->
            <TokenActions
              :token="token"
              @view-usage="viewUsage"
              @regenerate="regenerateToken"
              @delete="deleteToken"
            />
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Create Token Modal -->
  <CreateTokenModal
    :show="showCreateModal"
    @close="showCreateModal = false"
    @created="onTokenCreated"
  />

  <!-- Token Usage Modal -->
  <TokenUsageModal
    :show="!!selectedTokenForUsage"
    :token="selectedTokenForUsage"
    @close="selectedTokenForUsage = null"
  />

  <!-- New Token Modal -->
  <NewTokenModal
    :show="!!newTokenData"
    :token-data="newTokenData"
    @close="newTokenData = null"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTokensStore } from '@/stores/tokens'
import {
  PlusIcon,
  KeyIcon,
  InformationCircleIcon
} from '@heroicons/vue/24/outline'
import TokenActions from '@/components/tokens/TokenActions.vue'
import CreateTokenModal from '@/components/tokens/CreateTokenModal.vue'
import TokenUsageModal from '@/components/tokens/TokenUsageModal.vue'
import NewTokenModal from '@/components/tokens/NewTokenModal.vue'
import type { PersonalAccessToken } from '@/types/token'

const tokensStore = useTokensStore()

const loading = ref(false)
const showCreateModal = ref(false)
const selectedTokenForUsage = ref<PersonalAccessToken | null>(null)
const newTokenData = ref<PersonalAccessToken | null>(null)

const tokens = computed(() => tokensStore.tokens)
const apiBaseUrl = import.meta.env.VITE_API_URL

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return 'today'
  } else if (diffDays === 1) {
    return 'yesterday'
  } else if (diffDays < 30) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString()
  }
}

const isTokenExpired = (token: PersonalAccessToken) => {
  if (!token.expires_at) return false
  return new Date(token.expires_at) <= new Date()
}

const loadTokens = async () => {
  try {
    loading.value = true
    await tokensStore.fetchTokens()
  } catch (error) {
    console.error('Failed to load tokens:', error)
  } finally {
    loading.value = false
  }
}

const onTokenCreated = (token: PersonalAccessToken) => {
  showCreateModal.value = false
  newTokenData.value = token
  // Refresh the tokens list
  loadTokens()
}

const viewUsage = async (token: PersonalAccessToken) => {
  selectedTokenForUsage.value = token
}

const regenerateToken = async (token: PersonalAccessToken) => {
  if (!confirm(`Are you sure you want to regenerate "${token.name}"? This will invalidate the current token.`)) {
    return
  }

  try {
    const newToken = await tokensStore.regenerateToken(token.id)
    newTokenData.value = newToken
    await loadTokens()
  } catch (error) {
    console.error('Failed to regenerate token:', error)
  }
}

const deleteToken = async (token: PersonalAccessToken) => {
  if (!confirm(`Are you sure you want to delete "${token.name}"? This action cannot be undone.`)) {
    return
  }

  try {
    await tokensStore.deleteToken(token.id)
  } catch (error) {
    console.error('Failed to delete token:', error)
  }
}

onMounted(() => {
  loadTokens()
})
</script>
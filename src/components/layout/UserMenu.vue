<template>
  <Menu as="div" class="relative">
    <MenuButton class="-m-1.5 flex items-center p-1.5">
      <span class="sr-only">Open user menu</span>
      <div class="flex items-center">
        <div class="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
          <UserIcon class="h-5 w-5 text-gray-400" />
        </div>
        <span class="hidden lg:flex lg:items-center">
          <span class="ml-2 text-sm font-semibold leading-6 text-gray-900">{{ authStore.userName }}</span>
          <ChevronDownIcon class="ml-2 h-5 w-5 text-gray-400" />
        </span>
      </div>
    </MenuButton>
    
    <transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <MenuItems class="absolute right-0 z-10 mt-2.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg ring-1 ring-gray-900/5 focus:outline-none">
        <MenuItem v-slot="{ active }">
          <router-link
            to="/profile"
            :class="[active ? 'bg-gray-50' : '', 'block px-3 py-1 text-sm leading-6 text-gray-900']"
          >
            Your profile
          </router-link>
        </MenuItem>
        <MenuItem v-slot="{ active }">
          <button
            @click="handleLogout"
            :class="[active ? 'bg-gray-50' : '', 'block w-full text-left px-3 py-1 text-sm leading-6 text-gray-900']"
            :disabled="authStore.loading"
          >
            <span v-if="authStore.loading">Signing out...</span>
            <span v-else>Sign out</span>
          </button>
        </MenuItem>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import { ChevronDownIcon, UserIcon } from '@heroicons/vue/20/solid'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('Logout error:', error)
    // Force logout even if API call fails
    router.push('/login')
  }
}
</script>
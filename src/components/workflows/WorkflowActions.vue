<template>
  <Menu as="div" class="relative inline-block text-left">
    <div>
      <MenuButton class="flex items-center text-gray-400 hover:text-gray-600 focus:outline-none">
        <span class="sr-only">Open options</span>
        <EllipsisVerticalIcon class="h-5 w-5" />
      </MenuButton>
    </div>

    <transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <MenuItems class="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
        <div class="py-1">
          <MenuItem v-slot="{ active }">
            <router-link
              :to="`/workflows/${workflow.id}`"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'group flex items-center px-4 py-2 text-sm'
              ]"
            >
              <EyeIcon class="mr-3 h-4 w-4" />
              View Details
            </router-link>
          </MenuItem>

          <MenuItem v-slot="{ active }">
            <router-link
              :to="`/workflows/${workflow.id}/edit`"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'group flex items-center px-4 py-2 text-sm'
              ]"
            >
              <PencilIcon class="mr-3 h-4 w-4" />
              Edit
            </router-link>
          </MenuItem>

          <MenuItem v-slot="{ active }">
            <button
              @click="$emit('execute', workflow)"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'group flex items-center w-full px-4 py-2 text-sm'
              ]"
            >
              <PlayIcon class="mr-3 h-4 w-4" />
              Execute Now
            </button>
          </MenuItem>

          <MenuItem v-slot="{ active }">
            <button
              @click="$emit('toggle-status', workflow)"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'group flex items-center w-full px-4 py-2 text-sm'
              ]"
            >
              <component :is="workflow.is_active ? PauseIcon : PlayIcon" class="mr-3 h-4 w-4" />
              {{ workflow.is_active ? 'Deactivate' : 'Activate' }}
            </button>
          </MenuItem>

          <MenuItem v-slot="{ active }">
            <router-link
              :to="`/workflows/${workflow.id}/duplicate`"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'group flex items-center px-4 py-2 text-sm'
              ]"
            >
              <DocumentDuplicateIcon class="mr-3 h-4 w-4" />
              Duplicate
            </router-link>
          </MenuItem>

          <div class="border-t border-gray-100"></div>

          <MenuItem v-slot="{ active }">
            <button
              @click="$emit('delete', workflow)"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'group flex items-center w-full px-4 py-2 text-sm'
              ]"
            >
              <TrashIcon class="mr-3 h-4 w-4 text-red-400" />
              <span class="text-red-600">Delete</span>
            </button>
          </MenuItem>
        </div>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  PlayIcon,
  PauseIcon,
  DocumentDuplicateIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import type { Workflow } from '@/types/workflow'

defineProps<{
  workflow: Workflow
}>()

defineEmits<{
  'toggle-status': [workflow: Workflow]
  'execute': [workflow: Workflow]
  'delete': [workflow: Workflow]
}>()
</script>
<template>
  <div class="min-h-screen bg-white flex flex-col items-center justify-center">
    <div class="max-w-md text-center">
      <h1 class="text-9xl font-bold text-gray-300">404</h1>
      <h2 class="text-2xl font-bold text-gray-900 mt-4">Page not found</h2>
      <p class="text-gray-600 mt-2">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <div class="mt-8 space-x-4">
        <router-link to="/" class="btn-primary">
          Go to Dashboard
        </router-link>
        <button @click="$router.go(-1)" class="btn-secondary">
          Go Back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 404 page component
</script>
<template>
  <el-menu :default-active="route.path">
    <NuxtLink to="/chat" class="menu-link-wrapper">
      <el-menu-item index="/chat">
        <span>New Session</span>
      </el-menu-item>
    </NuxtLink>
    <el-menu-item v-if="pending" index="loading" disabled>
      Loading sessions...
    </el-menu-item>
    <el-menu-item v-else-if="error" index="error" disabled>
      Failed to load sessions: {{ error.message }}
    </el-menu-item>
    <el-menu-item v-else-if="sessions.length === 0" index="empty" disabled>
      No sessions yet
    </el-menu-item>
    <NuxtLink
      v-for="session in sessions"
      :key="session.id"
      :to="`/chat/${session.id}`"
      class="menu-link-wrapper"
    >
      <el-menu-item :index="`/chat/${session.id}`">
        <span>{{ session.title }}</span>
      </el-menu-item>
    </NuxtLink>
  </el-menu>
</template>

<script setup lang="ts">
const route = useRoute()
const { data, error, pending } = await useFetchSessions({})
const sessions = computed(() => data.value?.sessions ?? [])
</script>

<style scoped>
.menu-link-wrapper {
  display: block;
  width: 100%;
  text-decoration: none; /* Removes the default underline from NuxtLink */
  color: inherit; /* Inherits the menu's text color */
}
</style>

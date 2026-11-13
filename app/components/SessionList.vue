<template>
  <el-menu :default-active="route.path">
    <NuxtLink to="/chat" class="menu-link-wrapper">
      <el-menu-item index="/chat">
        <span><el-icon><ElIconPlus /></el-icon>New Session</span>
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
        <span class="session-title">{{ session.title }}</span>
      </el-menu-item>
    </NuxtLink>
  </el-menu>
</template>

<script setup lang="ts">
const route = useRoute()
const { sessions, error, pending } = useLoadSessions()
</script>

<style scoped>
.menu-link-wrapper {
  display: block;
  width: 100%;
  text-decoration: none;
  color: inherit;
}

.session-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

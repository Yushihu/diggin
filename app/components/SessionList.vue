<template>
  <el-menu>
    <NuxtLink
      v-for="session in sessions"
      :key="session.id"
      :to="session.href"
      class="menu-link-wrapper"
    >
      <el-menu-item 
        :key="session.id" 
        :index="session.href"
      >
        <span>{{ session.title }}</span>
      </el-menu-item>
    </NuxtLink>
  </el-menu>
</template>

<script setup lang="ts">
const sessions = ref([
  {
    id: 0,
    title: 'New Session',
    href: '/chat'
  },
  {
    id: 1,
    title: 'Session 1',
    href: '/chat/1'
  },
  {
    id: 2,
    title: 'Session 2',
    href: '/chat/2'
  },
])
</script>

<style scoped>
.menu-link-wrapper {
  display: block;
  width: 100%;
  text-decoration: none; /* Removes the default underline from NuxtLink */
  color: inherit;        /* Inherits the menu's text color */
}
</style>

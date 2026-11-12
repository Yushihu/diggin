<template>
  <el-container class="chat-layout">
    <el-header class="chat-header">
      <el-menu mode="horizontal" :ellipsis="false">
        <el-menu-item index="menu">Menu</el-menu-item>
      </el-menu>
    </el-header>

    <el-container class="chat-body">
      <el-aside class="chat-aside" width="240px">
        <SessionList />
      </el-aside>
      <el-main class="chat-main">
        <slot />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
:global(body) {
  margin: 0;
}

.chat-layout {
  height: 100vh;
}

.chat-header {
  padding: 0;
}

.chat-body {
  flex: 1;
  min-height: 0;
}

.chat-aside {
  overflow: auto;
}

.chat-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}
</style>

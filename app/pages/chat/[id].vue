<template>
  <div>
    <NuxtLayout name="chat">
      <el-text v-if="pending" type="info">Loading session...</el-text>
      <el-alert
        v-else-if="error"
        title="Unable to load session."
        :description="error.message"
        type="error"
        show-icon
        :closable="false"
      />
      <ChatBox v-else-if="data" :session="data.session" />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const sessionId = String(route.params.id)
const { data, error, pending } = await useFetchSession({ sessionId })
</script>

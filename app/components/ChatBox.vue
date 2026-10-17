<template>
  <div>
    <MessageArea :history="history" />
    <InputArea />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  session?: Session
}>()
const history = ref<Message[]>(
  (() => {
    if (!props.session) return []
    const { data } = useFetchMessages({ sessionId: props.session.id })
    return data.value!!.messages
  })(),
)
</script>

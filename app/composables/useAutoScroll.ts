// import { ref, onUnmounted } from 'vue'

export function useAutoScroll(targetRef: Ref<Element | null>, step = 120, interval = 5000) {
  const isScrolling = ref(false)
  let rafId: ReturnType<typeof setTimeout> | null = null

  const scrollStep = () => {
    if (!isScrolling.value || !targetRef.value) return

    targetRef.value.scrollTo({
      top: targetRef.value.scrollTop + step,
      behavior: 'smooth'
    })

    rafId = setTimeout(scrollStep, interval)
  }

  const start = () => {
    if (isScrolling.value) return
    isScrolling.value = true
    rafId = setTimeout(scrollStep, interval)
  }

  const pause = () => {
    isScrolling.value = false
    if (rafId) clearTimeout(rafId)
  }

  onUnmounted(() => {
    pause()
  })

  return { start, pause, isScrolling }
}
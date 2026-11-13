import { enableKatex } from 'markstream-vue'
import 'katex/dist/katex.min.css'

export default defineNuxtPlugin(() => {
  enableKatex()
})

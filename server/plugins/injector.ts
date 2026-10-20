import { buildInjector } from "../di/init"

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    event.context.injector = buildInjector()
  })
})

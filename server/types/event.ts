import { AppInjector } from '../di/init'

declare module 'h3' {
  // ← "open up the 'h3' module's types for me"
  interface H3EventContext {
    // ← same name as h3's own interface ⇒ MERGE
    injector: AppInjector // ← new member being added
  }
}

export {}

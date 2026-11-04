# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

## AI providers

The application seeds OpenAI and Anthropic provider presets into the database
when the AI configuration service initializes. The presets use default model
IDs and API URLs, and start with an empty API key. Add providers from the
provider selector, or edit the selected provider to configure its model, URL,
and API key. Existing API keys are kept when the edit form is submitted with
the API key field blank. API keys are not included in provider list or mutation
responses. Built-in provider records can be edited but cannot be deleted.

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

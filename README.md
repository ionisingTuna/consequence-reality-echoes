# Consequence Reality Echoes

A fictional, text-based wilderness survival game that runs in the browser. You wake up lost in the wilderness after a hiking accident; read each scene, choose your next move, and live with the consequences. Every choice changes what happens next.

https://github.com/user-attachments/assets/b29bff1f-2bb3-4bb2-8ca8-ccdd0aab044a

[Watch the 8 second promo](promo/promo.mp4)

## Screenshots

![The Dense Forest scene with three choices, status meters and inventory](./survival-choices.png)

The first scene of a local game.

## How it plays

- **Scene-based choices** - each scene (forest, riverbank, clearing) offers a few actions. Outcomes are probabilistic: the same choice can go well or badly, and some actions need the right item.
- **Survival stats** - manage health, hunger, hydration, body temperature and stamina. Body temperature tracks hypo- and hyperthermia, not just "cold".
- **Injuries** - cuts, sprains, frostbite and more, each with a severity and a body location. Treat them with medical items before they get worse.
- **Inventory** - food, water, tools, clothing and medical supplies with quantity, weight and condition. Eat, drink and treat yourself from the inventory panel.
- **Game log** - a running history of what happened and why.
- **Death and restart** - when health reaches zero the run ends, showing how long you survived, and you can start a new game.

The story starts on the landing page; the game itself is at `/play`.

## Tech stack

- Vite 5, React 18 and TypeScript
- Tailwind CSS and shadcn/ui (Radix)
- React Router 6 and TanStack Query

## Run it locally

Requires Node.js and npm.

```sh
npm i
npm run dev
```

The dev server runs on port 8080.

Other scripts:

```sh
npm run build      # production build to dist/
npm run build:dev  # development-mode build
npm run lint       # ESLint
npm run preview    # preview the production build
```

## Architecture

```mermaid
flowchart TD
    A["React landing page and game view"] --> B["Player chooses an action"]
    B --> C["src/utils/gameEngine.ts: update game state"]
    C --> D["GameScene, status, inventory and log components"]
    E["Game engine tests"] --> C
```

## Local setup

```mermaid
flowchart TD
    A["Node.js and npm"] --> B["npm ci"]
    B --> C["npm run dev: local game"]
    B --> D["npm run build: dist output"]
    D --> E["npm run preview"]
```

## Optional error monitoring

Monitoring is off by default and runs only on HTTPS production builds.
For a deployment where crash reporting is authorized, set
`VITE_CONSEQUENCE_REALITY_ECHOES_SENTRY_ENABLED=true` and `VITE_CONSEQUENCE_REALITY_ECHOES_SENTRY_DSN` to this app's
Sentry project DSN before building. Optionally set
`VITE_CONSEQUENCE_REALITY_ECHOES_SENTRY_ENVIRONMENT` to a deployment label such as `staging`.
Leave the flag unset for local or unapproved deployments.

The SDK sends standard exception types and first-party bundle positions only.
It does not send raw error messages, URLs with query strings, user information,
requests, breadcrumbs, logs, performance traces, or recordings.

Run the payload checks with `npm test`.

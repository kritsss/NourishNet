# Nutrensa

## Setup

Create a Clerk.com account, then load the environment variables

```env
# apps/frontend/.env
VITE_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_PUBLISHABLE_KEY=
```

## Development

```bash
vp run dev
```

## Overview

Nutrensa is a hackathon project that helps food banks coordinate recipients, donors, volunteers, and inventory in one shared platform.

The app supports three role-based flows: recipients can find nearby food banks and filter by dietary needs, donors can see urgent needs and volunteer opportunities, and food-bank staff can manage inventory through a dashboard with AI assistance.

The goal is to make food-bank operations more transparent, reduce delays between need and donation, and help available food reach the right people faster.

## Features

- Recipient search for nearby food banks with open-status and dietary filters.
- Saved food banks for signed-in recipients.
- Donor hub with urgent shopping lists, donation flow, and volunteer shifts.
- Food-bank admin dashboard for adding, editing, deleting, searching, sorting, and flagging inventory.
- AI inventory assistant for querying stock, adding items, updating quantities, removing items, and checking expiration risk.
- Low-stock and urgent-need indicators to help staff prioritize action.

## Architecture

Nutrensa is organized as a Vite+ monorepo with separate app and package workspaces.

- `apps/frontend` contains the React frontend, routes, Cloudflare/Vite integration, and D1 migrations.
- `apps/api` contains the Hono API, inventory endpoints, and Cloudflare AI agent logic.
- `packages/ui` contains shared reusable UI components.
- Cloudflare D1 stores food-bank and inventory data.
- Clerk handles authentication.
- Cloudflare Durable Objects scope the AI inventory agent to each food bank.
- Cloudflare Workers provide the serverless API/runtime layer.

## Tech Choices

- React and TanStack Router for a fast role-based frontend.
- Tailwind CSS and shared UI components for consistent styling.
- Hono for a lightweight API layer.
- Cloudflare Workers, D1, Durable Objects, and AI for a deployable serverless architecture.
- Clerk for authentication.
- TypeScript across the stack for safer development during the hackathon.
- Vite+ for monorepo tooling, development, build, lint, and test workflows.

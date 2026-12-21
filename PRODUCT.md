# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Owners:** anyone preparing a celebration (wedding, birthday, baby registry, baby shower, housewarming, holiday, custom) who wants to tell friends and family what they would actually like to receive. They build and manage lists in an authenticated app.
- **Guests:** friends and family who open a shared link (`/g/:code`) to pick and reserve a gift, without creating an account. Guests arrive on both desktop and phone; neither dominates.

## Product Purpose

Yourz Gift lets an owner publish a personal gift list and lets guests reserve items so nobody buys duplicates. Success: guests find and reserve the right gift quickly, and owners see who reserved what so they can thank them.

## Positioning

A personal gift list, not a store: items link to any shop, guests reserve quantities without signing up, and the owner keeps a record of reservations and thank-yous. It was born from a real family milestone (the arrival of the founders' first child) and should feel personal rather than commercial.

## Operating Context

- Owner flows: register (email/password, Google, OTP), create/edit lists, add items (link, image, price, quantity, priority, description), reorder/archive/restore, share the public code, review reservations, mark thank-yous, manage friends, profile and sessions.
- Guest flow: open public link, search/sort items, see availability, reserve a quantity with name and note, optional shipping details.
- Shared links typically travel through chat apps.

## Capabilities and Constraints

- Frontend: React 19 + Vite, React Router, lucide-react icons, plain CSS (`src/styles/theme.css`, `src/styles/app.css`). Backend: Go + PostgreSQL. Cloudflare Turnstile on auth forms.
- UI copy is in English today.
- Existing tests (Vitest + Testing Library, Playwright e2e) query the UI; behavior and accessible names must keep working.

## Brand Commitments

- Name: Yourz Gift. Logo: `frontend/public/logo-nobg.png`, `logo.png`.
- Purple and pink must remain present in the identity (user requirement, 2026-12).

## Evidence on Hand

- No testimonials, user counts, press, or pricing exist. Do not fabricate them.
- Founding story is real (README): created for the birth of the founders' first child.

## Product Principles

1. Guests first: reserving a gift must be obvious and fast on any device, without an account.
2. Personal over commercial: it is someone's wish list, not a shop.
3. No duplicate gifts: availability and reservation state are always clear.
4. Gratitude is part of the loop: owners can see and thank who gave what.

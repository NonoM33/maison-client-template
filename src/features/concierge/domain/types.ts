/**
 * Pure types used by the concierge widget (presentation layer).
 *
 * All AI/business logic lives in `maison-core` and is consumed via `@maison/sdk`;
 * this file only carries the shapes the local widget needs to render and to call
 * the `/api/concierge` proxy.
 */

export type Role = "user" | "concierge";

export interface Message {
  readonly role: Role;
  readonly text: string;
}

/** Default page contexts. Extend the union for the tenant's specific routes. */
export type PageContext =
  | "accueil"
  | "services"
  | "apropos"
  | "contact"
  | "ressources";

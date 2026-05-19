/**
 * UI content for the concierge widget — strings, greetings, fallback texts.
 *
 * IMPORTANT: All AI/business logic lives in `maison-core` and is consumed via
 * `@maison/sdk`. This file only carries presentation strings the widget needs
 * locally (greeting before the visitor types, fallback when the API is down).
 *
 * Tenant customisation: change the strings below for the specific tenant. The
 * CLI (`maison init`) substitutes `{{TENANT_NAME}}` / `{{CONCIERGE_NAME}}` at
 * scaffold time. After that, edit freely.
 */

import type { PageContext } from "./types";

export const CONCIERGE_NAME = "{{CONCIERGE_NAME}}";

const GREETINGS: Record<PageContext, string> = {
  accueil: `Bonjour — je suis ${CONCIERGE_NAME} chez {{TENANT_NAME}}. Que puis-je faire pour vous ?`,
  services: "Vous explorez nos services ? Une question sur l'un d'eux ?",
  apropos: "Ravie de votre visite — souhaitez-vous en savoir plus sur nous ?",
  contact: "Vous souhaitez nous écrire ? Je peux peut-être déjà vous répondre.",
  ressources: "Curieux de nos ressources ? Je peux vous orienter.",
};

export function greetingFor(page: PageContext): string {
  return GREETINGS[page];
}

/** Map a URL path to a `PageContext`. Extend per tenant's routes. */
export function detectPage(pathname: string): PageContext {
  const p = pathname.toLowerCase();
  if (p.includes("services")) return "services";
  if (p.includes("apropos") || p.includes("a-propos")) return "apropos";
  if (p.includes("contact")) return "contact";
  if (p.includes("ressources")) return "ressources";
  return "accueil";
}

/** Shown only when both `/api/concierge` and SDK fallback failed. */
export function fallbackReply(_input?: string): string {
  return "Désolée, je suis momentanément indisponible. Réessayez dans quelques instants — ou laissez-nous un message via le formulaire de contact.";
}

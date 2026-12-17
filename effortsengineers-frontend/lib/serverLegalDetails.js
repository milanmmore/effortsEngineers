import { LEGAL_DETAILS } from "@/lib/siteConfig";

function readRuntimeEnv(name, fallback) {
  const value = process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

/**
 * Reads legal/tax details dynamically at request time on the server so both
 * build-time NEXT_PUBLIC_* changes and runtime container restarts refresh /terms and /privacy.
 */
export function getServerLegalDetails() {
  return {
    legalEntityName: readRuntimeEnv("NEXT_PUBLIC_LEGAL_ENTITY_NAME", LEGAL_DETAILS.legalEntityName),
    gstin: readRuntimeEnv("NEXT_PUBLIC_GSTIN", LEGAL_DETAILS.gstin),
    lastUpdated: readRuntimeEnv("NEXT_PUBLIC_LEGAL_LAST_UPDATED", LEGAL_DETAILS.lastUpdated),
    cancellationPolicy: readRuntimeEnv("NEXT_PUBLIC_CANCELLATION_POLICY", LEGAL_DETAILS.cancellationPolicy),
    returnPolicy: readRuntimeEnv("NEXT_PUBLIC_RETURN_POLICY", LEGAL_DETAILS.returnPolicy),
    refundPolicy: readRuntimeEnv("NEXT_PUBLIC_REFUND_POLICY", LEGAL_DETAILS.refundPolicy),
  };
}

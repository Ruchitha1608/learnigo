/**
 * Credit costs for different processors
 */
export const PROCESSOR_CREDITS = {
  lite: 2,
  base: 1,
  core: 4,
  pro: 10,
  ultra: 40,
  ultra2x: 80,
  ultra4x: 160,
  ultra8x: 320,
  entity: 100,
} as const;

export type ProcessorType = keyof typeof PROCESSOR_CREDITS;

/**
 * Check if user has enough credits for a processor
 */
export function hasEnoughCredits(availableCredits: number, processorId: string): boolean {
  const credits = PROCESSOR_CREDITS[processorId.toLowerCase() as ProcessorType];
  if (!credits) return true; // If processor not found, allow it
  return availableCredits >= credits;
}

/**
 * Get insufficient credits message for a processor
 */
export function getInsufficientCreditsMessage(processorId: string, availableCredits: number): string {
  const credits = PROCESSOR_CREDITS[processorId.toLowerCase() as ProcessorType];
  if (!credits) return "";
  
  const needed = credits - availableCredits;
  if (needed > 0) {
    return `You need ${needed} more credit${needed > 1 ? 's' : ''} to use this model`;
  }
  return "";
}

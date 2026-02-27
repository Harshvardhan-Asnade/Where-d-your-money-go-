/**
 * Feature flags for controlled rollout of new features.
 * Toggle flags here to enable/disable features across the app.
 */

export const FEATURE_FLAGS = {
    /** Phase 0+: Shared network, chat, and cross-user loan features */
    shared_network_chat_v1: true,
} as const;

type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

/**
 * Check if a feature flag is enabled.
 * @param flag - The feature flag key to check
 * @returns Whether the feature is enabled
 */
export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
    return FEATURE_FLAGS[flag] ?? false;
}

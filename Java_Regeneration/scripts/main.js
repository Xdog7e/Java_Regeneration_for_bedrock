import { EntityComponentTypes, GameMode, system, world } from "@minecraft/server";

const REGEN_INTERVAL_TICKS = 12; // 0.6 seconds at 20 TPS
const ACTION_BAR_INTERVAL_TICKS = 10; // 0.5 seconds at 20 TPS
const MAX_HEAL_PER_CYCLE = 1;
const SATURATION_PER_HEALTH = 1.5;
const REQUIRED_HUNGER = 20;
const MAX_SATURATION_DISPLAY = 20;

const ALLOWED_GAME_MODES = new Set([GameMode.Survival, GameMode.Adventure]);

function isAllowedGameMode(player) {
    return ALLOWED_GAME_MODES.has(player.getGameMode());
}

function isValidComponent(component) {
    return component !== undefined && component !== null && component.isValid !== false;
}

/**
 * Applies Java-style fast health regeneration to a single player when all conditions are met.
 * Leaves vanilla slow regeneration untouched.
 */
function applyFastRegeneration(player) {
    if (!isAllowedGameMode(player)) {
        return;
    }

    const health = player.getComponent(EntityComponentTypes.Health);
    const hunger = player.getComponent(EntityComponentTypes.Hunger);
    const saturation = player.getComponent(EntityComponentTypes.Saturation);

    if (!isValidComponent(health) || !isValidComponent(hunger) || !isValidComponent(saturation)) {
        return;
    }

    const currentHealth = health.currentValue;
    const maxHealth = health.effectiveMax;
    const currentHunger = hunger.currentValue;
    const currentSaturation = saturation.currentValue;

    // Must be alive, injured, full hunger (20), and have positive saturation
    if (currentHealth <= 0 || currentHealth >= maxHealth) {
        return;
    }
    if (currentHunger < REQUIRED_HUNGER || currentSaturation <= 0) {
        return;
    }

    const missingHealth = maxHealth - currentHealth;
    const heal = Math.min(MAX_HEAL_PER_CYCLE, currentSaturation / SATURATION_PER_HEALTH, missingHealth);

    if (heal <= 0) {
        return;
    }

    const nextHealth = Math.min(maxHealth, currentHealth + heal);
    const nextSaturation = Math.max(0, currentSaturation - heal * SATURATION_PER_HEALTH);

    health.setCurrentValue(nextHealth);
    saturation.setCurrentValue(nextSaturation);
}

/**
 * Runs every 12 ticks (0.6 s) to process Java-style fast regeneration for all eligible players.
 */
function runRegenerationTick() {
    if (world.gameRules.naturalRegeneration !== true) {
        return;
    }

    for (const player of world.getAllPlayers()) {
        try {
            if (player.isValid !== false) {
                applyFastRegeneration(player);
            }
        } catch {
            // Skip player if they became invalid mid-tick (e.g., disconnected or respawn transition)
        }
    }
}

/**
 * Runs every 10 ticks (0.5 s) to display current saturation on the action bar
 * for players in Survival or Adventure mode.
 */
function runSaturationDisplayTick() {
    for (const player of world.getAllPlayers()) {
        try {
            if (player.isValid === false || !isAllowedGameMode(player)) {
                continue;
            }

            const saturation = player.getComponent(EntityComponentTypes.Saturation);
            if (!isValidComponent(saturation)) {
                continue;
            }

            const displayValue = Math.max(0, saturation.currentValue).toFixed(1);
            player.onScreenDisplay.setActionBar(`Saturation: ${displayValue} / ${MAX_SATURATION_DISPLAY}`);
        } catch {
            // Skip player if they became invalid mid-tick
        }
    }
}

system.runInterval(runRegenerationTick, REGEN_INTERVAL_TICKS);
system.runInterval(runSaturationDisplayTick, ACTION_BAR_INTERVAL_TICKS);

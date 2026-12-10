import {
    Atom,
    BarChart3,
    Code,
    Code2,
    Database,
    FileCode,
    FileJson,
    FlaskConical,
    Layers,
    Move,
    Palette,
    Rocket,
    Server,
    Wind,
    Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Only the icons referenced by data/projects.ts, as named imports so
// tree-shaking keeps the rest of Lucide out of the bundle.
const ICONS: Record<string, LucideIcon> = {
    Atom,
    BarChart3,
    Code,
    Code2,
    Database,
    FileCode,
    FileJson,
    FlaskConical,
    Layers,
    Move,
    Palette,
    Rocket,
    Server,
    Wind,
    Zap,
};

/**
 * Resolves a Lucide icon by name
 * @param iconName - The name of the icon (e.g., "Code", "Layers", "Wind")
 * @returns The matching LucideIcon component or Code as fallback
 */
export function getIcon(iconName: string): LucideIcon {
    return Object.hasOwn(ICONS, iconName) ? ICONS[iconName] : Code;
}

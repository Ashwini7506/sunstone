/**
 * Convert a questionnaire raw answer (JSON or plain text) into reader-friendly
 * prose. Handles 4 storage shapes:
 *   - plain string                              → returned as-is
 *   - JSON array (chips_single/chips_multi)     → "a, b, c"
 *   - JSON {chips:[], text:""} (text_with_chips)→ chips + text
 *   - empty/skipped                             → "(skipped)"
 *
 * Lives in lib/ (not in an action file) so it can be imported from both
 * server actions and pure scripts.
 */
export function prettyAnswer(raw: string): string {
  if (!raw || !raw.trim()) return "(skipped)";
  const s = raw.trim();

  // JSON array of chips
  if (s.startsWith("[") && s.endsWith("]")) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map(String).filter(Boolean);
        return cleaned.length === 0 ? "(none)" : cleaned.join(", ");
      }
    } catch {
      /* fall through */
    }
  }

  // text_with_chips object
  if (s.startsWith("{") && s.endsWith("}")) {
    try {
      const parsed = JSON.parse(s);
      if (parsed && typeof parsed === "object") {
        const chips = Array.isArray(parsed.chips)
          ? parsed.chips.map(String).filter(Boolean)
          : [];
        const text =
          typeof parsed.text === "string" ? parsed.text.trim() : "";
        if (chips.length === 0 && !text) return "(none)";
        if (chips.length === 0) return text;
        if (!text) return chips.join(", ");
        return `${text} — ${chips.join(", ")}`;
      }
    } catch {
      /* fall through */
    }
  }

  return s;
}

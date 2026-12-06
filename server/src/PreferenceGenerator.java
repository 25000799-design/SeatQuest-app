/* ============================================================
   PreferenceGenerator — AI character seating preferences.

   At the start of a session, ONE Gemini request produces a
   preference for EACH of the 10 characters, using only the
   existing RequestType vocabulary (any/window/aisle/front/back/
   window-front/back-window/back-aisle/window-away/beside/
   behind/facing) so the frontend's seat-matching machinery
   works unchanged.

   VALIDATION IS JOINT, not per-preference: the whole set of 10
   must admit at least ONE complete seating arrangement where
   every character is happy simultaneously. That is proven with
   a backtracking solver over the real 16-seat layout (plain
   arrays only, no Collections). If the solver finds no full
   arrangement, ValidationException is thrown and the caller
   falls back to the deterministic request system.

   One nuance of the three RELATIONAL types (beside/behind/
   facing): they depend on who is ALREADY seated, so "happy" is
   evaluated against the arrangement being built. A relational
   character is satisfied in an arrangement when at least one
   related seat neighbour is occupied. Because the solver tries
   every placement order, it genuinely tests coexistence.
   ============================================================ */
import java.io.IOException;

public class PreferenceGenerator {

    private final GeminiClient client;
    private int generatedCount = 0;

    /* the 10 characters — ids match the frontend's originals */
    static final String[] CHARACTER_IDS = {
            "mai", "leo", "zara", "sam", "adli", "nina", "omar", "priya", "qistina", "ravi"
    };

    /* the only preference types the frontend understands
       (beside:<id> entries are validated separately in isValidType) */
    private static final String[] VALID_TYPES = {
            "any", "window", "aisle", "front", "back",
            "window-front", "back-window", "back-aisle", "window-away",
            "beside", "behind", "facing"
    };

    /* the real 16-seat layout, mirrored from frontend seatMap.ts */
    private static final String[] ALL_SEATS = {
            "S1","S2","S3","S4","S5","S6","S7","S8","S9","S10",
            "S11","S12","S13","S14","S15","S16"
    };
    private static final String[] WINDOW_SEATS = {
            "S1","S3","S4","S5","S6","S7","S8","S13","S10","S15","S16"
    };
    private static final String[] FRONT_SEATS = {"S10","S11","S14","S15","S16"};
    private static final String[] BACK_SEATS = {"S1","S2","S3","S4","S5","S6","S7"};
    private static final String[][] BESIDE_PAIRS = {
            {"S1","S2"}, {"S2","S3"}, {"S8","S9"}, {"S10","S11"}, {"S12","S13"}, {"S14","S15"}
    };
    private static final String[][] FACING_PAIRS = {{"S4","S5"}, {"S6","S7"}};
    private static final String[][] BEHIND_PAIRS = {
            {"S16","S10"}, {"S10","S8"}, {"S11","S9"}, {"S14","S12"}, {"S15","S13"},
            {"S4","S1"}, {"S6","S3"}
    };

    public PreferenceGenerator(GeminiClient client) {
        this.client = client;
    }

    public int getGeneratedCount() {
        return generatedCount;
    }

    /**
     * Generate preferences for all 10 characters in one request.
     * Returns a plain array parallel to CHARACTER_IDS: [i] = type for character i.
     * Throws ValidationException when output is malformed OR the set
     * of 10 preferences cannot be satisfied together (no complete
     * valid seating arrangement exists).
     */
    public String[] generateAll(String sessionId) throws IOException, InterruptedException, ValidationException {
        String reply = client.generate(buildPrompt(sessionId));
        generatedCount++;
        String[] types = parseAndValidate(reply);

        /* ---- JOINT solvability: all 10 must coexist somewhere ---- */
        return verifyOrThrow(types);
    }

    /* ---------- prompt ---------- */

    private String buildPrompt(String sessionId) {
        StringBuilder p = new StringBuilder();
        p.append("SeatQuest is a bus seating study game. The bus has 16 seats:\n");
        p.append("- Rear bench S1(window), S2(aisle), S3(window) at the BACK.\n");
        p.append("- Rear lounge S4,S5 (window, facing each other) and S6,S7 (window, facing each other) at the BACK.\n");
        p.append("- Middle doubles S8(window),S9(aisle), S12(aisle),S13(window); front doubles S10(window),S11(aisle), S14(aisle),S15(window).\n");
        p.append("- S16 is a single window seat at the FRONT, right behind the driver.\n");
        p.append("10 characters are boarding: mai, leo, zara, sam, adli, nina, omar, priya, qistina, ravi.\n\n");
        p.append("Assign ONE seating preference to EACH character. Use ONLY these types:\n");
        p.append("\"any\", \"window\", \"aisle\", \"front\", \"back\", \"window-front\", \"back-window\", \"back-aisle\", \"window-away\", \"beside\", \"behind\", \"facing\"\n");
        p.append("PLUS the special type \"beside:<id>\" — the character wants to sit NEXT TO a specific friend. Example: \"beside:leo\" means that character insists on sitting in a seat adjacent to Leo's seat. Adjacent (beside) seat pairs on this bus are: S1-S2, S2-S3, S8-S9, S10-S11, S12-S13, S14-S15.\n\n");
        p.append("Rules:\n");
        p.append("- Give each character a personality-plausible preference (e.g. a nervous rider wants front; a daydreamer wants window).\n");
        p.append("- AT LEAST 2 characters MUST use the \"beside:<id>\" sit-with-friend type. Best friends board together: pair them up, e.g. if priya gets \"beside:qistina\" then qistina should get \"beside:priya\" so they can sit next to each other in one adjacent pair. A character may NOT use beside: with their own id.\n");
        p.append("- SAFETY: because sit-with-friend characters must sit in ONE adjacent pair, give EVERY OTHER character a positional type (any/window/aisle/front/back/window-front/back-window/back-aisle/window-away) so the remaining 8 characters can fill the remaining seats freely. Do NOT combine sit-with pairs with other strict relational types.\n");
        p.append("- \"beside\", \"behind\" and \"facing\" (the generic ones) only make sense once others are seated - assign them to at most 2 characters.\n");
        p.append("- CRITICAL: the 10 preferences TOGETHER must be satisfiable - there must exist at least one way to seat all 10 characters so that every preference holds. Check this before replying.\n");
        p.append("- Make the assignment DIFFERENT between game sessions (session ").append(sessionId).append(") - be creative, avoid always giving the same character the same preference.\n\n");
        p.append("Reply with ONLY this JSON - no markdown fences, no extra text:\n");
        p.append("{\"preferences\": {\"mai\": \"...\", \"leo\": \"...\", \"zara\": \"...\", \"sam\": \"...\", \"adli\": \"...\", ");
        p.append("\"nina\": \"...\", \"omar\": \"...\", \"priya\": \"...\", \"qistina\": \"...\", \"ravi\": \"...\"}}");
        return p.toString();
    }

    /* ---------- parsing ---------- */

    String[] parseAndValidate(String reply) throws ValidationException {
        String cleaned = reply.trim();
        if (cleaned.startsWith("```")) {
            int firstNL = cleaned.indexOf('\n');
            int lastFence = cleaned.lastIndexOf("```");
            if (firstNL > 0 && lastFence > firstNL) {
                cleaned = cleaned.substring(firstNL + 1, lastFence).trim();
            }
        }
        /* Gemini sometimes double-encodes the whole object as a quoted
           string ("{\"preferences\": ...}") — unwrap one string layer
           BEFORE brace slicing, or the escaped quotes break key lookup */
        if (cleaned.startsWith("\"")) {
            cleaned = Json.unquoteFirst(cleaned).trim();
        }

        int braceStart = cleaned.indexOf('{');
        int braceEnd = cleaned.lastIndexOf('}');
        if (braceStart >= 0 && braceEnd > braceStart) {
            cleaned = cleaned.substring(braceStart, braceEnd + 1);
        }

        /* the prompt asks for {"preferences": {...}} — unwrap that wrapper
           so the per-character lookup below works either wrapped or flat.
           Brace-matched by hand: Json.getValue has no branch for object
           values, so Json.getString would truncate the inner object at
           the first space (crashing later lookups). */
        int prefsKey = cleaned.indexOf("\"preferences\"");
        if (prefsKey >= 0) {
            int open = cleaned.indexOf('{', prefsKey);
            if (open >= 0) {
                int depth = 0;
                boolean inStr = false;
                int close = -1;
                for (int i = open; i < cleaned.length(); i++) {
                    char c = cleaned.charAt(i);
                    if (inStr) {
                        if (c == '\\') { i++; continue; }
                        if (c == '"') inStr = false;
                    } else if (c == '"') {
                        inStr = true;
                    } else if (c == '{') {
                        depth++;
                    } else if (c == '}') {
                        depth--;
                        if (depth == 0) { close = i; break; }
                    }
                }
                if (close > open) cleaned = cleaned.substring(open, close + 1);
            }
        }

        String[] out = new String[CHARACTER_IDS.length];
        for (int i = 0; i < CHARACTER_IDS.length; i++) {
            String raw = Json.getString(cleaned, CHARACTER_IDS[i]);
            if (raw == null) {
                throw new ValidationException("AI preferences: missing character " + CHARACTER_IDS[i] + ".");
            }
            String type = raw.trim().toLowerCase();
            if (!isValidType(type)) {
                throw new ValidationException("AI preferences: unknown type \"" + type + "\" for " + CHARACTER_IDS[i] + ".");
            }
            out[i] = type;
        }
        return out;
    }

    private static boolean isValidType(String t) {
        if (besideTarget(t) != null) return true; // beside:<id> form
        for (String v : VALID_TYPES) {
            if (v.equals(t)) return true;
        }
        return false;
    }

    /** the friend id inside a "beside:<id>" preference, null when not that form */
    static String besideTarget(String t) {
        if (t == null || !t.startsWith("beside:")) return null;
        String id = t.substring("beside:".length()).trim();
        if (contains(CHARACTER_IDS, id)) return id;
        return null;
    }

    /* ---------- joint solvability solver (backtracking) ---------- */

    /** tri-state solver outcome: mathematically proven, proven impossible, or budget ran out */
    static final int SOLVED = 0;            // a complete valid arrangement was found
    static final int UNSATISFIABLE = 1;     // full search completed — provably no arrangement exists
    static final int BUDGET_EXCEEDED = 2;   // search was cut short — outcome UNKNOWN, not a proof

    private long solverBudget = 2_000_000;

    /**
     * Returns SOLVED, UNSATISFIABLE or BUDGET_EXCEEDED for the whole set.
     * BUDGET_EXCEEDED is NOT a proof of unsatisfiability — callers must
     * treat it as "unknown" and use the deterministic fallback.
     */
    int solveArrangement(String[] types) {
        return solveWithBudget(types, 20_000_000);
    }

    /** testable variant: run the search with an explicit node budget */
    int solveWithBudget(String[] types, long budget) {
        String[] assignment = new String[CHARACTER_IDS.length]; // character index -> seat
        boolean[] seatUsed = new boolean[ALL_SEATS.length];
        solverBudget = budget;
        boolean solved = solve(0, types, assignment, seatUsed);
        if (solved) return SOLVED;
        return solverBudget <= 0 ? BUDGET_EXCEEDED : UNSATISFIABLE;
    }

    /**
     * The safety contract every caller relies on: SOLVED → use the AI set;
     * UNSATISFIABLE or BUDGET_EXCEEDED → ValidationException, which the
     * HTTP layer turns into 502 and the frontend answers with the
     * deterministic seat-request system. BUDGET_EXCEEDED is explicitly
     * distinguished from a proven UNSATISFIABLE in the log.
     */
    String[] verifyOrThrow(String[] types) throws ValidationException {
        int outcome = solveArrangement(types);
        return concludeVerification(types, outcome);
    }

    /** testable variant with an explicit budget */
    String[] verifyOrThrowWithBudget(String[] types, long budget) throws ValidationException {
        int outcome = solveWithBudget(types, budget);
        return concludeVerification(types, outcome);
    }

    private String[] concludeVerification(String[] types, int outcome) throws ValidationException {
        if (outcome == SOLVED) {
            return types;
        }
        if (outcome == BUDGET_EXCEEDED) {
            /* NOT a mathematical proof — the search was cut short.
               Treat as unknown: reject safely, deterministic fallback takes over. */
            System.out.println("[AI] preferences: solver budget exceeded (outcome unknown) — using deterministic fallback");
            throw new ValidationException("AI preferences could not be verified in time; falling back to standard seat requests.");
        }
        /* UNSATISFIABLE: full search completed, provably no arrangement exists */
        throw new ValidationException("AI preferences: the 10 preferences cannot be satisfied together (no valid seating arrangement).");
    }

    /**
     * Place character `idx` anywhere possible, recurse.
     * Positional preferences prune the search; relational preferences
     * (beside/behind/facing) are DEFERRED to the final full check,
     * because they depend on the completed arrangement, not the
     * partial one. Plain arrays only.
     */
    private boolean solve(int idx, String[] types, String[] assignment, boolean[] seatUsed) {
        if (solverBudget-- <= 0) return false; // budget exhausted → give up (unsatisfiable)
        if (idx == CHARACTER_IDS.length) {
            /* the COMPLETE arrangement exists — verify every preference now */
            return verifyAll(types, assignment);
        }
        /* symmetry breaking: consecutive interchangeable 'any' characters only
           need combinations, not permutations — start after the previous any */
        int startSeat = 0;
        if ("any".equals(types[idx]) && idx > 0 && "any".equals(types[idx - 1]) && assignment[idx - 1] != null) {
            startSeat = seatIndex(assignment[idx - 1]) + 1;
        }
        for (int s = startSeat; s < ALL_SEATS.length; s++) {
            if (seatUsed[s]) continue;
            if (!positionalOk(types[idx], ALL_SEATS[s])) continue;
            assignment[idx] = ALL_SEATS[s];
            seatUsed[s] = true;
            if (solve(idx + 1, types, assignment, seatUsed)) return true;
            seatUsed[s] = false;
            assignment[idx] = null;
        }
        return false;
    }

    private static int seatIndex(String seatId) {
        for (int i = 0; i < ALL_SEATS.length; i++) {
            if (ALL_SEATS[i].equals(seatId)) return i;
        }
        return -1;
    }

    /**
     * The authoritative check: EVERY character's preference evaluated
     * against the COMPLETED arrangement. Order-independent by
     * construction — a relational character looks at the final seats
     * of all other characters, no matter who was placed first.
     */
    boolean verifyAll(String[] types, String[] assignment) {
        for (int i = 0; i < CHARACTER_IDS.length; i++) {
            String seat = assignment[i];
            if (seat == null) return false;
            if (!satisfiesInArrangement(types[i], seat, assignment)) return false;
        }
        return true;
    }

    /** does `type` hold for a character sitting in `seat`, given the FINAL arrangement? */
    private boolean satisfiesInArrangement(String type, String seat, String[] assignment) {
        /* beside:<id> — the NAMED friend must occupy an ADJACENT seat */
        String friend = besideTarget(type);
        if (friend != null) {
            int friendIdx = characterIndex(friend);
            if (friendIdx < 0) return false;
            String friendSeat = assignment[friendIdx];
            if (friendSeat == null) return false;
            String[] partners = pairPartners(BESIDE_PAIRS, seat);
            return contains(partners, friendSeat);
        }

        boolean isWindow = contains(WINDOW_SEATS, seat);
        boolean isFront = contains(FRONT_SEATS, seat);
        boolean isBack = contains(BACK_SEATS, seat);

        if ("window".equals(type) && !isWindow) return false;
        if ("aisle".equals(type) && isWindow) return false;
        if ("front".equals(type) && !isFront) return false;
        if ("back".equals(type) && !isBack) return false;
        if ("window-front".equals(type) && !(isWindow && isFront)) return false;
        if ("back-window".equals(type) && !(isBack && isWindow)) return false;
        if ("back-aisle".equals(type) && !(isBack && !isWindow)) return false;
        if ("window-away".equals(type) && !(isWindow && !isFront)) return false;

        if ("beside".equals(type) || "facing".equals(type) || "behind".equals(type)) {
            /* at least one RELATED seat must be occupied in the final arrangement */
            String[] related = relatedSeats(type, seat);
            for (String r : related) {
                if (contains(assignment, r)) return true;
            }
            return false;
        }
        return true; // "any" and anything unrecognised-but-known pass here
    }

    /** cheap pruning: positional part of a preference, no relational check */
    private boolean positionalOk(String type, String seat) {
        if ("beside".equals(type) || "facing".equals(type) || "behind".equals(type)
                || besideTarget(type) != null) {
            return true; // relational — decided in the final verification
        }
        return satisfiesInArrangement(type, seat, new String[CHARACTER_IDS.length]);
    }

    /** seats related to `seat` for the relational preference types */
    private static String[] relatedSeats(String type, String seat) {
        if ("beside".equals(type)) return pairPartners(BESIDE_PAIRS, seat);
        if ("facing".equals(type)) return pairPartners(FACING_PAIRS, seat);
        /* behind: this character sits behind someone → collect seats whose "behind" is `seat` */
        String[] out = new String[BEHIND_PAIRS.length];
        int n = 0;
        for (int i = 0; i < BEHIND_PAIRS.length; i++) {
            if (BEHIND_PAIRS[i][1].equals(seat)) out[n++] = BEHIND_PAIRS[i][0];
        }
        String[] trimmed = new String[n];
        for (int i = 0; i < n; i++) trimmed[i] = out[i];
        return trimmed;
    }

    private static String[] pairPartners(String[][] pairs, String seat) {
        String[] out = new String[pairs.length];
        int n = 0;
        for (int i = 0; i < pairs.length; i++) {
            if (pairs[i][0].equals(seat)) out[n++] = pairs[i][1];
            if (pairs[i][1].equals(seat)) out[n++] = pairs[i][0];
        }
        String[] trimmed = new String[n];
        for (int i = 0; i < n; i++) trimmed[i] = out[i];
        return trimmed;
    }

    private static boolean contains(String[] arr, String value) {
        for (String s : arr) {
            if (s.equals(value)) return true;
        }
        return false;
    }

    /** index of a character id inside CHARACTER_IDS, -1 when unknown */
    private static int characterIndex(String id) {
        for (int i = 0; i < CHARACTER_IDS.length; i++) {
            if (CHARACTER_IDS[i].equals(id)) return i;
        }
        return -1;
    }
}

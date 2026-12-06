/* ============================================================
   AiQuestionFactory — turns a Gemini reply into a validated
   MCQQuestion, with difficulty-aware prompt engineering.

   Difficulty tiers (reasoning complexity, not length):
   - EASY:   basic understanding, ~1 logical step, 1 constraint
   - MEDIUM: application/reasoning, 2-3 interacting constraints
   - HARD:   advanced deduction, 4-6 interacting constraints,
             multiple characters, conditional relationships

   One Gemini request returns the question + all THREE hints +
   explanation together (the frontend reveals hints progressively,
   matching the existing quiz-engine behaviour).
   ============================================================ */
import java.io.IOException;

public class AiQuestionFactory {

    private final GeminiClient client;
    private int generatedCount = 0;   // plain counter, no Collections

    public AiQuestionFactory(GeminiClient client) {
        this.client = client;
    }

    public int getGeneratedCount() {
        return generatedCount;
    }

    /* ---------- difficulty guides (reasoning complexity) ---------- */

    static String subjectGuide(String subject) {
        if ("biology".equals(subject)) return "SPM Biology (Form 4/5 Malaysian syllabus)";
        if ("chemistry".equals(subject)) return "SPM Chemistry (Form 4/5 Malaysian syllabus)";
        if ("physics".equals(subject)) return "SPM Physics (Form 4/5 Malaysian syllabus)";
        if ("mathematics".equals(subject)) return "SPM Mathematics (Form 4/5 Malaysian syllabus)";
        if ("history".equals(subject)) return "SPM Sejarah (Form 4/5 Malaysian syllabus)";
        return subject;
    }

    static String difficultyGuide(String difficulty) {
        if ("easy".equals(difficulty)) {
            return "basic understanding only: simple concepts, familiar wording, "
                    + "approximately ONE logical step and ONE main constraint. "
                    + "Most students should answer correctly on the first try.";
        }
        if ("medium".equals(difficulty)) {
            return "application and reasoning: approximately 2-3 clues or constraints that "
                    + "must be COMBINED, requiring the student to connect information and "
                    + "eliminate unsuitable options. Not a simple recall question.";
        }
        if ("hard".equals(difficulty)) {
            return "advanced logical reasoning: approximately 4-6 INTERACTING constraints, "
                    + "multiple characters or elements with conditional relationships, "
                    + "requiring several steps of deduction (multi-step elimination, "
                    + "if-this-then-that reasoning). Design it like a logic puzzle grounded "
                    + "in the subject matter. Difficulty must come from reasoning "
                    + "complexity, not from question length.";
        }
        return difficulty;
    }

    /**
     * Generate ONE question for subject + difficulty.
     * exclude: questions already asked this session (plain array of texts).
     */
    public MCQQuestion generate(String subject, String difficulty, String[] exclude)
            throws IOException, InterruptedException, ValidationException {

        StringBuilder p = new StringBuilder();
        p.append("You write multiple-choice questions for SeatQuest, a study game for Malaysian students preparing for SPM exams.\n");
        p.append("Write ONE question for the subject \"").append(subjectGuide(subject)).append("\".\n");
        p.append("STRICT SYLLABUS RULE: the question must be based ONLY on the SPM (Sijil Pelajaran Malaysia) syllabus, Form 4 or Form 5, Malaysian secondary school curriculum (KSSM). Do NOT use university-level content, topics from other curricula, or anything outside the Form 4/5 SPM syllabus.\n");
        boolean isHistory = "history".equals(subject);
        if (isHistory) {
            p.append("LANGUAGE RULE: This is Sejarah. Write the ENTIRE question, ALL FOUR options, ALL THREE hints, the explanation AND the correct answer in BAHASA MELAYU (proper formal BM used in the SPM Sejarah exam, e.g. use terms like \"Perlembagaan\", \"dasar\", \"sekatan\"). Do NOT use English anywhere in the visible content.\n");
        } else {
            p.append("LANGUAGE RULE: Write the question, options, hints, explanation and correct answer in ENGLISH.\n");
        }
        p.append("The difficulty is \"").append(difficulty).append("\". Requirements: ").append(difficultyGuide(difficulty)).append("\n");
        p.append("The question, options and explanation must match that difficulty level.\n");

        if (exclude != null && exclude.length > 0) {
            p.append("Do NOT repeat any of these previously asked questions:\n");
            int shown = 0;
            for (int i = 0; i < exclude.length && shown < 12; i++) {
                if (exclude[i] != null && !exclude[i].isBlank()) {
                    p.append("- ").append(exclude[i].replace('\n', ' ')).append("\n");
                    shown++;
                }
            }
        }

        p.append("Generate the THREE hints together with the question, in the same response:\n");
        p.append("- hint 1: a gentle clue that encourages thinking.\n");
        p.append("- hint 2: a more specific clue that narrows down the possible answer.\n");
        p.append("- hint 3: a strong clue that guides the player WITHOUT directly revealing the answer whenever possible.\n");
        p.append("The explanation must clearly teach why the correct answer is correct and why the others are wrong.\n");
        if (isHistory) {
            p.append("Write in clear, formal Bahasa Melayu suitable for a 16-17 year old SPM Sejarah student.\n");
        } else {
            p.append("Write in clear, friendly English suitable for a 16-17 year old student.\n");
        }
        p.append("CRITICAL: the \"correctAnswer\" value must be EXACTLY one of the four option strings, copied character for character.\n");
        p.append("Reply with ONLY this JSON — no markdown fences, no extra text:\n");
        p.append("{\"question\": \"...\", \"options\": [\"A\",\"B\",\"C\",\"D\"], \"correctAnswer\": \"...\", ");
        p.append("\"hints\": [\"h1\",\"h2\",\"h3\"], \"explanation\": \"...\"}");

        String reply = client.generate(prompt(p));
        generatedCount++;
        try {
            return parseAndValidate(reply, subject, difficulty);
        } catch (ValidationException e) {
            // retry once: Gemini occasionally paraphrases the correct answer
            // or sends malformed JSON — a second request usually succeeds
            System.out.println("[AI] retrying after rejection: " + e.getMessage());
            String second = client.generate(prompt(p));
            generatedCount++;
            return parseAndValidate(second, subject, difficulty);
        }
    }

    private static String prompt(StringBuilder p) {
        /* StringBuilder.toString() — kept as a tiny helper for clarity */
        return p.toString();
    }

    /**
     * Parse whatever Gemini put in the "hints" field into a clean
     * String[3]. Structurally supported inputs:
     *   1. an array of three plain strings:        ["a","b","c"]
     *   2. an array of three labelled objects:     [{"h1":"a"},{"h2":"b"},{"h3":"c"}]
     *      (also accepts keys "hint"/"text"/"1"/"2"/"3")
     *   3. an object containing a "hints" array:   {"hints":[...]} — either shape above
     *      (also an object with h1/h2/h3 keys directly)
     * Extra fields are ignored; escaped quotes and commas inside hint
     * text survive intact (Json.getArray is escape-aware); missing
     * hints return fewer than 3 so the caller can decide.
     */
    static String[] normalizeHints(String[] rawHints) {
        /* case 3: a single element that is itself an object containing hints */
        if (rawHints.length == 1 && rawHints[0] != null && rawHints[0].startsWith("{")) {
            String obj = rawHints[0];
            String[] nested = Json.getArray(obj, "hints");
            if (nested.length >= 3) {
                return normalizeHints(nested); // recurse into the real array
            }
            /* object with h1/h2/h3 keys directly */
            String a = Json.getString(obj, "h1");
            String b = Json.getString(obj, "h2");
            String c = Json.getString(obj, "h3");
            if (a != null && b != null && c != null) {
                return new String[]{stripSelfLabel(a).trim(), stripSelfLabel(b).trim(), stripSelfLabel(c).trim()};
            }
        }

        /* cases 1 & 2: per-element */
        String[] out = new String[rawHints.length];
        for (int i = 0; i < rawHints.length; i++) {
            String el = rawHints[i] == null ? "" : rawHints[i].trim();
            if (el.startsWith("{")) {
                /* labelled hint object — extract the first string value */
                String text = firstStringValue(el);
                out[i] = text == null ? "" : stripSelfLabel(text).trim();
            } else {
                /* plain string — Gemini sometimes writes its own labels
                   ("h1: ...", "Hint 2: ...") into the text; strip them so
                   players never see internal numbering */
                out[i] = stripSelfLabel(el);
            }
        }
        return out;
    }

    /** remove a leading self-label ("h1:", "h2:", "Hint 3:", "\": \"", "1 -" …) */
    static String stripSelfLabel(String h) {
        if (h == null) return "";
        String out = h.replaceFirst("(?i)^\\s*(h[123]|hint)\\s*[1-3]?\\s*[:.\\-–]?\\s*", "");
        /* Gemini also sometimes emits an orphan key-colon prefix: ": \"text\""
           — strip the prefix AND the orphan trailing quote it leaves behind */
        out = out.replaceFirst("^\\s*\"?\\s*:\\s*\"?\\s*", "");
        if (out.endsWith("\"") && !out.startsWith("\"")) {
            out = out.substring(0, out.length() - 1);
        }
        return out;
    }

    /** the value of the first string-valued key in a flat JSON object */
    private static String firstStringValue(String obj) {
        for (String key : new String[]{"h1", "h2", "h3", "hint", "text"}) {
            String v = Json.getString(obj, key);
            if (v != null && !v.isBlank()) return v;
        }
        /* fall back to any string value present */
        for (String key : new String[]{"a", "b", "c", "1", "2", "3"}) {
            String v = Json.getString(obj, key);
            if (v != null && !v.isBlank()) return v;
        }
        return null;
    }

    /** parse the reply JSON and enforce every quality rule; throws ValidationException */
    MCQQuestion parseAndValidate(String reply, String subject, String difficulty)
            throws ValidationException {

        /* strip markdown fences if Gemini added them despite instructions */
        String cleaned = reply.trim();
        /* GeminiClient returns the reply as a RAW JSON string literal
           (quotes included, escapes intact) so downstream unescaping
           happens exactly once. Unwrap that outer string first. */
        if (cleaned.startsWith("\"") && cleaned.endsWith("\"") && cleaned.length() >= 2) {
            String inner = Json.unquoteFirst(cleaned);
            if (inner != null && inner.contains("question")) cleaned = inner.trim();
        }
        if (cleaned.startsWith("```")) {
            int firstNL = cleaned.indexOf('\n');
            int lastFence = cleaned.lastIndexOf("```");
            if (firstNL > 0 && lastFence > firstNL) {
                cleaned = cleaned.substring(firstNL + 1, lastFence).trim();
            }
        }
        /* keep only the JSON object if surrounded by prose */
        int braceStart = cleaned.indexOf('{');
        int braceEnd = cleaned.lastIndexOf('}');
        if (braceStart >= 0 && braceEnd > braceStart) {
            cleaned = cleaned.substring(braceStart, braceEnd + 1);
        }

        String question = Json.getString(cleaned, "question");
        String[] options = Json.getArray(cleaned, "options");
        String correctAnswer = Json.getString(cleaned, "correctAnswer");
        String[] hints = normalizeHints(Json.getArray(cleaned, "hints"));
        String explanation = Json.getString(cleaned, "explanation");

        if (question == null || question.trim().length() < 5) {
            throw new ValidationException("AI question text missing or too short.");
        }
        if (options.length != 4) {
            throw new ValidationException("AI question must have exactly 4 options.");
        }
        for (int i = 0; i < options.length; i++) {
            if (options[i] == null || options[i].isBlank()) {
                throw new ValidationException("AI question has an empty option.");
            }
            for (int j = i + 1; j < options.length; j++) {
                if (options[i].trim().equalsIgnoreCase(options[j].trim())) {
                    throw new ValidationException("AI question options contain duplicates.");
                }
            }
        }
        /* match the answer tolerantly: Gemini sometimes returns the
           correct option with extra wording, different case or stray
           spaces — reject only when it matches NO option at all */
        boolean answerInOptions = false;
        if (correctAnswer != null) {
            for (String o : options) {
                if (normalize(o).equals(normalize(correctAnswer))) {
                    answerInOptions = true;
                    correctAnswer = o; // keep the option's exact text for grading
                    break;
                }
            }
        }
        if (!answerInOptions) {
            throw new ValidationException("AI correctAnswer does not match any option.");
        }
        if (hints.length != 3) {
            throw new ValidationException("AI question must have exactly 3 hints.");
        }
        for (int i = 0; i < hints.length; i++) {
            if (hints[i] == null || hints[i].isBlank()) {
                throw new ValidationException("AI hint " + (i + 1) + " is empty.");
            }
        }
        if (explanation == null || explanation.trim().length() < 10) {
            throw new ValidationException("AI explanation missing or too short.");
        }

        String id = "ai-" + System.currentTimeMillis() + "-" + generatedCount;
        return new MCQQuestion(id, subject, difficulty,
                question.trim(), options, correctAnswer.trim(),
                explanation.trim(),
                new String[]{hints[0].trim(), hints[1].trim(), hints[2].trim()});
    }

    /** case- and punctuation-insensitive comparison for answer matching */
    private static String normalize(String s) {
        return s == null ? "" : s.trim().toLowerCase().replaceAll("[\\s.,;:!?\"']+", "");
    }
}

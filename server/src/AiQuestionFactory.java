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
        p.append("Write in clear, friendly English suitable for a 16-17 year old student.\n");
        p.append("Reply with ONLY this JSON — no markdown fences, no extra text:\n");
        p.append("{\"question\": \"...\", \"options\": [\"A\",\"B\",\"C\",\"D\"], \"correctAnswer\": \"...\", ");
        p.append("\"hints\": [\"h1\",\"h2\",\"h3\"], \"explanation\": \"...\"}");

        String reply = client.generate(prompt(p));
        generatedCount++;
        return parseAndValidate(reply, subject, difficulty);
    }

    private static String prompt(StringBuilder p) {
        /* StringBuilder.toString() — kept as a tiny helper for clarity */
        return p.toString();
    }

    /** parse the reply JSON and enforce every quality rule; throws ValidationException */
    MCQQuestion parseAndValidate(String reply, String subject, String difficulty)
            throws ValidationException {

        /* strip markdown fences if Gemini added them despite instructions */
        String cleaned = reply.trim();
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
        String[] hints = Json.getArray(cleaned, "hints");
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
        boolean answerInOptions = false;
        for (String o : options) {
            if (correctAnswer != null && correctAnswer.equals(o)) answerInOptions = true;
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
}

/* ============================================================
   MCQQuestion — a multiple-choice question with 4 options,
   3 progressive hints and an explanation.
   ============================================================ */
public class MCQQuestion extends Question {
    private final String[] hints;   // plain array, exactly 3

    public MCQQuestion(String id, String subject, String difficulty, String text,
                       String[] options, String correctAnswer, String explanation, String[] hints) {
        super(id, subject, difficulty, text, options, correctAnswer, explanation);
        this.hints = hints;
    }

    /** how many hints exist (server sends all; the frontend reveals progressively) */
    public int totalHints() {
        return hints.length;
    }

    @Override
    public String[] hintsFor(int attempt) {
        /* attempt 1 → hint 1, attempt 2 → hints 1-2, attempt 3 → all three */
        int n = Math.max(0, Math.min(attempt, hints.length));
        String[] out = new String[n];
        for (int i = 0; i < n; i++) out[i] = hints[i];
        return out;
    }

    @Override
    public boolean validate() {
        if (text == null || text.length() < 5) return false;
        if (options == null || options.length != 4) return false;
        boolean answerInOptions = false;
        for (String o : options) {
            if (correctAnswer != null && correctAnswer.equals(o)) answerInOptions = true;
        }
        if (!answerInOptions) return false;
        if (hints == null || hints.length != 3) return false;
        return explanation != null && explanation.length() >= 5;
    }

    @Override
    public String toFileLine() {
        StringBuilder opts = new StringBuilder();
        for (int i = 0; i < options.length; i++) {
            if (i > 0) opts.append(";;");
            opts.append(options[i]);
        }
        StringBuilder hs = new StringBuilder();
        for (int i = 0; i < hints.length; i++) {
            if (i > 0) hs.append(";;");
            hs.append(hints[i]);
        }
        return "MCQ|" + id + "|" + subject + "|" + difficulty + "|" + text + "|"
                + opts + "|" + correctAnswer + "|" + explanation + "|" + hs;
    }
}

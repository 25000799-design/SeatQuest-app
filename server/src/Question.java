/* ============================================================
   Question — abstract parent of every quiz question.
   Subclasses override hintsFor() / validate() (polymorphism).
   ============================================================ */
public abstract class Question {
    protected final String id;
    protected final String subject;
    protected final String difficulty;   // easy | medium | hard
    protected final String text;
    protected final String[] options;    // plain array, exactly 4
    protected final String correctAnswer;
    protected final String explanation;

    protected Question(String id, String subject, String difficulty, String text,
                       String[] options, String correctAnswer, String explanation) {
        this.id = id;
        this.subject = subject;
        this.difficulty = difficulty;
        this.text = text;
        this.options = options;
        this.correctAnswer = correctAnswer;
        this.explanation = explanation;
    }

    public String getId() { return id; }
    public String getSubject() { return subject; }
    public String getDifficulty() { return difficulty; }
    public String getText() { return text; }
    public String getCorrectAnswer() { return correctAnswer; }
    public String getExplanation() { return explanation; }
    public String[] getOptions() { return options; }

    public boolean isCorrect(String answer) {
        return correctAnswer.equals(answer);
    }

    /** progressive hints — one per wrong attempt, never the answer */
    public abstract String[] hintsFor(int attempt);

    /** every subclass validates itself differently */
    public abstract boolean validate();

    /** 'MCQ|id|subject|difficulty|text|opt1;;opt2;;opt3;;opt4|answer|explanation|hint1;;hint2;;hint3' */
    public abstract String toFileLine();

    /** rebuild from a questions.txt line — null on unknown type/bad data */
    public static Question fromFileLine(String line) {
        if (line == null) return null;
        String[] p = line.split("\\|", -1);
        if (p.length != 9) return null;
        if (!"MCQ".equals(p[0])) return null;
        String[] opts = p[5].split(";;");
        String[] hints = p[8].split(";;");
        return new MCQQuestion(p[1], p[2], p[3], p[4], opts, p[6], p[7], hints);
    }
}

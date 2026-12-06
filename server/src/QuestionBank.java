/* ============================================================
   QuestionBank — plain-array storage of questions, seeded from
   data/questions.txt on first run (auto-creates the file from
   the built-in DEFAULT bank so a fresh checkout just works).
   ============================================================ */
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class QuestionBank {
    public static final int MAX_QUESTIONS = 400;

    private final Question[] questions = new Question[MAX_QUESTIONS];
    private int questionCount = 0;
    private final String filePath;

    public QuestionBank(String filePath) throws IOException {
        this.filePath = filePath;
        load();
        if (questionCount == 0) {
            seed();
        }
    }

    private void load() throws IOException {
        try (BufferedReader in = new BufferedReader(new FileReader(filePath))) {
            String line;
            while ((line = in.readLine()) != null) {
                if (line.isBlank()) continue;
                Question q = Question.fromFileLine(line);
                if (q != null && questionCount < MAX_QUESTIONS) {
                    questions[questionCount++] = q;
                }
            }
        } catch (java.io.FileNotFoundException e) {
            // first run: no file yet
        }
    }

    private void saveAll() throws IOException {
        try (BufferedWriter out = new BufferedWriter(new FileWriter(filePath))) {
            for (int i = 0; i < questionCount; i++) {
                out.write(questions[i].toFileLine());
                out.newLine();
            }
        }
    }

    /** first-run seed so the server has content out of the box */
    private void seed() throws IOException {
        add(new MCQQuestion("q1", "biology", "easy",
                "Which organelle is known as the \"powerhouse of the cell\"?",
                new String[]{"Ribosome", "Mitochondrion", "Nucleus", "Chloroplast"},
                "Mitochondrion",
                "Mitochondria release energy from glucose through respiration.",
                new String[]{"It has its own DNA.", "Think of energy release.", "Its name starts with M."}));
        add(new MCQQuestion("q2", "chemistry", "easy",
                "What is the chemical symbol for potassium?",
                new String[]{"P", "Po", "K", "Pt"},
                "K",
                "K comes from 'kalium', the Latin name for potassium.",
                new String[]{"It is not P — that is phosphorus.", "One letter only.", "Think of the Latin word kalium."}));
        add(new MCQQuestion("q3", "physics", "easy",
                "What is the SI unit of force?",
                new String[]{"Joule", "Watt", "Newton", "Pascal"},
                "Newton",
                "Force = mass × acceleration, measured in newtons (N).",
                new String[]{"It is named after a famous scientist.", "Not a unit of energy or power.", "An apple story might help."}));
        add(new MCQQuestion("q4", "mathematics", "easy",
                "Solve: 3x + 6 = 21. What is the value of x?",
                new String[]{"3", "5", "7", "9"},
                "5",
                "3x = 15, so x = 5.",
                new String[]{"Subtract 6 from both sides first.", "Then divide by 3.", "The answer is between 4 and 6."}));
        add(new MCQQuestion("q5", "history", "easy",
                "Who led the struggle for Malaya's independence and became its first Prime Minister?",
                new String[]{"Tunku Abdul Rahman", "Datuk Onn Jaafar", "Tun Abdul Razak", "Dato' Sri Najib"},
                "Tunku Abdul Rahman",
                "Tunku Abdul Rahman Putra Al-Haj is Malaysia's first Prime Minister.",
                new String[]{"His title was 'Tunku'.", "He is called Bapa Kemerdekaan (Father of Independence).", "His first name starts with A."}));
        saveAll();
    }

    private void add(Question q) {
        if (questionCount < MAX_QUESTIONS) {
            questions[questionCount++] = q;
        }
    }

    /** one random question for subject+difficulty, excluding asked ids; null if none left */
    public Question pick(String subject, String difficulty, String[] excludeIds) {
        int n = 0;
        for (int i = 0; i < questionCount; i++) {
            Question q = questions[i];
            if (!q.getSubject().equals(subject) || !q.getDifficulty().equals(difficulty)) continue;
            if (contains(excludeIds, q.getId())) continue;
            n++;
        }
        if (n == 0) return null;
        int target = (int) (Math.random() * n);
        for (int i = 0; i < questionCount; i++) {
            Question q = questions[i];
            if (!q.getSubject().equals(subject) || !q.getDifficulty().equals(difficulty)) continue;
            if (contains(excludeIds, q.getId())) continue;
            if (target-- == 0) return q;
        }
        return null;
    }

    private static boolean contains(String[] arr, String value) {
        if (arr == null) return false;
        for (String s : arr) {
            if (s != null && s.equals(value)) return true;
        }
        return false;
    }

    public int count() { return questionCount; }
}

/* ============================================================
   GameRecord — one completed game (10/10 boarded), stored as a
   row in records.txt and in each Student's plain array.
   ============================================================ */
public class GameRecord {
    public final String date;          // 'YYYY-MM-DD'
    public final String studentId;
    public final String subject;
    public final String subjectName;
    public final int scorePercent;
    public final int boarded;
    public final int questionsAnswered;
    public final int correctAnswers;

    public GameRecord(String date, String studentId, String subject, String subjectName,
                      int scorePercent, int boarded, int questionsAnswered, int correctAnswers) {
        this.date = date;
        this.studentId = studentId;
        this.subject = subject;
        this.subjectName = subjectName;
        this.scorePercent = scorePercent;
        this.boarded = boarded;
        this.questionsAnswered = questionsAnswered;
        this.correctAnswers = correctAnswers;
    }

    /** 'date|studentId|subject|subjectName|scorePercent|boarded|questionsAnswered|correctAnswers' */
    public String toFileLine() {
        return date + "|" + studentId + "|" + subject + "|" + subjectName + "|"
                + scorePercent + "|" + boarded + "|" + questionsAnswered + "|" + correctAnswers;
    }

    /** rebuild from a records.txt line — null on bad data */
    public static GameRecord fromFileLine(String line) {
        if (line == null) return null;
        String[] p = line.split("\\|", -1);
        if (p.length != 8) return null;
        try {
            return new GameRecord(p[0], p[1], p[2], p[3],
                    Integer.parseInt(p[4]), Integer.parseInt(p[5]),
                    Integer.parseInt(p[6]), Integer.parseInt(p[7]));
        } catch (NumberFormatException e) {
            return null;
        }
    }
}

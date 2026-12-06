/* ============================================================
   Student — the one concrete role in SeatQuest.

   Stores the student's game records as a PLAIN ARRAY with a
   counter (assignment restriction: no Java Collections).
   ============================================================ */
public class Student extends User {
    public static final int MAX_RECORDS = 500;

    private GameRecord[] records = new GameRecord[MAX_RECORDS];
    private int recordCount = 0;

    public Student(String id, String username, String passwordHash, String name) {
        super(id, username, passwordHash, name);
    }

    /** convenience constructor used when loading from file (records added later) */
    public Student(String id, String username, String passwordHash) {
        super(id, username, passwordHash, username);
    }

    public int getRecordCount() { return recordCount; }

    public GameRecord getRecord(int index) {
        if (index < 0 || index >= recordCount) return null;
        return records[index];
    }

    /** returns false when the array is full (caller turns this into an exception) */
    public boolean addRecord(GameRecord r) {
        if (recordCount >= MAX_RECORDS) return false;
        records[recordCount++] = r;
        return true;
    }

    /** summary numbers for the Progress screen */
    public int totalGames() {
        int played = 0;
        for (int i = 0; i < recordCount; i++) played++;
        return played;
    }

    public int totalCorrect() {
        int sum = 0;
        for (int i = 0; i < recordCount; i++) sum += records[i].correctAnswers;
        return sum;
    }

    public int totalQuestions() {
        int sum = 0;
        for (int i = 0; i < recordCount; i++) sum += records[i].questionsAnswered;
        return sum;
    }

    @Override
    public String describe() {
        return "Student " + name + " (" + recordCount + " games played)";
    }

    @Override
    public String menu() {
        return "dashboard";
    }

    @Override
    public String toFileLine() {
        return "student|" + id + "|" + username + "|" + passwordHash + "|" + name;
    }
}

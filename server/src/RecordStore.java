/* ============================================================
   RecordStore — plain-array storage of game records, persisted
   to data/records.txt. Loads everything on startup; new records
   are appended to the file AND to the owning Student's array.
   ============================================================ */
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class RecordStore {
    public static final int MAX_RECORDS = 2000;

    private final GameRecord[] records = new GameRecord[MAX_RECORDS];
    private int recordCount = 0;
    private final String filePath;
    private final UserStore users;

    public RecordStore(String filePath, UserStore users) throws IOException {
        this.filePath = filePath;
        this.users = users;
        load();
    }

    private void load() throws IOException {
        try (BufferedReader in = new BufferedReader(new FileReader(filePath))) {
            String line;
            while ((line = in.readLine()) != null) {
                if (line.isBlank()) continue;
                GameRecord r = GameRecord.fromFileLine(line);
                if (r != null && recordCount < MAX_RECORDS) {
                    records[recordCount++] = r;
                    attachToStudent(r);
                }
            }
        } catch (java.io.FileNotFoundException e) {
            // first run: no file yet
        }
    }

    /** push the record into the owning student's own plain array */
    private void attachToStudent(GameRecord r) {
        User u = users.findById(r.studentId);
        if (u instanceof Student) {
            ((Student) u).addRecord(r);
        }
    }

    private void appendToFile(GameRecord r) throws IOException {
        try (BufferedWriter out = new BufferedWriter(new FileWriter(filePath, true))) {
            out.write(r.toFileLine());
            out.newLine();
        }
    }

    /** save a completed game; returns the stored record */
    public GameRecord add(GameRecord r) throws RepositoryFullException, IOException {
        if (recordCount >= MAX_RECORDS) {
            throw new RepositoryFullException("Record storage is full.");
        }
        records[recordCount++] = r;
        appendToFile(r);
        attachToStudent(r);
        return r;
    }

    /** all records of one student, into a fresh plain array */
    public GameRecord[] byStudent(String studentId) {
        int n = 0;
        for (int i = 0; i < recordCount; i++) {
            if (records[i].studentId.equals(studentId)) n++;
        }
        GameRecord[] out = new GameRecord[n];
        int j = 0;
        for (int i = 0; i < recordCount; i++) {
            if (records[i].studentId.equals(studentId)) out[j++] = records[i];
        }
        return out;
    }
}

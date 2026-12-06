/* ============================================================
   User — abstract parent of every account role.

   Plain fields only; no Java Collections anywhere in this
   project (assignment restriction). Subclasses override
   describe() and menu() to show polymorphism.
   ============================================================ */
public abstract class User {
    protected String id;
    protected String username;
    protected String passwordHash;   // simple hash, demo-grade
    protected String name;

    protected User(String id, String username, String passwordHash, String name) {
        this.id = id;
        this.username = username;
        this.passwordHash = passwordHash;
        this.name = name;
    }

    public String getId() { return id; }
    public String getUsername() { return username; }
    public String getName() { return name; }

    public boolean passwordMatches(String hash) {
        return this.passwordHash.equals(hash);
    }

    /** every subclass describes itself differently (polymorphism) */
    public abstract String describe();

    /** which home screen this role lands on */
    public abstract String menu();

    /** one line for the users.txt file */
    public abstract String toFileLine();

    /** rebuild a user from a stored line — returns null on bad data */
    public static User fromFileLine(String line) {
        if (line == null) return null;
        String[] p = line.split("\\|", -1);
        if (p.length != 5) return null;
        String role = p[0];
        if ("student".equals(role)) {
            return new Student(p[1], p[2], p[3], p[4]);
        }
        return null; // single role: only students are stored
    }
}

/* ============================================================
   UserStore — plain-array storage of users, persisted to
   data/users.txt. Loads on startup, appends on every signup.
   No Java Collections (assignment restriction).
   ============================================================ */
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;

public class UserStore {
    public static final int MAX_USERS = 200;

    private final User[] users = new User[MAX_USERS];
    private int userCount = 0;
    private final String filePath;
    private long idCounter = 0;

    public UserStore(String filePath) throws IOException {
        this.filePath = filePath;
        load();
    }

    private void load() throws IOException {
        try (BufferedReader in = new BufferedReader(new FileReader(filePath))) {
            String line;
            while ((line = in.readLine()) != null) {
                if (line.isBlank()) continue;
                User u = User.fromFileLine(line);
                if (u != null && userCount < MAX_USERS) {
                    users[userCount++] = u;
                }
            }
        } catch (java.io.FileNotFoundException e) {
            // first run: no file yet — start empty
        }
    }

    private void appendToFile(User u) throws IOException {
        try (BufferedWriter out = new BufferedWriter(new FileWriter(filePath, true))) {
            out.write(u.toFileLine());
            out.newLine();
        }
    }

    public User findByUsername(String username) {
        for (int i = 0; i < userCount; i++) {
            if (users[i].getUsername().equalsIgnoreCase(username)) return users[i];
        }
        return null;
    }

    public User findById(String id) {
        for (int i = 0; i < userCount; i++) {
            if (users[i].getId().equals(id)) return users[i];
        }
        return null;
    }

    public User login(String username, String password) throws InvalidCredentialsException {
        User u = findByUsername(username);
        if (u == null || !u.passwordMatches(password)) {
            throw new InvalidCredentialsException("Wrong username or password.");
        }
        return u;
    }

    public Student signup(String username, String password, String name)
            throws DuplicateUserException, ValidationException, RepositoryFullException, IOException {
        if (username == null || username.trim().length() < 3) {
            throw new ValidationException("Username must be at least 3 characters.");
        }
        if (password == null || password.length() < 6) {
            throw new ValidationException("Password must be at least 6 characters.");
        }
        if (findByUsername(username) != null) {
            throw new DuplicateUserException("That username is already taken.");
        }
        if (userCount >= MAX_USERS) {
            throw new RepositoryFullException("User storage is full.");
        }

        idCounter = Math.max(idCounter, userCount + 1);
        String id = "u" + (idCounter + 1);
        // keep ids unique even if the file had gaps
        while (findById(id) != null) {
            idCounter++;
            id = "u" + (idCounter + 1);
        }

        Student s = new Student(id, username.trim(), password, name == null || name.isBlank() ? username.trim() : name.trim());
        users[userCount++] = s;
        appendToFile(s);
        return s;
    }
}

/* ============================================================
   SeatQuestServer — the Java HTTP backend.

   JDK built-in com.sun.net.httpserver, no external libraries.
   Routes (all JSON):
     POST /api/signup        {username,password,name}
     POST /api/login         {username,password}
     GET  /api/question?subject=&difficulty=&exclude=a,b,c
     POST /api/generate-question   {subject,difficulty,previousQuestions[]}
                             — Gemini AI generation (AI integration)
     POST /api/records       {studentId,date,subject,subjectName,scorePercent,boarded,questionsAnswered,correctAnswers}
     GET  /api/records?studentId=
   Every handler catches the custom exceptions and converts
   them to proper HTTP status codes.

   Run:  java SeatQuestServer  (from server/src, after javac *)
   Port: 8080
   ============================================================ */
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.net.InetSocketAddress;

public class SeatQuestServer {

    private UserStore users;
    private RecordStore records;
    private QuestionBank questions;
    private AiQuestionFactory aiFactory;            // Gemini-backed questions (null when no key)
    private PreferenceGenerator preferenceFactory;  // Gemini-backed seat preferences (null when no key)

    public static void main(String[] args) throws IOException {
        new SeatQuestServer().start();
    }

    public void start() throws IOException {
        /* ---------- file I/O: load (and create) the data files ---------- */
        java.io.File dir = new java.io.File("data");
        if (!dir.exists()) dir.mkdirs();
        users = new UserStore("data/users.txt");
        records = new RecordStore("data/records.txt", users);
        questions = new QuestionBank("data/questions.txt");

        /* ---------- Gemini AI (optional): only wired when a key exists ---------- */
        GeminiClient gemini = new GeminiClient();
        if (gemini.isConfigured()) {
            aiFactory = new AiQuestionFactory(gemini);
            preferenceFactory = new PreferenceGenerator(gemini);
            System.out.println("Gemini AI enabled (model: " + gemini.getModel() + ")");
        } else {
            System.out.println("GEMINI_API_KEY not set - AI generation disabled, using question bank only");
        }

        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        /* browsers send an OPTIONS preflight before cross-origin POSTs;
           answer it before route dispatch so the deployed frontend works */
        server.createContext("/api", ex -> {
            if ("OPTIONS".equals(ex.getRequestMethod())) {
                ex.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                ex.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
                ex.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
                ex.sendResponseHeaders(204, -1);
                ex.close();
                return;
            }
            route(ex);
        });
        /* null executor = requests handled on the dispatcher thread,
           avoiding java.util.* entirely per the assignment restriction */
        server.setExecutor(null);
        server.start();
        System.out.println("SeatQuest backend running on http://localhost:8080");
        System.out.println("users.txt loaded: " + "ok, questions: " + questions.count());
    }

    /* ---------- helpers ---------- */

    private void sendJson(HttpExchange ex, int status, String json) throws IOException {
        byte[] body = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        ex.sendResponseHeaders(status, body.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(body);
        }
    }

    private String readBody(HttpExchange ex) throws IOException {
        try (InputStream in = ex.getRequestBody()) {
            byte[] all = in.readAllBytes();
            return new String(all, StandardCharsets.UTF_8);
        }
    }

    private String queryParam(HttpExchange ex, String key) {
        String q = ex.getRequestURI().getRawQuery();
        if (q == null) return null;
        for (String pair : q.split("&")) {
            String[] kv = pair.split("=", 2);
            if (kv.length == 2 && kv[0].equals(key)) {
                try {
                    return java.net.URLDecoder.decode(kv[1], StandardCharsets.UTF_8);
                } catch (Exception e) {
                    return kv[1];
                }
            }
        }
        return null;
    }

    /* ---------- routes ---------- */

    /** dispatch a non-OPTIONS /api request to its handler by path */
    private void route(HttpExchange ex) throws IOException {
        String path = ex.getRequestURI().getPath();
        if (path.startsWith("/api/signup")) handleSignup(ex);
        else if (path.startsWith("/api/login")) handleLogin(ex);
        else if (path.startsWith("/api/question")) handleQuestion(ex);
        else if (path.startsWith("/api/generate-question")) handleGenerateQuestion(ex);
        else if (path.startsWith("/api/generate-preferences")) handlePreferences(ex);
        else if (path.startsWith("/api/records")) handleRecords(ex);
        else if (path.startsWith("/api/ping")) handlePing(ex);
        else sendJson(ex, 404, Json.obj("error", Json.str("Unknown endpoint.")));
    }

    private void handlePing(HttpExchange ex) throws IOException {
        sendJson(ex, 200, Json.obj("status", Json.str("ok"), "questions", Json.num(questions.count())));
    }

    private void handleSignup(HttpExchange ex) throws IOException {
        if (!ex.getRequestMethod().equals("POST")) {
            sendJson(ex, 405, Json.obj("error", Json.str("Only POST is allowed.")));
            return;
        }
        String body = readBody(ex);
        String username = Json.getString(body, "username");
        String password = Json.getString(body, "password");
        String name = Json.getString(body, "name");
        try {
            Student s = users.signup(username, password, name);
            sendJson(ex, 201, Json.obj(
                    "id", Json.str(s.getId()),
                    "username", Json.str(s.getUsername()),
                    "name", Json.str(s.getName()),
                    "role", Json.str("student"),
                    "home", Json.str(s.menu())));
        } catch (ValidationException e) {
            sendJson(ex, 400, Json.obj("error", Json.str(e.getMessage())));
        } catch (DuplicateUserException e) {
            sendJson(ex, 409, Json.obj("error", Json.str(e.getMessage())));
        } catch (RepositoryFullException e) {
            sendJson(ex, 500, Json.obj("error", Json.str(e.getMessage())));
        }
    }

    private void handleLogin(HttpExchange ex) throws IOException {
        if (!ex.getRequestMethod().equals("POST")) {
            sendJson(ex, 405, Json.obj("error", Json.str("Only POST is allowed.")));
            return;
        }
        String body = readBody(ex);
        String username = Json.getString(body, "username");
        String password = Json.getString(body, "password");
        try {
            User u = users.login(username, password);
            sendJson(ex, 200, Json.obj(
                    "id", Json.str(u.getId()),
                    "username", Json.str(u.getUsername()),
                    "name", Json.str(u.getName()),
                    "role", Json.str("student"),
                    "home", Json.str(u.menu()),
                    "description", Json.str(u.describe())));
        } catch (InvalidCredentialsException e) {
            sendJson(ex, 401, Json.obj("error", Json.str(e.getMessage())));
        }
    }

    private void handleQuestion(HttpExchange ex) throws IOException {
        if (!ex.getRequestMethod().equals("GET")) {
            sendJson(ex, 405, Json.obj("error", Json.str("Only GET is allowed.")));
            return;
        }
        String subject = queryParam(ex, "subject");
        String difficulty = queryParam(ex, "difficulty");
        String excludeRaw = queryParam(ex, "exclude");
        String[] exclude = excludeRaw == null || excludeRaw.isBlank()
                ? new String[0] : excludeRaw.split(",");

        try {
            if (subject == null) throw new ValidationException("Missing subject.");
            if (difficulty == null) throw new ValidationException("Missing difficulty.");
            if (!subject.matches("biology|chemistry|physics|mathematics|history")) {
                throw new ValidationException("Invalid subject.");
            }
            if (!difficulty.matches("easy|medium|hard")) {
                throw new ValidationException("Invalid difficulty.");
            }

            Question q = questions.pick(subject, difficulty, exclude);
            if (q == null) {
                /* bank exhausted for this combo — allow repeats */
                q = questions.pick(subject, difficulty, new String[0]);
            }
            if (q == null) {
                sendJson(ex, 404, Json.obj("error", Json.str("No questions available for this subject and difficulty.")));
                return;
            }

            String[] hints = q.hintsFor(q instanceof MCQQuestion ? ((MCQQuestion) q).totalHints() : 0);
            sendJson(ex, 200, Json.obj(
                    "id", Json.str(q.getId()),
                    "subject", Json.str(q.getSubject()),
                    "difficulty", Json.str(q.getDifficulty()),
                    "question", Json.str(q.getText()),
                    "options", Json.arr(wrap(q.getOptions())),
                    "correctAnswer", Json.str(q.getCorrectAnswer()),
                    "hints", Json.arr(wrap(hints)),
                    "explanation", Json.str(q.getExplanation()),
                    "type", Json.str(q.getClass().getSimpleName())));
        } catch (ValidationException e) {
            sendJson(ex, 400, Json.obj("error", Json.str(e.getMessage())));
        }
    }

    /* ---------- AI character seating preferences (Gemini) ---------- */

    private void handlePreferences(HttpExchange ex) throws IOException {
        if (!ex.getRequestMethod().equals("POST")) {
            sendJson(ex, 405, Json.obj("error", Json.str("Only POST is allowed.")));
            return;
        }
        if (preferenceFactory == null) {
            sendJson(ex, 503, Json.obj("error", Json.str("AI preferences are not configured on the server.")));
            return;
        }

        try {
            String[] types = preferenceFactory.generateAll("session");
            /* characterIds are fixed and known; build parallel JSON arrays */
            String[] ids = new String[]{"mai", "leo", "zara", "sam", "adli", "nina", "omar", "priya", "qistina", "ravi"};
            sendJson(ex, 200, Json.obj(
                    "characterIds", Json.arr(wrap(ids)),
                    "preferences", Json.arr(wrap(types))));
        } catch (ValidationException e) {
            System.out.println("[AI] preferences rejected: " + e.getMessage());
            sendJson(ex, 502, Json.obj("error", Json.str(e.getMessage())));
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) Thread.currentThread().interrupt();
            System.out.println("[AI] preferences failed: " + e.getClass().getSimpleName());
            sendJson(ex, 502, Json.obj("error", Json.str("The AI preference generator is unavailable right now.")));
        } catch (RuntimeException e) {
            // never let a solver crash kill the exchange — the connection
            // would close with no response and the browser shows a cryptic
            // "not valid JSON" error instead of falling back gracefully
            System.out.println("[AI] preferences crashed: " + e);
            sendJson(ex, 502, Json.obj("error", Json.str("The AI preference generator hit an unexpected error.")));
        }
    }

    /* ---------- AI question generation (Gemini) ---------- */

    private void handleGenerateQuestion(HttpExchange ex) throws IOException {
        if (!ex.getRequestMethod().equals("POST")) {
            sendJson(ex, 405, Json.obj("error", Json.str("Only POST is allowed.")));
            return;
        }
        if (aiFactory == null) {
            sendJson(ex, 503, Json.obj("error", Json.str("AI generation is not configured on the server.")));
            return;
        }

        String body = readBody(ex);
        String subject = Json.getString(body, "subject");
        String difficulty = Json.getString(body, "difficulty");
        String[] previous = Json.getArray(body, "previousQuestions");

        try {
            if (subject == null || !subject.matches("biology|chemistry|physics|mathematics|history")) {
                throw new ValidationException("Invalid subject.");
            }
            if (difficulty == null || !difficulty.matches("easy|medium|hard")) {
                throw new ValidationException("Invalid difficulty.");
            }
        } catch (ValidationException e) {
            /* request problem (client's fault) → 400, not 502 */
            sendJson(ex, 400, Json.obj("error", Json.str(e.getMessage())));
            return;
        }

        try {
            MCQQuestion q = aiFactory.generate(subject, difficulty, previous);
            sendJson(ex, 200, Json.obj(
                    "id", Json.str(q.getId()),
                    "subject", Json.str(q.getSubject()),
                    "difficulty", Json.str(q.getDifficulty()),
                    "question", Json.str(q.getText()),
                    "options", Json.arr(wrap(q.getOptions())),
                    "correctAnswer", Json.str(q.getCorrectAnswer()),
                    "hints", Json.arr(wrap(q.hintsFor(q.totalHints()))),
                    "explanation", Json.str(q.getExplanation()),
                    "type", Json.str("ai")));
        } catch (ValidationException e) {
            /* AI output failed validation → 502 so the frontend falls back */
            System.out.println("[AI] generation rejected: " + e.getMessage());
            sendJson(ex, 502, Json.obj("error", Json.str(e.getMessage())));
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) Thread.currentThread().interrupt();
            System.out.println("[AI] generation failed: " + e.getClass().getSimpleName());
            sendJson(ex, 502, Json.obj("error", Json.str("The AI question generator is unavailable right now.")));
        }
    }

    private static String[] wrap(String[] values) {
        String[] out = new String[values.length];
        for (int i = 0; i < values.length; i++) out[i] = Json.str(values[i]);
        return out;
    }

    private void handleRecords(HttpExchange ex) throws IOException {
        if (ex.getRequestMethod().equals("POST")) {
            String body = readBody(ex);
            String studentId = Json.getString(body, "studentId");
            String date = Json.getString(body, "date");
            String subject = Json.getString(body, "subject");
            String subjectName = Json.getString(body, "subjectName");
            String scoreRaw = Json.getString(body, "scorePercent");
            String boardedRaw = Json.getString(body, "boarded");
            String answeredRaw = Json.getString(body, "questionsAnswered");
            String correctRaw = Json.getString(body, "correctAnswers");

            try {
                if (studentId == null || users.findById(studentId) == null) {
                    throw new ValidationException("Unknown studentId.");
                }
                if (date == null || !date.matches("\\d{4}-\\d{2}-\\d{2}")) {
                    throw new ValidationException("date must be YYYY-MM-DD.");
                }
                if (subject == null || subject.isBlank()) throw new ValidationException("Missing subject.");
                int score = parseInt(scoreRaw, "scorePercent");
                int boarded = parseInt(boardedRaw, "boarded");
                int answered = parseInt(answeredRaw, "questionsAnswered");
                int correct = parseInt(correctRaw, "correctAnswers");

                GameRecord r = records.add(new GameRecord(
                        date, studentId, subject,
                        subjectName == null ? subject : subjectName,
                        score, boarded, answered, correct));
                sendJson(ex, 201, Json.obj("saved", Json.bool(true), "date", Json.str(r.date)));
            } catch (ValidationException e) {
                sendJson(ex, 400, Json.obj("error", Json.str(e.getMessage())));
            } catch (RepositoryFullException e) {
                sendJson(ex, 500, Json.obj("error", Json.str(e.getMessage())));
            }
            return;
        }

        if (ex.getRequestMethod().equals("GET")) {
            String studentId = queryParam(ex, "studentId");
            if (studentId == null) {
                sendJson(ex, 400, Json.obj("error", Json.str("Missing studentId.")));
                return;
            }
            User u = users.findById(studentId);
            if (u == null) {
                sendJson(ex, 404, Json.obj("error", Json.str("Unknown student.")));
                return;
            }
            GameRecord[] list = records.byStudent(studentId);
            String[] items = new String[list.length];
            for (int i = 0; i < list.length; i++) {
                GameRecord r = list[i];
                items[i] = Json.obj(
                        "date", Json.str(r.date),
                        "subject", Json.str(r.subject),
                        "subjectName", Json.str(r.subjectName),
                        "scorePercent", Json.num(r.scorePercent),
                        "boarded", Json.num(r.boarded),
                        "questionsAnswered", Json.num(r.questionsAnswered),
                        "correctAnswers", Json.num(r.correctAnswers));
            }
            Student s = (Student) u;
            sendJson(ex, 200, Json.obj(
                    "studentId", Json.str(s.getId()),
                    "name", Json.str(s.getName()),
                    "totalGames", Json.num(s.totalGames()),
                    "totalCorrect", Json.num(s.totalCorrect()),
                    "totalQuestions", Json.num(s.totalQuestions()),
                    "records", Json.arr(items)));
            return;
        }

        sendJson(ex, 405, Json.obj("error", Json.str("Only GET or POST are allowed.")));
    }

    private int parseInt(String raw, String field) throws ValidationException {
        if (raw == null) throw new ValidationException("Missing " + field + ".");
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            throw new ValidationException(field + " must be a number.");
        }
    }
}

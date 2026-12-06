/* ============================================================
   HintParserTest — regression tests for the Gemini hint parser
   (AiQuestionFactory.normalizeHints + Json + GeminiClient raw
   extraction).

   No test framework exists in this project, so this is a plain
   main()-based harness — run with:
       javac *.java
       java HintParserTest
   Exit code 1 on any failure, so it can be scripted in CI later.

   Covers: escaped quotes, commas inside strings, nested/labelled
   hint objects, missing hints, malformed JSON and empty strings.
   ============================================================ */
public class HintParserTest {
    private static int passed = 0;
    private static int failed = 0;

    public static void main(String[] args) throws Exception {
        AiQuestionFactory f = new AiQuestionFactory(null);

        /* ---------- format 1: plain string array ---------- */
        checkExact("1  plain strings (comma + escaped quotes preserved)",
                f.normalizeHints(new String[]{"First hint.", "Second, with comma.", "Third \"quoted\" bit."}),
                new String[]{"First hint.", "Second, with comma.", "Third \"quoted\" bit."});

        /* ---------- format 2: labelled objects h1/h2/h3 ---------- */
        checkExact("2  labelled objects (h1/h2/h3 + extra field ignored)",
                f.normalizeHints(Json.getArray(
                        "{\"hints\": [{\"h1\": \"Nudge one.\", \"why\": \"extra\"}, {\"h2\": \"Narrow two, with, commas.\"}, {\"h3\": \"Steer three.\"}]}",
                        "hints")),
                new String[]{"Nudge one.", "Narrow two, with, commas.", "Steer three."});

        /* ---------- format 2b: generic keys hint/text ---------- */
        checkExact("2b labelled objects (hint/text keys)",
                f.normalizeHints(Json.getArray(
                        "{\"hints\": [{\"hint\": \"Use elimination.\"}, {\"text\": \"Cross out wrongs.\"}, {\"hint\": \"Then compare.\"}]}",
                        "hints")),
                new String[]{"Use elimination.", "Cross out wrongs.", "Then compare."});

        /* ---------- format 3: object containing a hints array ---------- */
        checkExact("3  object-wrapped hints array",
                f.normalizeHints(new String[]{
                        Json.unquoteFirst(Json.obj("hints", Json.arr(new String[]{
                                Json.str("One."), Json.str("Two, parts."), Json.str("Three.")})))}),
                new String[]{"One.", "Two, parts.", "Three."});

        /* ---------- format 3b: object with h1/h2/h3 keys directly ---------- */
        checkExact("3b object with h1/h2/h3 keys directly",
                f.normalizeHints(new String[]{
                        "{\"h1\": \"Direct one.\", \"h2\": \"Direct two.\", \"h3\": \"Direct three.\"}"}),
                new String[]{"Direct one.", "Direct two.", "Direct three."});

        /* ---------- escaped quotes + commas through full JSON round trip ---------- */
        checkExact("4  escaped quotes + commas inside hint text",
                f.normalizeHints(Json.getArray(
                        "{\"hints\": [\"He said \\\"think\\\" carefully, then choose.\", \"Plain second.\", \"Third, comma, included.\"]}",
                        "hints")),
                new String[]{"He said \"think\" carefully, then choose.", "Plain second.", "Third, comma, included."});

        /* ---------- missing hints: parser returns fewer, no filler ---------- */
        checkExact("5  missing hints -> length 1 (caller adds scaffolds)",
                f.normalizeHints(Json.getArray("{\"hints\": [\"Only one.\"]}", "hints")),
                new String[]{"Only one."});

        /* ---------- empty strings preserved (caller validates non-empty) ---------- */
        checkExact("6  empty strings kept (caller-level validation)",
                f.normalizeHints(new String[]{"", "  ", "Real hint."}),
                new String[]{"", "", "Real hint."});

        /* ---------- malformed JSON: getArray returns empty, no crash ---------- */
        checkExact("7  malformed JSON array -> empty (no exception)",
                f.normalizeHints(Json.getArray("{\"hints\": [\"unterminated", "hints")),
                new String[0]);

        /* ---------- Gemini self-labels stripped ("h1: ", "Hint 2:", "\": \"") ---------- */
        checkExact("8  self-labels stripped (h1:/Hint 2:/orphan colon)",
                f.normalizeHints(new String[]{"h1: Nudge.", "Hint 2: Narrow.", "\": \"Steer.\""}),
                new String[]{"Nudge.", "Narrow.", "Steer."});

        /* ---------- end-to-end: labelled hints through parseAndValidate ---------- */
        MCQQuestion q = f.parseAndValidate(
                Json.obj("question", Json.str("What is 2+2?"),
                        "options", Json.arr(new String[]{Json.str("3"), Json.str("4"), Json.str("5"), Json.str("6")}),
                        "correctAnswer", Json.str("4"),
                        "hints", Json.arr(new String[]{
                                Json.obj("h1", Json.str("Count on from 2.")),
                                Json.obj("h2", Json.str("Add 2 more, with, commas.")),
                                Json.obj("h3", Json.str("The result is even."))}),
                        "explanation", Json.str("2 + 2 = 4 because adding two to two gives four.")),
                "mathematics", "easy");
        checkExact("9  end-to-end labelled hints via parseAndValidate",
                q.hintsFor(3), new String[]{"Count on from 2.", "Add 2 more, with, commas.", "The result is even."});

        /* ---------- end-to-end: escaped quotes in hint text ---------- */
        MCQQuestion q2 = f.parseAndValidate(
                "{\"question\": \"Which is true?\", \"options\": [\"A\",\"B\",\"C\",\"D\"], \"correctAnswer\": \"A\", "
                        + "\"hints\": [\"First, \\\"eliminate\\\" obviously wrong ones.\", \"Second, then compare.\", \"Third, decide.\"], "
                        + "\"explanation\": \"Because A matches.\"}",
                "history", "hard");
        checkExact("10 end-to-end escaped quotes via parseAndValidate",
                q2.hintsFor(3), new String[]{"First, \"eliminate\" obviously wrong ones.", "Second, then compare.", "Third, decide."});

        /* ---------- GeminiClient raw extraction: nested escapes survive ---------- */
        GeminiClient gc = new GeminiClient();
        java.lang.reflect.Method m = GeminiClient.class.getDeclaredMethod("extractReplyText", String.class);
        m.setAccessible(true);
        String envelope = "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"{\\\"question\\\": \\\"Q?\\\", \\\"hints\\\": [\\\"say \\\\\\\"hi\\\\\\\" now, friend.\\\", \\\"two\\\", \\\"three\\\"]}\"}]}}]}";
        String extracted = (String) m.invoke(gc, envelope);
        String[] hh = f.normalizeHints(Json.getArray(Json.unquoteFirst(extracted), "hints"));
        checkExact("11 full Gemini envelope (nested escapes) -> clean hints",
                hh, new String[]{"say \"hi\" now, friend.", "two", "three"});

        System.out.println("\nHintParserTest: " + passed + " passed, " + failed + " failed");
        if (failed > 0) System.exit(1);
    }

    private static void checkExact(String label, String[] actual, String[] expected) {
        boolean ok = actual.length == expected.length;
        if (ok) {
            for (int i = 0; i < actual.length; i++) {
                if (!actual[i].equals(expected[i])) { ok = false; break; }
            }
        }
        if (ok) {
            passed++;
            System.out.println("PASS  " + label);
        } else {
            failed++;
            System.out.println("FAIL  " + label);
            System.out.println("      expected: " + java.util.Arrays.toString(expected));
            System.out.println("      actual:   " + java.util.Arrays.toString(actual));
        }
    }
}

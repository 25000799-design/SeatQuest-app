/* ============================================================
   Json — tiny hand-rolled JSON writer/parser.
   Objects in this project are flat, so a minimal escape-aware
   implementation is enough — and it avoids any external or
   java.util collection classes.
   ============================================================ */
public final class Json {

    private Json() {}

    /* ---------- writing ---------- */

    public static String str(String s) {
        if (s == null) return "null";
        StringBuilder b = new StringBuilder("\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': b.append("\\\""); break;
                case '\\': b.append("\\\\"); break;
                case '\n': b.append("\\n"); break;
                case '\r': b.append("\\r"); break;
                case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20) b.append(String.format("\\u%04x", (int) c));
                    else b.append(c);
            }
        }
        return b.append('"').toString();
    }

    public static String obj(String... keyValuePairs) {
        /* alternating key, rawJsonValue, key, rawJsonValue... */
        StringBuilder b = new StringBuilder("{");
        for (int i = 0; i < keyValuePairs.length; i += 2) {
            if (i > 0) b.append(',');
            b.append(str(keyValuePairs[i])).append(':').append(keyValuePairs[i + 1]);
        }
        return b.append('}').toString();
    }

    public static String num(long n) { return Long.toString(n); }

    public static String bool(boolean v) { return v ? "true" : "false"; }

    public static String arr(String[] rawValues) {
        StringBuilder b = new StringBuilder("[");
        for (int i = 0; i < rawValues.length; i++) {
            if (i > 0) b.append(',');
            b.append(rawValues[i]);
        }
        return b.append(']').toString();
    }

    /* ---------- parsing (flat objects only) ---------- */

    /**
     * If `json` is itself a JSON string literal (starts and ends with
     * quotes, escapes intact), return its decoded value; otherwise
     * return it unchanged. Used when a reply is JSON-in-JSON.
     */
    public static String unquoteFirst(String json) {
        String s = json == null ? "" : json.trim();
        if (s.length() < 2 || s.charAt(0) != '"' || s.charAt(s.length() - 1) != '"') return json;
        return unescape(s);
    }

    /** extract the string value of a top-level key; null if missing */
    public static String getString(String json, String key) {
        String[] out = getValue(json, key);
        if (out == null || out[0].equals("null")) return null;
        return unescape(out[0]);
    }

    /** extract a top-level string array as a Java array */
    public static String[] getArray(String json, String key) {
        String[] out = getValue(json, key);
        if (out == null) return new String[0];
        String body = out[0];
        if (!body.startsWith("[") || !body.endsWith("]")) return new String[0];
        body = body.substring(1, body.length() - 1);
        if (body.isBlank()) return new String[0];

        /* split into top-level elements on commas that are OUTSIDE any
           string — correctly tracking escape sequences (\" stays inside
           the string; only a real quote toggles the string state).
           Object/array elements are kept as raw JSON for the caller. */
        String[] scratch = new String[body.length() + 1];
        int partCount = 0;
        boolean inString = false;
        int depth = 0; // nested [] or {} inside an element
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < body.length(); i++) {
            char c = body.charAt(i);
            if (inString) {
                cur.append(c);
                if (c == '\\') {           // escape pair always belongs to the string
                    if (i + 1 < body.length()) { cur.append(body.charAt(i + 1)); i++; }
                } else if (c == '"') {
                    inString = false;
                }
                continue;
            }
            /* not in a string */
            if (c == '"') { inString = true; cur.append(c); continue; }
            if (c == '[' || c == '{') depth++;
            if (c == ']' || c == '}') depth--;
            if (c == ',' && depth == 0) {
                scratch[partCount++] = cur.toString();
                cur.setLength(0);
            } else {
                cur.append(c);
            }
        }
        scratch[partCount++] = cur.toString();

        String[] result = new String[partCount];
        for (int i = 0; i < partCount; i++) {
            result[i] = unescape(scratch[i].trim());
            /* strip surrounding quotes of plain string elements */
            if (result[i].startsWith("\"") && result[i].endsWith("\"") && result[i].length() >= 2) {
                result[i] = result[i].substring(1, result[i].length() - 1);
            }
        }
        return result;
    }

    /* returns [rawValue, endIndex] of a top-level key's value */
    private static String[] getValue(String json, String key) {
        String needle = "\"" + key + "\"";
        int k = json.indexOf(needle);
        if (k < 0) return null;
        int colon = json.indexOf(':', k + needle.length());
        if (colon < 0) return null;

        int i = colon + 1;
        while (i < json.length() && json.charAt(i) == ' ') i++;

        if (json.charAt(i) == '"') {
            int j = i + 1;
            while (j < json.length()) {
                if (json.charAt(j) == '\\' ) { j += 2; continue; }
                if (json.charAt(j) == '"') break;
                j++;
            }
            return new String[]{ json.substring(i, j + 1), Integer.toString(j + 1) };
        }
        if (json.charAt(i) == '[') {
            int depth = 0;
            boolean inString = false;
            int j = i;
            while (j < json.length()) {
                char c = json.charAt(j);
                if (inString) {
                    /* escape pair belongs to the string; a lone \" never closes it */
                    if (c == '\\') { j += 2; continue; }
                    if (c == '"') inString = false;
                    j++;
                    continue;
                }
                if (c == '"') { inString = true; j++; continue; }
                if (c == '[') depth++;
                if (c == ']') { depth--; if (depth == 0) break; }
                j++;
            }
            /* malformed (no closing bracket) -> clamp to end, the caller's
               shape check turns it into an empty array instead of crashing */
            if (j >= json.length()) j = json.length() - 1;
            return new String[]{ json.substring(i, j + 1), Integer.toString(j + 1) };
        }
        /* number / true / false / null */
        int j = i;
        while (j < json.length() && ",}] \n".indexOf(json.charAt(j)) < 0) j++;
        return new String[]{ json.substring(i, j), Integer.toString(j) };
    }

    private static String unescape(String raw) {
        String s = raw;
        if (s.startsWith("\"") && s.endsWith("\"") && s.length() >= 2) {
            s = s.substring(1, s.length() - 1);
        }
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char n = s.charAt(++i);
                switch (n) {
                    case 'n': b.append('\n'); break;
                    case 'r': b.append('\r'); break;
                    case 't': b.append('\t'); break;
                    case '"': b.append('"'); break;
                    case '\\': b.append('\\'); break;
                    case 'u':
                        if (i + 4 < s.length()) {
                            b.append((char) Integer.parseInt(s.substring(i + 1, i + 5), 16));
                            i += 4;
                        }
                        break;
                    default: b.append(n);
                }
            } else {
                b.append(c);
            }
        }
        return b.toString();
    }
}

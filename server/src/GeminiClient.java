/* ============================================================
   GeminiClient — minimal REST client for Google's Gemini API.

   Uses the JDK's built-in HttpClient (no external SDKs). The
   API key travels in the x-goog-api-key HEADER, never in the
   URL, and is read once from the GEMINI_API_KEY environment
   variable. The model is configurable via GEMINI_MODEL
   (default: gemini-3.5-flash-lite).

   The key is never logged and never leaves the backend.
   ============================================================ */
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

public class GeminiClient {

    public static final String DEFAULT_MODEL = "gemini-3.5-flash-lite";

    private final String apiKey;
    private final String model;
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public GeminiClient() {
        this.apiKey = System.getenv("GEMINI_API_KEY");
        String configured = System.getenv("GEMINI_MODEL");
        this.model = (configured == null || configured.isBlank())
                ? DEFAULT_MODEL : configured.trim();
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public String getModel() {
        return model;
    }

    /**
     * Ask Gemini for a text reply. Throws IllegalStateException with a
     * safe, key-free message when the API errors or returns nothing.
     */
    public String generate(String prompt) throws IOException, InterruptedException {
        if (!isConfigured()) {
            throw new IllegalStateException("Gemini API key is not configured on the server.");
        }

        /* hand-rolled request body: {"contents":[{"parts":[{"text": "..."}]}]} */
        String body = Json.obj("contents", Json.arr(new String[]{
                Json.obj("parts", Json.arr(new String[]{Json.obj("text", Json.str(prompt))}))
        }));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/"
                        + model + ":generateContent"))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)   // key in header, never in URL
                .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                .build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            /* log only the status code — never the key or full body */
            System.out.println("[Gemini] API error, HTTP " + response.statusCode());
            throw new IllegalStateException("Gemini API error (HTTP " + response.statusCode() + ").");
        }

        /* the reply nests the text under candidates[0].content.parts[0].text */
        String text = extractReplyText(response.body());
        if (text == null || text.isBlank()) {
            throw new IllegalStateException("Gemini returned an empty reply.");
        }
        return text;
    }

    /** pull candidates[0].content.parts[0].text out of the response JSON */
    private String extractReplyText(String json) {
        int partsIdx = json.indexOf("\"parts\"");
        if (partsIdx < 0) return null;
        int textIdx = json.indexOf("\"text\"", partsIdx);
        if (textIdx < 0) return null;

        int colon = json.indexOf(':', textIdx + 6);
        if (colon < 0) return null;
        int i = colon + 1;
        while (i < json.length() && json.charAt(i) == ' ') i++;
        if (i >= json.length() || json.charAt(i) != '"') return null;

        StringBuilder b = new StringBuilder();
        i++;
        while (i < json.length()) {
            char c = json.charAt(i);
            if (c == '\\' && i + 1 < json.length()) {
                char n = json.charAt(++i);
                switch (n) {
                    case 'n': b.append('\n'); break;
                    case 'r': b.append('\r'); break;
                    case 't': b.append('\t'); break;
                    case '"': b.append('"'); break;
                    case '\\': b.append('\\'); break;
                    case 'u':
                        if (i + 4 < json.length()) {
                            b.append((char) Integer.parseInt(json.substring(i + 1, i + 5), 16));
                            i += 4;
                        }
                        break;
                    default: b.append(n);
                }
            } else if (c == '"') {
                break;
            } else {
                b.append(c);
            }
            i++;
        }
        return b.toString();
    }
}

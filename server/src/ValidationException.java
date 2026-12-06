/* thrown when request input fails validation (bad subject, short password…) */
public class ValidationException extends Exception {
    public ValidationException(String message) {
        super(message);
    }
}

/* thrown when a plain-array storage is full */
public class RepositoryFullException extends Exception {
    public RepositoryFullException(String message) {
        super(message);
    }
}

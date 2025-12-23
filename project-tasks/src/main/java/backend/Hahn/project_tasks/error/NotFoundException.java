package backend.Hahn.project_tasks.error;

public class NotFoundException extends RuntimeException {
  public NotFoundException(String message) { super(message); }
}
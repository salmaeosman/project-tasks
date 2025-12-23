package backend.Hahn.project_tasks.error;

public class ForbiddenException extends RuntimeException {
  public ForbiddenException(String message) { super(message); }
}
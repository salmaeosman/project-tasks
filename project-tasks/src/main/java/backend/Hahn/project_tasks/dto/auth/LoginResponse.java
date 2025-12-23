package backend.Hahn.project_tasks.dto.auth;

public record LoginResponse(
    String token,
    String email,
    String fullName
) {}
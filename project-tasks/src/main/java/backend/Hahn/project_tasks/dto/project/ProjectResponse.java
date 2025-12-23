package backend.Hahn.project_tasks.dto.project;

import java.time.Instant;

public record ProjectResponse(
    Long id,
    String title,
    String description,
    Instant createdAt
) {}
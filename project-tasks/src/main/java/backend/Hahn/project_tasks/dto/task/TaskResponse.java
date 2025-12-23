package backend.Hahn.project_tasks.dto.task;

import java.time.Instant;
import java.time.LocalDate;

public record TaskResponse(
    Long id,
    String title,
    String description,
    LocalDate dueDate,
    boolean completed,
    Instant createdAt
) {}
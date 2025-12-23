package backend.Hahn.project_tasks.dto.task;

import jakarta.validation.constraints.NotNull;

public record TaskUpdateStatusRequest(
    @NotNull Boolean completed
) {}
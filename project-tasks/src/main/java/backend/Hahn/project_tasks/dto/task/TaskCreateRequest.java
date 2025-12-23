package backend.Hahn.project_tasks.dto.task;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record TaskCreateRequest(
    @NotBlank @Size(max = 200) String title,
    @Size(max = 2000) String description,
    LocalDate dueDate
) {}
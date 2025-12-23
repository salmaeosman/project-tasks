package backend.Hahn.project_tasks.dto.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectCreateRequest(
    @NotBlank @Size(max = 120) String title,
    @Size(max = 1000) String description
) {}
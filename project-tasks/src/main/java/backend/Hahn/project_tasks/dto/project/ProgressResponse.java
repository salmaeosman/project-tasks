package backend.Hahn.project_tasks.dto.project;

public record ProgressResponse(
    long totalTasks,
    long completedTasks,
    int progressPercent
) {}
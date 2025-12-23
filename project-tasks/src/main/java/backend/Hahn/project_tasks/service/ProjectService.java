package backend.Hahn.project_tasks.service;
import org.springframework.stereotype.Service;

import backend.Hahn.project_tasks.dto.project.ProgressResponse;
import backend.Hahn.project_tasks.dto.project.ProjectCreateRequest;
import backend.Hahn.project_tasks.dto.project.ProjectResponse;
import backend.Hahn.project_tasks.entity.Project;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.error.NotFoundException;
import backend.Hahn.project_tasks.repository.ProjectRepository;
import backend.Hahn.project_tasks.repository.TaskRepository;

import java.time.Instant;
import java.util.List;

@Service
public class ProjectService {

  private final ProjectRepository projectRepository;
  private final TaskRepository taskRepository;

  public ProjectService(ProjectRepository projectRepository, TaskRepository taskRepository) {
    this.projectRepository = projectRepository;
    this.taskRepository = taskRepository;
  }

  public ProjectResponse create(User user, ProjectCreateRequest req) {
    Project p = Project.builder()
        .user(user)
        .title(req.title())
        .description(req.description())
        .createdAt(Instant.now())
        .build();
    p = projectRepository.save(p);
    return toResponse(p);
  }

  public List<ProjectResponse> list(User user) {
    return projectRepository.findAllByUserIdOrderByCreatedAtDesc(user.getId())
        .stream().map(this::toResponse).toList();
  }

  public ProjectResponse get(User user, Long projectId) {
    Project p = projectRepository.findByIdAndUserId(projectId, user.getId())
        .orElseThrow(() -> new NotFoundException("Project not found"));
    return toResponse(p);
  }

  public ProgressResponse progress(User user, Long projectId) {
    Project p = projectRepository.findByIdAndUserId(projectId, user.getId())
        .orElseThrow(() -> new NotFoundException("Project not found"));

    long total = taskRepository.countByProjectId(p.getId());
    long completed = taskRepository.countByProjectIdAndCompletedTrue(p.getId());
    int percent = (total == 0) ? 0 : (int) Math.round((completed * 100.0) / total);
    return new ProgressResponse(total, completed, percent);
  }

  private ProjectResponse toResponse(Project p) {
    return new ProjectResponse(p.getId(), p.getTitle(), p.getDescription(), p.getCreatedAt());
  }
}
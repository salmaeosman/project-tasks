package backend.Hahn.project_tasks.service;

import org.springframework.stereotype.Service;

import backend.Hahn.project_tasks.dto.task.TaskCreateRequest;
import backend.Hahn.project_tasks.dto.task.TaskResponse;
import backend.Hahn.project_tasks.dto.task.TaskUpdateStatusRequest;
import backend.Hahn.project_tasks.entity.Project;
import backend.Hahn.project_tasks.entity.Task;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.error.NotFoundException;
import backend.Hahn.project_tasks.repository.ProjectRepository;
import backend.Hahn.project_tasks.repository.TaskRepository;

import java.time.Instant;
import java.util.List;

@Service
public class TaskService {

  private final ProjectRepository projectRepository;
  private final TaskRepository taskRepository;

  public TaskService(ProjectRepository projectRepository, TaskRepository taskRepository) {
    this.projectRepository = projectRepository;
    this.taskRepository = taskRepository;
  }

  private Project getOwnedProject(User user, Long projectId) {
    return projectRepository.findByIdAndUserId(projectId, user.getId())
        .orElseThrow(() -> new NotFoundException("Project not found"));
  }

  public TaskResponse create(User user, Long projectId, TaskCreateRequest req) {
    Project p = getOwnedProject(user, projectId);
    Task t = Task.builder()
        .project(p)
        .title(req.title())
        .description(req.description())
        .dueDate(req.dueDate())
        .completed(false)
        .createdAt(Instant.now())
        .build();
    t = taskRepository.save(t);
    return toResponse(t);
  }

  public List<TaskResponse> list(User user, Long projectId) {
    Project p = getOwnedProject(user, projectId);
    return taskRepository.findAllByProjectIdOrderByCreatedAtDesc(p.getId())
        .stream().map(this::toResponse).toList();
  }

  public TaskResponse setCompleted(User user, Long projectId, Long taskId, TaskUpdateStatusRequest req) {
    Project p = getOwnedProject(user, projectId);
    Task t = taskRepository.findByIdAndProjectId(taskId, p.getId())
        .orElseThrow(() -> new NotFoundException("Task not found"));
    t.setCompleted(req.completed());
    t = taskRepository.save(t);
    return toResponse(t);
  }

  public void delete(User user, Long projectId, Long taskId) {
    Project p = getOwnedProject(user, projectId);
    Task t = taskRepository.findByIdAndProjectId(taskId, p.getId())
        .orElseThrow(() -> new NotFoundException("Task not found"));
    taskRepository.delete(t);
  }

  private TaskResponse toResponse(Task t) {
    return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.getDueDate(), t.isCompleted(), t.getCreatedAt());
  }
}
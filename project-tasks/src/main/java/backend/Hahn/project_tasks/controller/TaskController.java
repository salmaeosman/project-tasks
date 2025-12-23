package backend.Hahn.project_tasks.controller;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import backend.Hahn.project_tasks.dto.task.TaskCreateRequest;
import backend.Hahn.project_tasks.dto.task.TaskResponse;
import backend.Hahn.project_tasks.dto.task.TaskUpdateStatusRequest;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.service.TaskService;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/tasks")
public class TaskController {

  private final TaskService taskService;

  public TaskController(TaskService taskService) {
    this.taskService = taskService;
  }

  private User me(Authentication auth) {
    return (User) auth.getPrincipal();
  }

  @PostMapping
  public TaskResponse create(Authentication auth, @PathVariable Long projectId, @Valid @RequestBody TaskCreateRequest req) {
    return taskService.create(me(auth), projectId, req);
  }

  @GetMapping
  public List<TaskResponse> list(Authentication auth, @PathVariable Long projectId) {
    return taskService.list(me(auth), projectId);
  }

  @PatchMapping("/{taskId}")
  public TaskResponse updateStatus(
      Authentication auth,
      @PathVariable Long projectId,
      @PathVariable Long taskId,
      @Valid @RequestBody TaskUpdateStatusRequest req
  ) {
    return taskService.setCompleted(me(auth), projectId, taskId, req);
  }

  @DeleteMapping("/{taskId}")
  public void delete(Authentication auth, @PathVariable Long projectId, @PathVariable Long taskId) {
    taskService.delete(me(auth), projectId, taskId);
  }
}
package backend.Hahn.project_tasks.controller;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import backend.Hahn.project_tasks.dto.project.ProgressResponse;
import backend.Hahn.project_tasks.dto.project.ProjectCreateRequest;
import backend.Hahn.project_tasks.dto.project.ProjectResponse;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.service.ProjectService;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

  private final ProjectService projectService;

  public ProjectController(ProjectService projectService) {
    this.projectService = projectService;
  }

  private User me(Authentication auth) {
    return (User) auth.getPrincipal();
  }

  @PostMapping
  public ProjectResponse create(Authentication auth, @Valid @RequestBody ProjectCreateRequest req) {
    return projectService.create(me(auth), req);
  }

  @GetMapping
  public List<ProjectResponse> list(Authentication auth) {
    return projectService.list(me(auth));
  }

  @GetMapping("/{projectId}")
  public ProjectResponse get(Authentication auth, @PathVariable Long projectId) {
    return projectService.get(me(auth), projectId);
  }

  @GetMapping("/{projectId}/progress")
  public ProgressResponse progress(Authentication auth, @PathVariable Long projectId) {
    return projectService.progress(me(auth), projectId);
  }
}
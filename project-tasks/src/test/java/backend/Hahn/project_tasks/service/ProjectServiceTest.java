package backend.Hahn.project_tasks.service;

import backend.Hahn.project_tasks.dto.project.ProgressResponse;
import backend.Hahn.project_tasks.dto.project.ProjectCreateRequest;
import backend.Hahn.project_tasks.dto.project.ProjectResponse;
import backend.Hahn.project_tasks.entity.Project;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.repository.ProjectRepository;
import backend.Hahn.project_tasks.repository.TaskRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

  @Mock ProjectRepository projectRepository;
  @Mock TaskRepository taskRepository;

  @InjectMocks ProjectService projectService;

  @Test
  void create_setsFields() {
    User user = User.builder().id(10L).email("x@y.com").build();
    ProjectCreateRequest req = new ProjectCreateRequest("Title", "Desc");

    when(projectRepository.save(any(Project.class))).thenAnswer(inv -> {
      Project p = inv.getArgument(0);
      p.setId(1L);
      return p;
    });

    ProjectResponse res = projectService.create(user, req);

    assertEquals(1L, res.id());
    assertEquals("Title", res.title());
    assertEquals("Desc", res.description());
    assertNotNull(res.createdAt());
  }

  @Test
  void progress_computesPercent() {
      User user = User.builder().id(10L).build();
      Project p = Project.builder().id(5L).user(user).title("T").createdAt(Instant.now()).build();

      when(projectRepository.findByIdAndUserId(99L, 10L)).thenReturn(Optional.of(p));
      when(taskRepository.countByProjectId(5L)).thenReturn(8L);
      when(taskRepository.countByProjectIdAndCompletedTrue(5L)).thenReturn(2L);

      ProgressResponse pr = projectService.progress(user, 99L);

      assertEquals(8L, pr.totalTasks());
      assertEquals(2L, pr.completedTasks());
      assertEquals(25, pr.progressPercent());
  }
}
package backend.Hahn.project_tasks.repository;
import org.springframework.data.jpa.repository.JpaRepository;

import backend.Hahn.project_tasks.entity.Task;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
  List<Task> findAllByProjectIdOrderByCreatedAtDesc(Long projectId);
  Optional<Task> findByIdAndProjectId(Long id, Long projectId);
  long countByProjectId(Long projectId);
  long countByProjectIdAndCompletedTrue(Long projectId);
}
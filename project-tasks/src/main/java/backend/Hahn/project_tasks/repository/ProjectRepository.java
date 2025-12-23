package backend.Hahn.project_tasks.repository;
import org.springframework.data.jpa.repository.JpaRepository;

import backend.Hahn.project_tasks.entity.Project;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
  List<Project> findAllByUserIdOrderByCreatedAtDesc(Long userId);
  Optional<Project> findByIdAndUserId(Long id, Long userId);
}
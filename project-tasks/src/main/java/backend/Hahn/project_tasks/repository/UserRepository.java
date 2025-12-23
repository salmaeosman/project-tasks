package backend.Hahn.project_tasks.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import backend.Hahn.project_tasks.entity.User;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByEmail(String email);
}
package backend.Hahn.project_tasks.entity;


import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.Instant;

@Entity
@Table(name = "tasks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Task {

  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "project_id", nullable = false)
  private Project project;

  @Column(nullable = false, length = 200)
  private String title;

  @Column(length = 2000)
  private String description;

  private LocalDate dueDate;

  @Column(nullable = false)
  private boolean completed;

  @Column(nullable = false)
  private Instant createdAt;
}

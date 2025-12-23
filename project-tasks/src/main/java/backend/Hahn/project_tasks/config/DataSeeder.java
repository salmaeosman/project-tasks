package backend.Hahn.project_tasks.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.repository.UserRepository;

@Configuration
public class DataSeeder implements CommandLineRunner {

  private final UserRepository userRepository;
  private final BCryptPasswordEncoder encoder;

  public DataSeeder(UserRepository userRepository, BCryptPasswordEncoder encoder) {
    this.userRepository = userRepository;
    this.encoder = encoder;
  }

  @Override
  public void run(String... args) {
    userRepository.findByEmail("intern@test.com").orElseGet(() -> {
      User u = User.builder()
          .email("intern@test.com")
          .fullName("Intern User")
          .passwordHash(encoder.encode("Password123!"))
          .build();
      return userRepository.save(u);
    });
  }
}
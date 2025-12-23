package backend.Hahn.project_tasks.service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import backend.Hahn.project_tasks.dto.auth.LoginRequest;
import backend.Hahn.project_tasks.dto.auth.LoginResponse;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.repository.UserRepository;
import backend.Hahn.project_tasks.security.JwtService;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final BCryptPasswordEncoder encoder;
  private final JwtService jwtService;

  public AuthService(UserRepository userRepository, BCryptPasswordEncoder encoder, JwtService jwtService) {
    this.userRepository = userRepository;
    this.encoder = encoder;
    this.jwtService = jwtService;
  }

  public LoginResponse login(LoginRequest req) {
    User user = userRepository.findByEmail(req.email())
        .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

    if (!encoder.matches(req.password(), user.getPasswordHash())) {
      throw new IllegalArgumentException("Invalid credentials");
    }

    String token = jwtService.generateToken(user.getEmail());
    return new LoginResponse(token, user.getEmail(), user.getFullName());
  }
}
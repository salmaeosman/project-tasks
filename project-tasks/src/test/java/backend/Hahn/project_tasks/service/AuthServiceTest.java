package backend.Hahn.project_tasks.service;

import backend.Hahn.project_tasks.dto.auth.LoginRequest;
import backend.Hahn.project_tasks.dto.auth.LoginResponse;
import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.repository.UserRepository;
import backend.Hahn.project_tasks.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

  @Mock UserRepository userRepository;
  @Mock BCryptPasswordEncoder encoder;
  @Mock JwtService jwtService;

  @InjectMocks AuthService authService;

  @Test
  void login_success_returnsToken() {
    LoginRequest req = new LoginRequest("a@b.com", "pw");
    User user = User.builder()
        .id(1L).email("a@b.com").fullName("A B").passwordHash("HASH")
        .build();

    when(userRepository.findByEmail("a@b.com")).thenReturn(Optional.of(user));
    when(encoder.matches("pw", "HASH")).thenReturn(true);
    when(jwtService.generateToken("a@b.com")).thenReturn("TOKEN");

    LoginResponse res = authService.login(req);

    assertEquals("TOKEN", res.token());
    assertEquals("a@b.com", res.email());
    assertEquals("A B", res.fullName());
  }

  @Test
  void login_wrongPassword_throws() {
    LoginRequest req = new LoginRequest("a@b.com", "bad");
    User user = User.builder()
        .email("a@b.com").passwordHash("HASH")
        .build();

    when(userRepository.findByEmail("a@b.com")).thenReturn(Optional.of(user));
    when(encoder.matches("bad", "HASH")).thenReturn(false);

    assertThrows(IllegalArgumentException.class, () -> authService.login(req));
    verify(jwtService, never()).generateToken(anyString());
  }
}
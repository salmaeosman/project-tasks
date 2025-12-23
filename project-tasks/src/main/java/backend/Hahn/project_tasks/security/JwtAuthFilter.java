package backend.Hahn.project_tasks.security;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import backend.Hahn.project_tasks.entity.User;
import backend.Hahn.project_tasks.repository.UserRepository;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

  private final JwtService jwtService;
  private final UserRepository userRepository;

  public JwtAuthFilter(JwtService jwtService, UserRepository userRepository) {
    this.jwtService = jwtService;
    this.userRepository = userRepository;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {

    String header = request.getHeader("Authorization");
    if (header == null || !header.startsWith("Bearer ")) {
      filterChain.doFilter(request, response);
      return;
    }

    String token = header.substring("Bearer ".length()).trim();
    try {
      String email = jwtService.getSubject(token);
      User user = userRepository.findByEmail(email).orElse(null);
      if (user != null && SecurityContextHolder.getContext().getAuthentication() == null) {
        Authentication auth = new UsernamePasswordAuthenticationToken(
            user, null, List.of((GrantedAuthority) () -> "ROLE_USER")
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
      }
    } catch (Exception ignored) {
      // token invalid => no auth
    }

    filterChain.doFilter(request, response);
  }
}
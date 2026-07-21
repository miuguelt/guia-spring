package co.sena.adso.fincasapi.controller;

import co.sena.adso.fincasapi.dto.AuthRequestDTO;
import co.sena.adso.fincasapi.dto.AuthResponseDTO;
import co.sena.adso.fincasapi.dto.UsuarioResponseDTO;
import co.sena.adso.fincasapi.service.JwtService;
import co.sena.adso.fincasapi.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Endpoints públicos para obtener token JWT")
public class AuthController {

    private final UsuarioService usuarioService;
    private final JwtService jwtService;

    public AuthController(UsuarioService usuarioService, JwtService jwtService) {
        this.usuarioService = usuarioService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    @Operation(summary = "Inicia sesión y obtiene un token JWT")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody AuthRequestDTO request) {
        // Enfoque pedagógico: validamos las credenciales explícitamente en el servicio
        if (usuarioService.validarCredenciales(request.email(), request.password())) {
            String jwtToken = jwtService.generateToken(request.email());
            return ResponseEntity.ok(new AuthResponseDTO(jwtToken, "Autenticación exitosa"));
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new AuthResponseDTO(null, "Credenciales inválidas"));
        }
    }
}

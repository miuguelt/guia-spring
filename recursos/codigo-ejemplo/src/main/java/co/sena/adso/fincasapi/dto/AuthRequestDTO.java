package co.sena.adso.fincasapi.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * DTO para recibir las credenciales de inicio de sesión.
 */
public record AuthRequestDTO(
    @NotBlank(message = "El email es obligatorio")
    @Email(message = "Debe ser un email válido")
    String email,

    @NotBlank(message = "La contraseña es obligatoria")
    String password
) {}

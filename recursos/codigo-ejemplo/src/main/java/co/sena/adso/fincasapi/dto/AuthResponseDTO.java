package co.sena.adso.fincasapi.dto;

/**
 * DTO para devolver el token JWT al cliente después de un inicio de sesión exitoso.
 */
public record AuthResponseDTO(
    String token,
    String message
) {}

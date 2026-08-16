package co.sena.adso.fincasapi.config;

import co.sena.adso.fincasapi.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class JwtAuthenticationFilterTest {

    @Test
    void tokenInvalidoResponde401SinExponerDetallesInternos() throws Exception {
        JwtService jwtService = mock(JwtService.class);
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(jwtService);
        MockHttpServletRequest request = new MockHttpServletRequest();
        MockHttpServletResponse response = new MockHttpServletResponse();
        request.addHeader("Authorization", "Bearer token-invalido");
        when(jwtService.extractUsername("token-invalido"))
            .thenThrow(new IllegalArgumentException("detalle interno del analizador"));

        filter.doFilter(request, response, new MockFilterChain());

        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getContentAsString())
            .contains("\"message\": \"Token JWT inválido o expirado\"")
            .doesNotContain("detalle interno del analizador");
    }
}

# ==============================================================================
# Dockerfile Multi-Stage: Servicio de Guía Web Estática (Nginx)
# Servidor web ultraligero configurado para la Guía Interactiva Spring Boot 3
# ==============================================================================

FROM nginx:1.25-alpine

LABEL maintainer="SENA ADSO <desarrollo@sena.edu.co>"
LABEL description="Servidor Nginx ultraligero para la Guía Interactiva Spring Boot 3"

# Copiar configuración personalizada de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copiar archivos estáticos de la guía web (incluye web/downloads/fincas-api-spring-boot.zip)
COPY web/ /usr/share/nginx/html/

# Configurar permisos para lectura global
RUN chmod -R 755 /usr/share/nginx/html

# Exponer puerto predeterminado (Coolify redirige automáticamente con $PORT)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

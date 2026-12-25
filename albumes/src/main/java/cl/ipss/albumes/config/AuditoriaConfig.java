package cl.ipss.albumes.config;

import java.util.Optional;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** Activa la auditoría de Spring Data e indica quién realiza cada cambio. */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "usuarioActual")
public class AuditoriaConfig {

	public static final String CABECERA_USUARIO = "X-Usuario";
	private static final int LARGO_MAXIMO = 60;

	/** Toma el usuario de la cabecera X-Usuario. No es autenticación: solo identifica el cambio. */
	@Bean
	public AuditorAware<String> usuarioActual() {
		return () -> {
			String usuario = null;
			if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes atributos) {
				usuario = atributos.getRequest().getHeader(CABECERA_USUARIO);
			}
			if (usuario == null || usuario.isBlank()) {
				return Optional.of("anonimo");
			}
			usuario = usuario.trim();
			return Optional.of(usuario.substring(0, Math.min(usuario.length(), LARGO_MAXIMO)));
		};
	}
}

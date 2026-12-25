package cl.ipss.albumes.service;

import java.time.Instant;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import cl.ipss.albumes.dto.AuditoriaResponse;
import cl.ipss.albumes.model.Accion;
import cl.ipss.albumes.model.RegistroAuditoria;
import cl.ipss.albumes.repository.AuditoriaRepository;

/** Guarda el historial de cambios con los datos de antes y después. */
@Service
public class AuditoriaService {

	public static final String ALBUM = "ALBUM";
	public static final String LAMINA = "LAMINA";

	private final AuditoriaRepository repositorio;
	private final ObjectMapper json;
	private final AuditorAware<String> usuarioActual;
	private final ApplicationEventPublisher eventos;

	public AuditoriaService(AuditoriaRepository repositorio, ObjectMapper json, AuditorAware<String> usuarioActual,
			ApplicationEventPublisher eventos) {
		this.repositorio = repositorio;
		this.json = json;
		this.usuarioActual = usuarioActual;
		this.eventos = eventos;
	}

	/** MANDATORY: se guarda en la misma transacción del cambio, o no se guarda ninguno de los dos. */
	@Transactional(propagation = Propagation.MANDATORY)
	public void registrar(String entidad, Long entidadId, Accion accion, Object antes, Object despues) {
		RegistroAuditoria registro = repositorio.save(new RegistroAuditoria(entidad, entidadId, accion,
				aJson(antes), aJson(despues), usuarioActual.getCurrentAuditor().orElse("anonimo"), Instant.now()));
		eventos.publishEvent(AuditoriaResponse.de(registro));
	}

	@Transactional(readOnly = true)
	public Page<AuditoriaResponse> listar(String entidad, Long entidadId, Pageable pagina) {
		Page<RegistroAuditoria> registros;
		if (entidad == null) {
			registros = repositorio.findAll(pagina);
		} else if (entidadId == null) {
			registros = repositorio.findByEntidad(entidad.toUpperCase(), pagina);
		} else {
			registros = repositorio.findByEntidadAndEntidadId(entidad.toUpperCase(), entidadId, pagina);
		}
		return registros.map(AuditoriaResponse::de);
	}

	private String aJson(Object dato) {
		if (dato == null) {
			return null;
		}
		try {
			return json.writeValueAsString(dato);
		} catch (JsonProcessingException e) {
			throw new IllegalStateException("No se pudo registrar la auditoría", e);
		}
	}
}

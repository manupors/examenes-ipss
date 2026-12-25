package cl.ipss.albumes.dto;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonRawValue;

import cl.ipss.albumes.model.Accion;
import cl.ipss.albumes.model.RegistroAuditoria;

public record AuditoriaResponse(Long id, String entidad, Long entidadId, Accion accion, String usuario, Instant fecha,
		@JsonRawValue String antes, @JsonRawValue String despues) {

	public static AuditoriaResponse de(RegistroAuditoria r) {
		return new AuditoriaResponse(r.getId(), r.getEntidad(), r.getEntidadId(), r.getAccion(), r.getUsuario(),
				r.getFecha(), r.getAntes(), r.getDespues());
	}
}

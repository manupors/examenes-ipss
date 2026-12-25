package cl.ipss.albumes.model;

import java.time.Instant;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Version;

/** Campos que Spring completa solo: quién y cuándo creó o modificó cada fila. */
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class Auditable {

	@CreatedDate
	@Column(nullable = false, updatable = false)
	private Instant creadoEn;

	@LastModifiedDate
	@Column(nullable = false)
	private Instant actualizadoEn;

	@CreatedBy
	@Column(length = 60, updatable = false)
	private String creadoPor;

	@LastModifiedBy
	@Column(length = 60)
	private String actualizadoPor;

	/** Bloqueo optimista: impide que dos ediciones simultáneas se pisen. */
	@Version
	private Long version;

	public Instant getCreadoEn() {
		return creadoEn;
	}

	public Instant getActualizadoEn() {
		return actualizadoEn;
	}

	public String getCreadoPor() {
		return creadoPor;
	}

	public String getActualizadoPor() {
		return actualizadoPor;
	}
}

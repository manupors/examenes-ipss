package cl.ipss.albumes.model;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

/** Una fila por cada cambio, con los datos anteriores y los nuevos en JSON. */
@Entity
@Table(name = "auditoria", indexes = @Index(name = "ix_auditoria_entidad", columnList = "entidad, entidadId"))
public class RegistroAuditoria {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 20)
	private String entidad;

	@Column(nullable = false)
	private Long entidadId;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private Accion accion;

	@Column(columnDefinition = "TEXT")
	private String antes;

	@Column(columnDefinition = "TEXT")
	private String despues;

	@Column(nullable = false, length = 60)
	private String usuario;

	@Column(nullable = false)
	private Instant fecha;

	protected RegistroAuditoria() {
		// Requerido por JPA.
	}

	public RegistroAuditoria(String entidad, Long entidadId, Accion accion, String antes, String despues,
			String usuario, Instant fecha) {
		this.entidad = entidad;
		this.entidadId = entidadId;
		this.accion = accion;
		this.antes = antes;
		this.despues = despues;
		this.usuario = usuario;
		this.fecha = fecha;
	}

	public Long getId() {
		return id;
	}

	public String getEntidad() {
		return entidad;
	}

	public Long getEntidadId() {
		return entidadId;
	}

	public Accion getAccion() {
		return accion;
	}

	public String getAntes() {
		return antes;
	}

	public String getDespues() {
		return despues;
	}

	public String getUsuario() {
		return usuario;
	}

	public Instant getFecha() {
		return fecha;
	}
}

package cl.ipss.albumes.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

/** Imagen de una lámina. Va en su propia tabla para que los listados no la carguen. */
@Entity
@Table(name = "fotos_laminas")
public class FotoLamina {

	@Id
	private Long laminaId;

	@Lob
	@Column(nullable = false, length = 2 * 1024 * 1024)
	private byte[] contenido;

	protected FotoLamina() {
		// Requerido por JPA.
	}

	public FotoLamina(Long laminaId, byte[] contenido) {
		this.laminaId = laminaId;
		this.contenido = contenido;
	}

	public byte[] getContenido() {
		return contenido;
	}
}

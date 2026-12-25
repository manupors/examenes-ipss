package cl.ipss.albumes.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/** Lámina de un álbum. La cantidad define su estado: 0 falta, 1 obtenida, 2 o más repetida. */
@Entity
@Table(name = "laminas", uniqueConstraints = @UniqueConstraint(
		name = "uk_lamina_album_numero", columnNames = { "album_id", "numero" }))
public class Lamina extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "album_id", nullable = false)
	private Album album;

	@Column(nullable = false)
	private int numero;

	@Column(nullable = false, length = 120)
	private String nombre;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private TipoLamina tipo;

	@Column(nullable = false)
	private int cantidad;

	/** Tipo MIME de la foto, o null si la lámina no tiene foto. */
	@Column(length = 30)
	private String fotoTipo;

	protected Lamina() {
		// Requerido por JPA.
	}

	public Lamina(Album album, int numero) {
		this.album = album;
		this.numero = numero;
	}

	public Long getId() {
		return id;
	}

	public Album getAlbum() {
		return album;
	}

	public int getNumero() {
		return numero;
	}

	public void setNumero(int numero) {
		this.numero = numero;
	}

	public String getNombre() {
		return nombre;
	}

	public void setNombre(String nombre) {
		this.nombre = nombre;
	}

	public TipoLamina getTipo() {
		return tipo;
	}

	public void setTipo(TipoLamina tipo) {
		this.tipo = tipo;
	}

	public int getCantidad() {
		return cantidad;
	}

	public void setCantidad(int cantidad) {
		this.cantidad = cantidad;
	}

	public String getFotoTipo() {
		return fotoTipo;
	}

	public void setFotoTipo(String fotoTipo) {
		this.fotoTipo = fotoTipo;
	}

	/** Copias disponibles para cambiar: todas menos la que va pegada. */
	public int getRepetidas() {
		return Math.max(0, cantidad - 1);
	}
}

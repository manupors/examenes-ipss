package cl.ipss.albumes.model;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "albumes")
public class Album extends Auditable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true, length = 120)
	private String nombre;

	/** URL de la portada. */
	@Column(length = 500)
	private String imagen;

	@Column(nullable = false)
	private LocalDate fechaLanzamiento;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private TipoLaminas tipoLaminas;

	/** Cuántas láminas tiene el álbum completo. Permite calcular las faltantes. */
	@Column(nullable = false)
	private int totalLaminas;

	@Column(length = 500)
	private String descripcion;

	public Long getId() {
		return id;
	}

	public String getNombre() {
		return nombre;
	}

	public void setNombre(String nombre) {
		this.nombre = nombre;
	}

	public String getImagen() {
		return imagen;
	}

	public void setImagen(String imagen) {
		this.imagen = imagen;
	}

	public LocalDate getFechaLanzamiento() {
		return fechaLanzamiento;
	}

	public void setFechaLanzamiento(LocalDate fechaLanzamiento) {
		this.fechaLanzamiento = fechaLanzamiento;
	}

	public TipoLaminas getTipoLaminas() {
		return tipoLaminas;
	}

	public void setTipoLaminas(TipoLaminas tipoLaminas) {
		this.tipoLaminas = tipoLaminas;
	}

	public int getTotalLaminas() {
		return totalLaminas;
	}

	public void setTotalLaminas(int totalLaminas) {
		this.totalLaminas = totalLaminas;
	}

	public String getDescripcion() {
		return descripcion;
	}

	public void setDescripcion(String descripcion) {
		this.descripcion = descripcion;
	}
}

package cl.ipss.albumes.dto;

import java.time.LocalDate;

import cl.ipss.albumes.model.TipoLaminas;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AlbumRequest(
		@NotBlank(message = "El nombre es obligatorio")
		@Size(max = 120, message = "El nombre admite hasta 120 caracteres")
		String nombre,

		@Size(max = 500, message = "La imagen admite hasta 500 caracteres")
		@Pattern(regexp = "https?://\\S+", message = "La imagen debe ser una URL http o https")
		String imagen,

		@NotNull(message = "La fecha de lanzamiento es obligatoria")
		LocalDate fechaLanzamiento,

		@NotNull(message = "El tipo de láminas es obligatorio")
		TipoLaminas tipoLaminas,

		@NotNull(message = "El total de láminas es obligatorio")
		@Min(value = 1, message = "El álbum debe tener al menos 1 lámina")
		@Max(value = 2000, message = "El álbum admite hasta 2000 láminas")
		Integer totalLaminas,

		@Size(max = 500, message = "La descripción admite hasta 500 caracteres")
		String descripcion) {
}

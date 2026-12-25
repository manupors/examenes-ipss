package cl.ipss.albumes.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Copias que se suman (positivo) o se restan (negativo). */
public record CantidadRequest(
		@NotNull(message = "La variación es obligatoria")
		@Min(value = -999, message = "La variación mínima es -999")
		@Max(value = 999, message = "La variación máxima es 999")
		Integer variacion) {
}

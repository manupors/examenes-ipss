package cl.ipss.albumes.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CargaRequest(
		@NotEmpty(message = "El listado no puede estar vacío")
		@Size(max = 1000, message = "Cada carga admite hasta 1000 láminas")
		List<@Valid @NotNull(message = "El listado contiene un elemento nulo") LaminaRequest> laminas) {
}

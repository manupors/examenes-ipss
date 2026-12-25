package cl.ipss.albumes.dto;

import cl.ipss.albumes.model.TipoLamina;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Solo el número es obligatorio. Por defecto: "Lámina N", tipo NORMAL y cantidad 1. */
public record LaminaRequest(
		@NotNull(message = "El número es obligatorio")
		@Min(value = 1, message = "El número debe ser 1 o mayor")
		Integer numero,

		@Size(max = 120, message = "El nombre admite hasta 120 caracteres")
		String nombre,

		TipoLamina tipo,

		@Min(value = 0, message = "La cantidad no puede ser negativa")
		@Max(value = 999, message = "La cantidad admite hasta 999")
		Integer cantidad) {

	public String nombreODefecto() {
		return nombre == null || nombre.isBlank() ? "Lámina " + numero : nombre.trim();
	}

	public TipoLamina tipoODefecto() {
		return tipo == null ? TipoLamina.NORMAL : tipo;
	}

	public int cantidadODefecto() {
		return cantidad == null ? 1 : cantidad;
	}
}

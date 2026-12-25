package cl.ipss.albumes.dto;

import java.util.List;

public record FaltantesResponse(Long albumId, String album, int totalLaminas, int cantidadFaltantes,
		List<Faltante> laminas) {

	/** nombre es null cuando la lámina nunca se ha registrado. */
	public record Faltante(int numero, String nombre) {
	}
}

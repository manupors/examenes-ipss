package cl.ipss.albumes.dto;

import java.time.Instant;

import cl.ipss.albumes.model.Lamina;
import cl.ipss.albumes.model.TipoLamina;

public record LaminaResponse(Long id, Long albumId, int numero, String nombre, TipoLamina tipo, int cantidad,
		int repetidas, String fotoUrl, Instant creadoEn, String creadoPor, Instant actualizadoEn,
		String actualizadoPor) {

	public static LaminaResponse de(Lamina l) {
		String fotoUrl = l.getFotoTipo() == null ? null : "/api/laminas/" + l.getId() + "/foto";
		return new LaminaResponse(l.getId(), l.getAlbum().getId(), l.getNumero(), l.getNombre(), l.getTipo(),
				l.getCantidad(), l.getRepetidas(), fotoUrl, l.getCreadoEn(), l.getCreadoPor(), l.getActualizadoEn(),
				l.getActualizadoPor());
	}
}

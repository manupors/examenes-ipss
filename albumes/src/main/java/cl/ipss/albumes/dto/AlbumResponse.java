package cl.ipss.albumes.dto;

import java.time.Instant;
import java.time.LocalDate;

import cl.ipss.albumes.model.Album;
import cl.ipss.albumes.model.TipoLaminas;

public record AlbumResponse(Long id, String nombre, String imagen, LocalDate fechaLanzamiento, TipoLaminas tipoLaminas,
		int totalLaminas, String descripcion, Instant creadoEn, String creadoPor, Instant actualizadoEn,
		String actualizadoPor) {

	public static AlbumResponse de(Album a) {
		return new AlbumResponse(a.getId(), a.getNombre(), a.getImagen(), a.getFechaLanzamiento(), a.getTipoLaminas(),
				a.getTotalLaminas(), a.getDescripcion(), a.getCreadoEn(), a.getCreadoPor(), a.getActualizadoEn(),
				a.getActualizadoPor());
	}
}

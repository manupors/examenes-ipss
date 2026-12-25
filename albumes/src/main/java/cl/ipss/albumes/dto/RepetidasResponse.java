package cl.ipss.albumes.dto;

import java.util.List;

import cl.ipss.albumes.model.Lamina;
import cl.ipss.albumes.model.TipoLamina;

public record RepetidasResponse(Long albumId, String album, int totalRepetidas, List<Repetida> laminas) {

	public record Repetida(Long laminaId, int numero, String nombre, TipoLamina tipo, int cantidad, int repetidas) {

		public static Repetida de(Lamina l) {
			return new Repetida(l.getId(), l.getNumero(), l.getNombre(), l.getTipo(), l.getCantidad(),
					l.getRepetidas());
		}
	}
}

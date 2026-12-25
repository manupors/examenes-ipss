package cl.ipss.albumes.dto;

public record ResumenResponse(Long albumId, String album, int totalLaminas, int obtenidas, int faltantes, int repetidas,
		double porcentaje) {
}

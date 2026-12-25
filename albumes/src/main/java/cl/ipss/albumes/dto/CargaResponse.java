package cl.ipss.albumes.dto;

import java.util.List;

/** creadas: números nuevos en el álbum. actualizadas: números que ya existían y sumaron copias. */
public record CargaResponse(int recibidas, int creadas, int actualizadas, List<LaminaResponse> laminas) {
}

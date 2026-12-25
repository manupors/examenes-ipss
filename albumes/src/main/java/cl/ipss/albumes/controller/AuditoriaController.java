package cl.ipss.albumes.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import cl.ipss.albumes.dto.AuditoriaResponse;
import cl.ipss.albumes.dto.PaginaResponse;
import cl.ipss.albumes.service.AuditoriaEnVivo;
import cl.ipss.albumes.service.AuditoriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Auditoría")
@RestController
@RequestMapping("/api/auditoria")
public class AuditoriaController {

	private final AuditoriaService servicio;
	private final AuditoriaEnVivo enVivo;

	public AuditoriaController(AuditoriaService servicio, AuditoriaEnVivo enVivo) {
		this.servicio = servicio;
		this.enVivo = enVivo;
	}

	@Operation(summary = "Historial de cambios; filtros: entidad (ALBUM o LAMINA) y entidadId")
	@GetMapping
	public PaginaResponse<AuditoriaResponse> listar(
			@RequestParam(name = "entidad", required = false) String entidad,
			@RequestParam(name = "entidadId", required = false) Long entidadId,
			@PageableDefault(size = 20, sort = "id", direction = Sort.Direction.DESC) Pageable pagina) {
		return PaginaResponse.de(servicio.listar(entidad, entidadId, pagina));
	}

	@Operation(summary = "Cambios en tiempo real (Server-Sent Events)")
	@GetMapping(path = "/en-vivo", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
	public SseEmitter enVivo() {
		return enVivo.suscribir();
	}
}

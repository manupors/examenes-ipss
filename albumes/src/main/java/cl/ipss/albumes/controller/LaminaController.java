package cl.ipss.albumes.controller;

import java.io.IOException;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import cl.ipss.albumes.dto.CantidadRequest;
import cl.ipss.albumes.dto.CargaRequest;
import cl.ipss.albumes.dto.CargaResponse;
import cl.ipss.albumes.dto.FaltantesResponse;
import cl.ipss.albumes.dto.LaminaRequest;
import cl.ipss.albumes.dto.LaminaResponse;
import cl.ipss.albumes.dto.PaginaResponse;
import cl.ipss.albumes.dto.RepetidasResponse;
import cl.ipss.albumes.dto.ResumenResponse;
import cl.ipss.albumes.service.FotoService;
import cl.ipss.albumes.service.LaminaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Tag(name = "Láminas")
@RestController
@RequestMapping("/api")
public class LaminaController {

	private final LaminaService servicio;
	private final FotoService fotos;

	public LaminaController(LaminaService servicio, FotoService fotos) {
		this.servicio = servicio;
		this.fotos = fotos;
	}

	@Operation(summary = "Listar las láminas de un álbum")
	@GetMapping("/albumes/{albumId}/laminas")
	public PaginaResponse<LaminaResponse> listar(@PathVariable("albumId") Long albumId,
			@PageableDefault(size = 20, sort = "numero") Pageable pagina) {
		return PaginaResponse.de(servicio.listar(albumId, pagina));
	}

	@Operation(summary = "Agregar una lámina a un álbum")
	@PostMapping("/albumes/{albumId}/laminas")
	@ResponseStatus(HttpStatus.CREATED)
	public LaminaResponse crear(@PathVariable("albumId") Long albumId, @Valid @RequestBody LaminaRequest datos) {
		return servicio.crear(albumId, datos);
	}

	@Operation(summary = "Cargar un listado de láminas")
	@PostMapping("/albumes/{albumId}/laminas/lote")
	public CargaResponse cargar(@PathVariable("albumId") Long albumId, @Valid @RequestBody CargaRequest carga) {
		return servicio.cargar(albumId, carga);
	}

	@Operation(summary = "Láminas faltantes de un álbum")
	@GetMapping("/albumes/{albumId}/laminas/faltantes")
	public FaltantesResponse faltantes(@PathVariable("albumId") Long albumId) {
		return servicio.faltantes(albumId);
	}

	@Operation(summary = "Láminas repetidas de un álbum, con la cantidad de cada una")
	@GetMapping("/albumes/{albumId}/laminas/repetidas")
	public RepetidasResponse repetidas(@PathVariable("albumId") Long albumId) {
		return servicio.repetidas(albumId);
	}

	@Operation(summary = "Avance de la colección")
	@GetMapping("/albumes/{albumId}/resumen")
	public ResumenResponse resumen(@PathVariable("albumId") Long albumId) {
		return servicio.resumen(albumId);
	}

	@Operation(summary = "Obtener una lámina")
	@GetMapping("/laminas/{id}")
	public LaminaResponse obtener(@PathVariable("id") Long id) {
		return servicio.obtener(id);
	}

	@Operation(summary = "Actualizar una lámina")
	@PutMapping("/laminas/{id}")
	public LaminaResponse actualizar(@PathVariable("id") Long id, @Valid @RequestBody LaminaRequest datos) {
		return servicio.actualizar(id, datos);
	}

	@Operation(summary = "Sumar o restar copias de una lámina")
	@PatchMapping("/laminas/{id}/cantidad")
	public LaminaResponse variarCantidad(@PathVariable("id") Long id, @Valid @RequestBody CantidadRequest datos) {
		return servicio.variarCantidad(id, datos.variacion());
	}

	@Operation(summary = "Eliminar una lámina")
	@DeleteMapping("/laminas/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void eliminar(@PathVariable("id") Long id) {
		servicio.eliminar(id);
	}

	@Operation(summary = "Subir o reemplazar la foto (JPG, PNG o WEBP, hasta 2 MB)")
	@PutMapping(path = "/laminas/{id}/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public LaminaResponse guardarFoto(@PathVariable("id") Long id, @RequestParam("foto") MultipartFile foto)
			throws IOException {
		return fotos.guardar(id, foto.getBytes());
	}

	@Operation(summary = "Ver la foto de una lámina")
	@GetMapping("/laminas/{id}/foto")
	public ResponseEntity<byte[]> verFoto(@PathVariable("id") Long id) {
		FotoService.Foto foto = fotos.obtener(id);
		return ResponseEntity.ok()
				.contentType(MediaType.parseMediaType(foto.tipo()))
				.header("X-Content-Type-Options", "nosniff")
				.body(foto.contenido());
	}

	@Operation(summary = "Eliminar la foto de una lámina")
	@DeleteMapping("/laminas/{id}/foto")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void eliminarFoto(@PathVariable("id") Long id) {
		fotos.eliminar(id);
	}
}

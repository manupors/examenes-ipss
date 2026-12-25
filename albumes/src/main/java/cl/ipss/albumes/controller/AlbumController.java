package cl.ipss.albumes.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import cl.ipss.albumes.dto.AlbumRequest;
import cl.ipss.albumes.dto.AlbumResponse;
import cl.ipss.albumes.dto.PaginaResponse;
import cl.ipss.albumes.service.AlbumService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@Tag(name = "Álbumes")
@RestController
@RequestMapping("/api/albumes")
public class AlbumController {

	private final AlbumService servicio;

	public AlbumController(AlbumService servicio) {
		this.servicio = servicio;
	}

	@Operation(summary = "Listar álbumes, con filtro opcional por nombre")
	@GetMapping
	public PaginaResponse<AlbumResponse> listar(@RequestParam(name = "nombre", required = false) String nombre,
			@PageableDefault(size = 20, sort = "nombre") Pageable pagina) {
		return PaginaResponse.de(servicio.listar(nombre, pagina));
	}

	@Operation(summary = "Obtener un álbum")
	@GetMapping("/{id}")
	public AlbumResponse obtener(@PathVariable("id") Long id) {
		return servicio.obtener(id);
	}

	@Operation(summary = "Crear un álbum")
	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public AlbumResponse crear(@Valid @RequestBody AlbumRequest datos) {
		return servicio.crear(datos);
	}

	@Operation(summary = "Actualizar un álbum")
	@PutMapping("/{id}")
	public AlbumResponse actualizar(@PathVariable("id") Long id, @Valid @RequestBody AlbumRequest datos) {
		return servicio.actualizar(id, datos);
	}

	@Operation(summary = "Eliminar un álbum con sus láminas y fotos")
	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void eliminar(@PathVariable("id") Long id) {
		servicio.eliminar(id);
	}
}

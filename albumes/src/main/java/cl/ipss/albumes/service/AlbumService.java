package cl.ipss.albumes.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cl.ipss.albumes.dto.AlbumRequest;
import cl.ipss.albumes.dto.AlbumResponse;
import cl.ipss.albumes.exception.ConflictoException;
import cl.ipss.albumes.exception.RecursoNoEncontradoException;
import cl.ipss.albumes.exception.ReglaNegocioException;
import cl.ipss.albumes.model.Accion;
import cl.ipss.albumes.model.Album;
import cl.ipss.albumes.repository.AlbumRepository;
import cl.ipss.albumes.repository.FotoLaminaRepository;
import cl.ipss.albumes.repository.LaminaRepository;

/** Reglas de negocio de los álbumes. */
@Service
@Transactional(readOnly = true)
public class AlbumService {

	private final AlbumRepository albumes;
	private final LaminaRepository laminas;
	private final FotoLaminaRepository fotos;
	private final AuditoriaService auditoria;

	public AlbumService(AlbumRepository albumes, LaminaRepository laminas, FotoLaminaRepository fotos,
			AuditoriaService auditoria) {
		this.albumes = albumes;
		this.laminas = laminas;
		this.fotos = fotos;
		this.auditoria = auditoria;
	}

	public Page<AlbumResponse> listar(String nombre, Pageable pagina) {
		return albumes.findByNombreContainingIgnoreCase(nombre == null ? "" : nombre.trim(), pagina)
				.map(AlbumResponse::de);
	}

	public AlbumResponse obtener(Long id) {
		return AlbumResponse.de(buscar(id));
	}

	@Transactional
	public AlbumResponse crear(AlbumRequest datos) {
		if (albumes.existsByNombreIgnoreCase(datos.nombre().trim())) {
			throw new ConflictoException("Ya existe un álbum llamado '" + datos.nombre().trim() + "'.");
		}
		AlbumResponse creado = guardar(new Album(), datos);
		auditoria.registrar(AuditoriaService.ALBUM, creado.id(), Accion.CREAR, null, creado);
		return creado;
	}

	@Transactional
	public AlbumResponse actualizar(Long id, AlbumRequest datos) {
		Album album = buscar(id);
		if (albumes.existsByNombreIgnoreCaseAndIdNot(datos.nombre().trim(), id)) {
			throw new ConflictoException("Ya existe otro álbum llamado '" + datos.nombre().trim() + "'.");
		}
		if (laminas.existsByAlbumIdAndNumeroGreaterThan(id, datos.totalLaminas())) {
			throw new ReglaNegocioException(
					"Hay láminas registradas con un número mayor que " + datos.totalLaminas() + ".");
		}
		AlbumResponse antes = AlbumResponse.de(album);
		AlbumResponse despues = guardar(album, datos);
		auditoria.registrar(AuditoriaService.ALBUM, id, Accion.ACTUALIZAR, antes, despues);
		return despues;
	}

	/** Elimina el álbum junto con sus láminas y fotos. */
	@Transactional
	public void eliminar(Long id) {
		AlbumResponse antes = obtener(id);
		fotos.eliminarPorAlbum(id);
		laminas.eliminarPorAlbum(id);
		albumes.deleteById(id);
		auditoria.registrar(AuditoriaService.ALBUM, id, Accion.ELIMINAR, antes, null);
	}

	Album buscar(Long id) {
		return albumes.findById(id)
				.orElseThrow(() -> new RecursoNoEncontradoException("No existe el álbum con id " + id + "."));
	}

	private AlbumResponse guardar(Album album, AlbumRequest datos) {
		album.setNombre(datos.nombre().trim());
		album.setImagen(datos.imagen());
		album.setFechaLanzamiento(datos.fechaLanzamiento());
		album.setTipoLaminas(datos.tipoLaminas());
		album.setTotalLaminas(datos.totalLaminas());
		album.setDescripcion(datos.descripcion());
		return AlbumResponse.de(albumes.saveAndFlush(album));
	}
}

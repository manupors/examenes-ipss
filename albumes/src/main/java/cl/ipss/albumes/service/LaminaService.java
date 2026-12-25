package cl.ipss.albumes.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cl.ipss.albumes.dto.CargaRequest;
import cl.ipss.albumes.dto.CargaResponse;
import cl.ipss.albumes.dto.FaltantesResponse;
import cl.ipss.albumes.dto.LaminaRequest;
import cl.ipss.albumes.dto.LaminaResponse;
import cl.ipss.albumes.dto.RepetidasResponse;
import cl.ipss.albumes.dto.ResumenResponse;
import cl.ipss.albumes.exception.ConflictoException;
import cl.ipss.albumes.exception.RecursoNoEncontradoException;
import cl.ipss.albumes.exception.ReglaNegocioException;
import cl.ipss.albumes.model.Accion;
import cl.ipss.albumes.model.Album;
import cl.ipss.albumes.model.Lamina;
import cl.ipss.albumes.repository.FotoLaminaRepository;
import cl.ipss.albumes.repository.LaminaRepository;

/** Reglas de negocio de las láminas: CRUD, carga por listado, faltantes y repetidas. */
@Service
@Transactional(readOnly = true)
public class LaminaService {

	private static final int CANTIDAD_MAXIMA = 999;

	private final LaminaRepository laminas;
	private final FotoLaminaRepository fotos;
	private final AlbumService albumes;
	private final AuditoriaService auditoria;

	public LaminaService(LaminaRepository laminas, FotoLaminaRepository fotos, AlbumService albumes,
			AuditoriaService auditoria) {
		this.laminas = laminas;
		this.fotos = fotos;
		this.albumes = albumes;
		this.auditoria = auditoria;
	}

	public Page<LaminaResponse> listar(Long albumId, Pageable pagina) {
		albumes.buscar(albumId);
		return laminas.findByAlbumId(albumId, pagina).map(LaminaResponse::de);
	}

	public LaminaResponse obtener(Long id) {
		return LaminaResponse.de(buscar(id));
	}

	@Transactional
	public LaminaResponse crear(Long albumId, LaminaRequest datos) {
		Album album = albumes.buscar(albumId);
		validarNumero(album, datos.numero());
		if (laminas.existsByAlbumIdAndNumero(albumId, datos.numero())) {
			throw new ConflictoException("La lámina " + datos.numero() + " ya existe en el álbum.");
		}
		LaminaResponse creada = guardar(new Lamina(album, datos.numero()), datos);
		auditoria.registrar(AuditoriaService.LAMINA, creada.id(), Accion.CREAR, null, creada);
		return creada;
	}

	@Transactional
	public LaminaResponse actualizar(Long id, LaminaRequest datos) {
		Lamina lamina = buscar(id);
		Album album = lamina.getAlbum();
		validarNumero(album, datos.numero());
		if (laminas.existsByAlbumIdAndNumeroAndIdNot(album.getId(), datos.numero(), id)) {
			throw new ConflictoException("La lámina " + datos.numero() + " ya existe en el álbum.");
		}
		LaminaResponse antes = LaminaResponse.de(lamina);
		LaminaResponse despues = guardar(lamina, datos);
		auditoria.registrar(AuditoriaService.LAMINA, id, Accion.ACTUALIZAR, antes, despues);
		return despues;
	}

	/** Suma o resta copias, por ejemplo al abrir un sobre o entregar una repetida. */
	@Transactional
	public LaminaResponse variarCantidad(Long id, int variacion) {
		Lamina lamina = buscar(id);
		LaminaResponse antes = LaminaResponse.de(lamina);
		lamina.setCantidad(cantidadValida(lamina.getNumero(), lamina.getCantidad() + variacion));
		LaminaResponse despues = LaminaResponse.de(laminas.saveAndFlush(lamina));
		auditoria.registrar(AuditoriaService.LAMINA, id, Accion.ACTUALIZAR, antes, despues);
		return despues;
	}

	@Transactional
	public void eliminar(Long id) {
		Lamina lamina = buscar(id);
		LaminaResponse antes = LaminaResponse.de(lamina);
		if (lamina.getFotoTipo() != null) {
			fotos.deleteById(id);
		}
		laminas.delete(lamina);
		auditoria.registrar(AuditoriaService.LAMINA, id, Accion.ELIMINAR, antes, null);
	}

	/**
	 * Carga un listado en una sola transacción. Si un número se repite en el listado o ya existe en
	 * el álbum, suma sus copias. Si un elemento es inválido, no se guarda ninguno.
	 */
	@Transactional
	public CargaResponse cargar(Long albumId, CargaRequest carga) {
		Album album = albumes.buscar(albumId);
		List<Integer> numeros = carga.laminas().stream().map(LaminaRequest::numero).distinct().toList();
		numeros.forEach(numero -> validarNumero(album, numero));

		// Una sola consulta para todas las láminas existentes, en vez de una por elemento.
		Map<Integer, Lamina> porNumero = laminas.findByAlbumIdAndNumeroIn(albumId, numeros).stream()
				.collect(Collectors.toMap(Lamina::getNumero, Function.identity(), (a, b) -> a, TreeMap::new));
		Map<Integer, LaminaResponse> antes = new TreeMap<>();
		porNumero.forEach((numero, lamina) -> antes.put(numero, LaminaResponse.de(lamina)));

		for (LaminaRequest datos : carga.laminas()) {
			Lamina lamina = porNumero.get(datos.numero());
			if (lamina == null) {
				lamina = new Lamina(album, datos.numero());
				lamina.setNombre(datos.nombreODefecto());
				lamina.setTipo(datos.tipoODefecto());
				porNumero.put(datos.numero(), lamina);
			}
			lamina.setCantidad(cantidadValida(datos.numero(), lamina.getCantidad() + datos.cantidadODefecto()));
		}

		List<LaminaResponse> guardadas = laminas.saveAllAndFlush(porNumero.values()).stream()
				.map(LaminaResponse::de).toList();
		for (LaminaResponse despues : guardadas) {
			LaminaResponse previa = antes.get(despues.numero());
			auditoria.registrar(AuditoriaService.LAMINA, despues.id(),
					previa == null ? Accion.CREAR : Accion.ACTUALIZAR, previa, despues);
		}
		return new CargaResponse(carga.laminas().size(), guardadas.size() - antes.size(), antes.size(), guardadas);
	}

	/** Números del 1 al total que no están registrados o tienen cantidad 0. */
	public FaltantesResponse faltantes(Long albumId) {
		Album album = albumes.buscar(albumId);
		Map<Integer, Lamina> porNumero = laminas.findByAlbumIdOrderByNumero(albumId).stream()
				.collect(Collectors.toMap(Lamina::getNumero, Function.identity()));
		List<FaltantesResponse.Faltante> faltan = new ArrayList<>();
		for (int numero = 1; numero <= album.getTotalLaminas(); numero++) {
			Lamina lamina = porNumero.get(numero);
			if (lamina == null || lamina.getCantidad() == 0) {
				faltan.add(new FaltantesResponse.Faltante(numero, lamina == null ? null : lamina.getNombre()));
			}
		}
		return new FaltantesResponse(albumId, album.getNombre(), album.getTotalLaminas(), faltan.size(), faltan);
	}

	/** Láminas con 2 copias o más, con la cantidad de repetidas de cada una. */
	public RepetidasResponse repetidas(Long albumId) {
		Album album = albumes.buscar(albumId);
		List<RepetidasResponse.Repetida> lista = laminas
				.findByAlbumIdAndCantidadGreaterThanOrderByNumero(albumId, 1).stream()
				.map(RepetidasResponse.Repetida::de).toList();
		int total = lista.stream().mapToInt(RepetidasResponse.Repetida::repetidas).sum();
		return new RepetidasResponse(albumId, album.getNombre(), total, lista);
	}

	public ResumenResponse resumen(Long albumId) {
		FaltantesResponse faltantes = faltantes(albumId);
		int obtenidas = faltantes.totalLaminas() - faltantes.cantidadFaltantes();
		double porcentaje = Math.round(obtenidas * 1000.0 / faltantes.totalLaminas()) / 10.0;
		return new ResumenResponse(albumId, faltantes.album(), faltantes.totalLaminas(), obtenidas,
				faltantes.cantidadFaltantes(), repetidas(albumId).totalRepetidas(), porcentaje);
	}

	Lamina buscar(Long id) {
		return laminas.findById(id)
				.orElseThrow(() -> new RecursoNoEncontradoException("No existe la lámina con id " + id + "."));
	}

	private LaminaResponse guardar(Lamina lamina, LaminaRequest datos) {
		lamina.setNumero(datos.numero());
		lamina.setNombre(datos.nombreODefecto());
		lamina.setTipo(datos.tipoODefecto());
		lamina.setCantidad(datos.cantidadODefecto());
		return LaminaResponse.de(laminas.saveAndFlush(lamina));
	}

	private void validarNumero(Album album, int numero) {
		if (numero > album.getTotalLaminas()) {
			throw new ReglaNegocioException("La lámina " + numero + " no existe: el álbum tiene "
					+ album.getTotalLaminas() + " láminas.");
		}
	}

	private int cantidadValida(int numero, int cantidad) {
		if (cantidad < 0 || cantidad > CANTIDAD_MAXIMA) {
			throw new ReglaNegocioException("La cantidad de la lámina " + numero + " debe quedar entre 0 y "
					+ CANTIDAD_MAXIMA + ".");
		}
		return cantidad;
	}
}

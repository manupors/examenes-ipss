package cl.ipss.albumes.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import cl.ipss.albumes.dto.LaminaResponse;
import cl.ipss.albumes.exception.RecursoNoEncontradoException;
import cl.ipss.albumes.exception.ReglaNegocioException;
import cl.ipss.albumes.model.Accion;
import cl.ipss.albumes.model.FotoLamina;
import cl.ipss.albumes.model.Lamina;
import cl.ipss.albumes.repository.FotoLaminaRepository;
import cl.ipss.albumes.repository.LaminaRepository;

/** Foto opcional de cada lámina. */
@Service
@Transactional(readOnly = true)
public class FotoService {

	public record Foto(String tipo, byte[] contenido) {
	}

	private final FotoLaminaRepository fotos;
	private final LaminaRepository laminas;
	private final LaminaService servicioLaminas;
	private final AuditoriaService auditoria;

	public FotoService(FotoLaminaRepository fotos, LaminaRepository laminas, LaminaService servicioLaminas,
			AuditoriaService auditoria) {
		this.fotos = fotos;
		this.laminas = laminas;
		this.servicioLaminas = servicioLaminas;
		this.auditoria = auditoria;
	}

	public Foto obtener(Long laminaId) {
		Lamina lamina = servicioLaminas.buscar(laminaId);
		return fotos.findById(laminaId)
				.map(foto -> new Foto(lamina.getFotoTipo(), foto.getContenido()))
				.orElseThrow(() -> new RecursoNoEncontradoException("La lámina " + laminaId + " no tiene foto."));
	}

	@Transactional
	public LaminaResponse guardar(Long laminaId, byte[] contenido) {
		Lamina lamina = servicioLaminas.buscar(laminaId);
		String tipo = detectarTipo(contenido);
		if (tipo == null) {
			throw new ReglaNegocioException("La foto debe ser una imagen JPG, PNG o WEBP.");
		}
		LaminaResponse antes = LaminaResponse.de(lamina);
		fotos.save(new FotoLamina(laminaId, contenido));
		return cambiarTipo(lamina, tipo, antes);
	}

	@Transactional
	public void eliminar(Long laminaId) {
		Lamina lamina = servicioLaminas.buscar(laminaId);
		if (lamina.getFotoTipo() == null) {
			throw new RecursoNoEncontradoException("La lámina " + laminaId + " no tiene foto.");
		}
		LaminaResponse antes = LaminaResponse.de(lamina);
		fotos.deleteById(laminaId);
		cambiarTipo(lamina, null, antes);
	}

	private LaminaResponse cambiarTipo(Lamina lamina, String tipo, LaminaResponse antes) {
		lamina.setFotoTipo(tipo);
		LaminaResponse despues = LaminaResponse.de(laminas.saveAndFlush(lamina));
		auditoria.registrar(AuditoriaService.LAMINA, lamina.getId(), Accion.ACTUALIZAR, antes, despues);
		return despues;
	}

	/** Revisa los primeros bytes: el nombre y el tipo declarado por el cliente se pueden falsear. */
	static String detectarTipo(byte[] b) {
		if (empieza(b, 0, 0xFF, 0xD8, 0xFF)) {
			return "image/jpeg";
		}
		if (empieza(b, 0, 0x89, 'P', 'N', 'G')) {
			return "image/png";
		}
		if (empieza(b, 0, 'R', 'I', 'F', 'F') && empieza(b, 8, 'W', 'E', 'B', 'P')) {
			return "image/webp";
		}
		return null;
	}

	private static boolean empieza(byte[] b, int desde, int... firma) {
		if (b.length < desde + firma.length) {
			return false;
		}
		for (int i = 0; i < firma.length; i++) {
			if ((b[desde + i] & 0xFF) != firma[i]) {
				return false;
			}
		}
		return true;
	}
}

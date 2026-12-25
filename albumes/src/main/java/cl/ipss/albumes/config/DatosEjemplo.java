package cl.ipss.albumes.config;

import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import cl.ipss.albumes.dto.AlbumRequest;
import cl.ipss.albumes.dto.CargaRequest;
import cl.ipss.albumes.dto.LaminaRequest;
import cl.ipss.albumes.model.TipoLamina;
import cl.ipss.albumes.model.TipoLaminas;
import cl.ipss.albumes.repository.AlbumRepository;
import cl.ipss.albumes.service.AlbumService;
import cl.ipss.albumes.service.LaminaService;

/** Carga álbumes de ejemplo la primera vez, usando los mismos servicios que la API. */
@Component
@ConditionalOnProperty(name = "albumes.datos-ejemplo", havingValue = "true")
public class DatosEjemplo implements ApplicationRunner {

	private final AlbumRepository repositorio;
	private final AlbumService albumes;
	private final LaminaService laminas;

	public DatosEjemplo(AlbumRepository repositorio, AlbumService albumes, LaminaService laminas) {
		this.repositorio = repositorio;
		this.albumes = albumes;
		this.laminas = laminas;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (repositorio.count() > 0) {
			return;
		}
		crear("Fauna de Chile", LocalDate.of(2025, 3, 10), TipoLaminas.AUTOADHESIVA, 12,
				"Animales nativos desde el altiplano hasta la Patagonia", List.of(
						lamina(1, "Puma", TipoLamina.BRILLANTE, 1), lamina(2, "Cóndor andino", TipoLamina.ESPECIAL, 2),
						lamina(3, "Huemul", TipoLamina.BRILLANTE, 1), lamina(4, "Pudú", TipoLamina.NORMAL, 4),
						lamina(6, "Zorro culpeo", TipoLamina.NORMAL, 1), lamina(7, "Guanaco", TipoLamina.NORMAL, 3),
						lamina(9, "Pingüino de Humboldt", TipoLamina.NORMAL, 1),
						lamina(11, "Monito del monte", TipoLamina.NORMAL, 0)));
		crear("Volcanes de Chile", LocalDate.of(2025, 8, 1), TipoLaminas.CARTON, 8,
				"Los volcanes más conocidos del país", List.of(
						lamina(1, "Ojos del Salado", TipoLamina.ESPECIAL, 1), lamina(2, "Villarrica", TipoLamina.BRILLANTE, 3),
						lamina(3, "Osorno", TipoLamina.NORMAL, 1), lamina(5, "Lonquimay", TipoLamina.NORMAL, 2)));
		crear("Selecciones de fútbol 2026", LocalDate.of(2026, 5, 1), TipoLaminas.AUTOADHESIVA, 10,
				"Camisetas, estadios y copa del torneo", List.of(
						lamina(1, "Copa del torneo", TipoLamina.ESPECIAL, 1), lamina(2, "Estadio de la final", TipoLamina.BRILLANTE, 1),
						lamina(5, "Balón oficial", TipoLamina.NORMAL, 5)));
	}

	private void crear(String nombre, LocalDate fecha, TipoLaminas tipo, int total, String descripcion,
			List<LaminaRequest> listado) {
		Long id = albumes.crear(new AlbumRequest(nombre, null, fecha, tipo, total, descripcion)).id();
		laminas.cargar(id, new CargaRequest(listado));
	}

	private LaminaRequest lamina(int numero, String nombre, TipoLamina tipo, int cantidad) {
		return new LaminaRequest(numero, nombre, tipo, cantidad);
	}
}

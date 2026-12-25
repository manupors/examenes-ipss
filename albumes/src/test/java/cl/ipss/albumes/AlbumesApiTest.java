package cl.ipss.albumes;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.jayway.jsonpath.JsonPath;

/** Recorre la API completa con una base H2 en memoria. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AlbumesApiTest {

	private static int secuencia;

	@Autowired
	private MockMvc mvc;

	private String album;

	@BeforeEach
	void crearAlbum() throws Exception {
		album = "/api/albumes/" + id(enviar("/api/albumes", album("Álbum " + ++secuencia, 10)));
	}

	@Test
	void cargaUnListadoYCalculaFaltantesYRepetidas() throws Exception {
		enviar(album + "/laminas/lote",
				"{\"laminas\":[{\"numero\":1,\"cantidad\":3},{\"numero\":2},{\"numero\":2},{\"numero\":4}]}")
				.andExpect(status().isOk()).andExpect(jsonPath("$.creadas").value(3));

		mvc.perform(get(album + "/laminas/faltantes")).andExpect(status().isOk())
				.andExpect(jsonPath("$.laminas[*].numero", contains(3, 5, 6, 7, 8, 9, 10)));
		mvc.perform(get(album + "/laminas/repetidas")).andExpect(status().isOk())
				.andExpect(jsonPath("$.totalRepetidas").value(3))
				.andExpect(jsonPath("$.laminas[*].repetidas", contains(2, 1)));
	}

	@Test
	void unaCargaConErroresNoGuardaNada() throws Exception {
		enviar(album + "/laminas/lote", "{\"laminas\":[{\"numero\":1},{\"numero\":99}]}")
				.andExpect(status().isUnprocessableEntity());
		mvc.perform(get(album + "/laminas")).andExpect(jsonPath("$.totalElementos").value(0));
	}

	@Test
	void validaLosDatosDelAlbum() throws Exception {
		enviar("/api/albumes", "{\"nombre\":\" \",\"totalLaminas\":0}").andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errores.nombre").exists())
				.andExpect(jsonPath("$.errores.totalLaminas").exists())
				.andExpect(jsonPath("$.errores.fechaLanzamiento").exists());
		enviar("/api/albumes", album("Álbum " + secuencia, 5)).andExpect(status().isConflict());
	}

	@Test
	void guardaYEntregaLaFoto() throws Exception {
		long id = id(enviar(album + "/laminas", "{\"numero\":1}").andExpect(status().isCreated()));
		byte[] png = { (byte) 0x89, 'P', 'N', 'G', 1, 2, 3 };
		mvc.perform(multipart(HttpMethod.PUT, "/api/laminas/" + id + "/foto")
				.file(new MockMultipartFile("foto", "foto.png", "image/png", png))).andExpect(status().isOk());
		mvc.perform(get("/api/laminas/" + id + "/foto")).andExpect(content().contentType(MediaType.IMAGE_PNG))
				.andExpect(content().bytes(png));
	}

	@Test
	void auditaElUsuarioYLosDatosAnteriores() throws Exception {
		long id = id(enviar(album + "/laminas", "{\"numero\":1}"));
		mvc.perform(patch("/api/laminas/" + id + "/cantidad").header("X-Usuario", "ana")
				.contentType(MediaType.APPLICATION_JSON).content("{\"variacion\":2}")).andExpect(status().isOk());
		mvc.perform(get("/api/auditoria?entidad=LAMINA&entidadId=" + id))
				.andExpect(jsonPath("$.contenido[0].usuario").value("ana"))
				.andExpect(jsonPath("$.contenido[0].accion").value("ACTUALIZAR"))
				.andExpect(jsonPath("$.contenido[0].antes.cantidad").value(1))
				.andExpect(jsonPath("$.contenido[0].despues.cantidad").value(3));
	}

	@Test
	void eliminaElAlbumConSusLaminas() throws Exception {
		long id = id(enviar(album + "/laminas", "{\"numero\":1}"));
		mvc.perform(delete(album)).andExpect(status().isNoContent());
		mvc.perform(get(album)).andExpect(status().isNotFound());
		mvc.perform(get("/api/laminas/" + id)).andExpect(status().isNotFound());
	}

	private ResultActions enviar(String ruta, String json) throws Exception {
		return mvc.perform(post(ruta).contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private long id(ResultActions resultado) throws Exception {
		Number id = JsonPath.read(resultado.andReturn().getResponse().getContentAsString(), "$.id");
		return id.longValue();
	}

	private String album(String nombre, int total) {
		return """
				{"nombre":"%s","fechaLanzamiento":"2026-05-01","tipoLaminas":"AUTOADHESIVA","totalLaminas":%d}"""
				.formatted(nombre, total);
	}
}

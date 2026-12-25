import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.imageio.ImageIO;

/**
 * Prueba todos los endpoints contra la aplicación en ejecución y guarda cada solicitud y respuesta
 * en evidencias.html, listo para tomar las capturas del informe.
 *
 * Uso, con la aplicación iniciada:
 *   java -Dfile.encoding=UTF-8 pruebas/Pruebas.java
 *   java -Dfile.encoding=UTF-8 pruebas/Pruebas.java http://localhost:8081
 */
public class Pruebas {

	private static final HttpClient CLIENTE = HttpClient.newHttpClient();
	private static final StringBuilder TARJETAS = new StringBuilder();
	private static String base = "http://localhost:8080";
	/** Cada bloque de evidencias.html cabe en una captura de pantalla. */
	private static final int POR_BLOQUE = 6;
	private static final int LINEAS_VISIBLES = 13;
	private static int numero;
	private static int fallas;

	public static void main(String[] args) throws Exception {
		if (args.length > 0) {
			base = args[0];
		}
		String nombre = "Mundial 2026 " + DateTimeFormatter.ofPattern("ddHHmmss").format(LocalDateTime.now());
		String album = """
				{"nombre":"%s","imagen":"https://ejemplo.cl/portada.jpg","fechaLanzamiento":"2026-05-01",\
				"tipoLaminas":"AUTOADHESIVA","totalLaminas":%d,"descripcion":"Colección de prueba"}""";

		String creado = probar("Crear álbum", "POST", "/api/albumes", album.formatted(nombre, 10), 201, "\"id\"");
		String a = "/api/albumes/" + id(creado);
		probar("Rechazar álbum con datos inválidos", "POST", "/api/albumes",
				"{\"nombre\":\"\",\"totalLaminas\":0}", 400, "\"errores\"");
		probar("Rechazar nombre duplicado", "POST", "/api/albumes", album.formatted(nombre, 10), 409, "Ya existe");
		probar("Listar álbumes con filtro", "GET", "/api/albumes?nombre=mundial&size=5", null, 200, "contenido");
		probar("Obtener álbum", "GET", a, null, 200, nombre);
		probar("Actualizar álbum", "PUT", a, album.formatted(nombre + " Chile", 12), 200, "\"totalLaminas\":12");
		probar("Álbum inexistente", "GET", "/api/albumes/999999", null, 404, "No existe");

		String lamina = probar("Agregar lámina", "POST", a + "/laminas",
				"{\"numero\":1,\"nombre\":\"Copa\",\"tipo\":\"BRILLANTE\",\"cantidad\":1}", 201, "\"numero\":1");
		String l = "/api/laminas/" + id(lamina);
		probar("Rechazar lámina fuera del álbum", "POST", a + "/laminas", "{\"numero\":50}", 422, "no existe");
		probar("Cargar listado de láminas", "POST", a + "/laminas/lote",
				"{\"laminas\":[{\"numero\":1},{\"numero\":2,\"cantidad\":3},{\"numero\":5},{\"numero\":5},{\"numero\":7}]}",
				200, "\"creadas\":3");
		probar("Láminas faltantes", "GET", a + "/laminas/faltantes", null, 200, "\"cantidadFaltantes\":8");
		probar("Láminas repetidas", "GET", a + "/laminas/repetidas", null, 200, "\"totalRepetidas\":4");
		probar("Resumen de la colección", "GET", a + "/resumen", null, 200, "\"obtenidas\":4");
		probar("Listar láminas", "GET", a + "/laminas?size=2", null, 200, "\"totalElementos\":4");
		probar("Obtener lámina", "GET", l, null, 200, "Copa");
		probar("Actualizar lámina", "PUT", l,
				"{\"numero\":1,\"nombre\":\"Copa dorada\",\"tipo\":\"ESPECIAL\",\"cantidad\":2}", 200, "Copa dorada");
		probar("Restar una copia", "PATCH", l + "/cantidad", "{\"variacion\":-1}", 200, "\"cantidad\":1");
		probarFoto("Subir foto", l + "/foto", png(), 200, "/foto");
		probar("Ver foto", "GET", l + "/foto", null, 200, "");
		probarFoto("Rechazar archivo que no es imagen", l + "/foto", "texto".getBytes(StandardCharsets.UTF_8), 422,
				"debe ser una imagen");
		probar("Eliminar foto", "DELETE", l + "/foto", null, 204, "");
		probar("Eliminar lámina", "DELETE", l, null, 204, "");
		probar("Eliminar álbum", "DELETE", a, null, 204, "");
		probar("Historial de auditoría", "GET", "/api/auditoria?size=3", null, 200, "ELIMINAR");

		guardar();
		System.out.printf("%n%d pruebas, %d fallidas. Detalle en %s%n", numero, fallas,
				Path.of("evidencias.html").toAbsolutePath());
		System.exit(fallas == 0 ? 0 : 1);
	}

	private static String probar(String titulo, String metodo, String ruta, String json, int esperado, String contiene)
			throws Exception {
		HttpRequest.Builder solicitud = HttpRequest.newBuilder(URI.create(base + ruta)).header("X-Usuario", "ana")
				.method(metodo, json == null ? BodyPublishers.noBody() : BodyPublishers.ofString(json));
		if (json != null) {
			solicitud.header("Content-Type", "application/json");
		}
		return ejecutar(titulo, solicitud.build(), json == null ? "" : json, esperado, contiene);
	}

	private static void probarFoto(String titulo, String ruta, byte[] archivo, int esperado, String contiene)
			throws Exception {
		ByteArrayOutputStream cuerpo = new ByteArrayOutputStream();
		cuerpo.writeBytes(("--limite\r\nContent-Disposition: form-data; name=\"foto\"; filename=\"foto.png\"\r\n"
				+ "Content-Type: image/png\r\n\r\n").getBytes(StandardCharsets.UTF_8));
		cuerpo.writeBytes(archivo);
		cuerpo.writeBytes("\r\n--limite--\r\n".getBytes(StandardCharsets.UTF_8));
		HttpRequest solicitud = HttpRequest.newBuilder(URI.create(base + ruta)).header("X-Usuario", "ana")
				.header("Content-Type", "multipart/form-data; boundary=limite")
				.PUT(BodyPublishers.ofByteArray(cuerpo.toByteArray())).build();
		ejecutar(titulo, solicitud, "(archivo foto.png, " + archivo.length + " bytes)", esperado, contiene);
	}

	private static String ejecutar(String titulo, HttpRequest solicitud, String enviado, int esperado, String contiene)
			throws Exception {
		HttpResponse<byte[]> respuesta;
		try {
			respuesta = CLIENTE.send(solicitud, BodyHandlers.ofByteArray());
		} catch (java.net.ConnectException e) {
			System.err.println("No hay respuesta en " + base + ". Inicie la aplicación y repita las pruebas.");
			System.exit(2);
			return "";
		}
		boolean esImagen = respuesta.headers().firstValue("Content-Type").orElse("").startsWith("image/");
		String recibido = esImagen ? "(imagen, " + respuesta.body().length + " bytes)"
				: new String(respuesta.body(), StandardCharsets.UTF_8);
		boolean correcta = respuesta.statusCode() == esperado && recibido.contains(contiene);
		numero++;
		if (!correcta) {
			fallas++;
		}
		String linea = solicitud.method() + " " + solicitud.uri().toString().substring(base.length());
		System.out.printf("%-6s %2d. %-38s %d%n", correcta ? "OK" : "FALLA", numero, titulo, respuesta.statusCode());
		if (numero % POR_BLOQUE == 1) {
			TARJETAS.append(numero == 1 ? "" : "</div>").append("<h2 class=\"bloque\">Bloque ")
					.append(numero / POR_BLOQUE + 1).append("</h2><div class=\"grilla\">");
		}
		TARJETAS.append("""
				<section class="%s"><h3 class="titulo">%d. %s</h3><p><b>%s</b> esperado %d, obtenido <b>%d</b> (%s)</p>
				%s<h3>Response</h3><pre>%s</pre></section>
				""".formatted(correcta ? "ok" : "falla", numero, escapar(titulo), escapar(linea), esperado,
				respuesta.statusCode(), correcta ? "correcta" : "fallida",
				enviado.isEmpty() ? "" : "<h3>Request</h3><pre>" + escapar(recortar(formatear(enviado))) + "</pre>",
				recibido.isEmpty() ? "(sin contenido)" : escapar(recortar(formatear(recibido)))));
		return recibido;
	}

	private static void guardar() throws Exception {
		Files.writeString(Path.of("evidencias.html"), """
				<!doctype html><html lang="es"><meta charset="utf-8"><title>Evidencias de pruebas</title>
				<style>body{font:14px Arial,sans-serif;width:1240px;margin:20px auto;color:#1c2733}
				.grilla{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;align-items:start;margin-bottom:60px}
				section{border:1px solid #cfd6dd;border-top:4px solid #2e7d4f;padding:8px 12px;min-width:0}
				section.falla{border-top-color:#b3261e}p{margin:4px 0;overflow-wrap:anywhere}
				h3{font-size:12px;margin:6px 0 3px}h3.titulo{font-size:15px}
				pre{background:#f3f5f7;padding:7px;margin:0;white-space:pre-wrap;font-size:12px;overflow-wrap:anywhere}</style>
				<h1>Evidencias de pruebas</h1><p>%s. Servidor %s. %d pruebas, %d fallidas.</p>
				""".formatted(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm").format(LocalDateTime.now()), base, numero,
				fallas) + TARJETAS + "</div></html>");
	}

	private static String id(String json) {
		Matcher m = Pattern.compile("\"id\":(\\d+)").matcher(json);
		if (!m.find()) {
			System.err.println("La respuesta no trae id: " + json);
			System.exit(1);
		}
		return m.group(1);
	}

	/** Sangría simple de JSON, sin tocar lo que va entre comillas. */
	private static String formatear(String json) {
		if (!json.startsWith("{") && !json.startsWith("[")) {
			return json;
		}
		StringBuilder salida = new StringBuilder();
		int nivel = 0;
		boolean texto = false;
		for (int i = 0; i < json.length(); i++) {
			char c = json.charAt(i);
			if (c == '"' && json.charAt(Math.max(0, i - 1)) != '\\') {
				texto = !texto;
			}
			if (!texto && (c == '}' || c == ']')) {
				salida.append('\n').append("  ".repeat(--nivel));
			}
			salida.append(c);
			if (!texto && (c == '{' || c == '[')) {
				salida.append('\n').append("  ".repeat(++nivel));
			} else if (!texto && c == ',') {
				salida.append('\n').append("  ".repeat(nivel));
			} else if (!texto && c == ':') {
				salida.append(' ');
			}
		}
		return salida.toString();
	}

	private static String recortar(String texto) {
		String[] lineas = texto.split("\n");
		if (lineas.length <= LINEAS_VISIBLES) {
			return texto;
		}
		return String.join("\n", java.util.Arrays.copyOf(lineas, LINEAS_VISIBLES)) + "\n(" + (lineas.length - LINEAS_VISIBLES)
				+ " líneas más)";
	}

	private static String escapar(String s) {
		return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
	}

	private static byte[] png() throws Exception {
		BufferedImage imagen = new BufferedImage(60, 80, BufferedImage.TYPE_INT_RGB);
		for (int x = 0; x < 60; x++) {
			for (int y = 0; y < 80; y++) {
				imagen.setRGB(x, y, new Color(200, 160 + y / 2, x * 2).getRGB());
			}
		}
		ByteArrayOutputStream salida = new ByteArrayOutputStream();
		ImageIO.write(imagen, "png", salida);
		return salida.toByteArray();
	}
}

package cl.ipss.albumes.exception;

/** 404: el álbum, la lámina o la foto no existe. */
public class RecursoNoEncontradoException extends RuntimeException {

	public RecursoNoEncontradoException(String mensaje) {
		super(mensaje);
	}
}

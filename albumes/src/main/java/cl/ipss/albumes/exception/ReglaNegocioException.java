package cl.ipss.albumes.exception;

/** 422: el formato es correcto, pero no cumple una regla de la colección. */
public class ReglaNegocioException extends RuntimeException {

	public ReglaNegocioException(String mensaje) {
		super(mensaje);
	}
}

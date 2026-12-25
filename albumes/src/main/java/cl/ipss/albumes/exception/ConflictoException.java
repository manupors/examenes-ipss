package cl.ipss.albumes.exception;

/** 409: el dato choca con otro ya registrado. */
public class ConflictoException extends RuntimeException {

	public ConflictoException(String mensaje) {
		super(mensaje);
	}
}

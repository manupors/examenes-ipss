package cl.ipss.albumes.exception;

import java.util.Map;
import java.util.TreeMap;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.mapping.PropertyReferenceException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Convierte los errores en respuestas JSON uniformes (formato ProblemDetail, RFC 9457). */
@RestControllerAdvice
public class ManejadorErrores extends ResponseEntityExceptionHandler {

	@ExceptionHandler(RecursoNoEncontradoException.class)
	public ProblemDetail noEncontrado(RecursoNoEncontradoException e) {
		return problema(HttpStatus.NOT_FOUND, "Recurso no encontrado", e.getMessage());
	}

	@ExceptionHandler(ConflictoException.class)
	public ProblemDetail conflicto(ConflictoException e) {
		return problema(HttpStatus.CONFLICT, "Dato duplicado", e.getMessage());
	}

	@ExceptionHandler(ReglaNegocioException.class)
	public ProblemDetail reglaNegocio(ReglaNegocioException e) {
		return problema(HttpStatus.UNPROCESSABLE_ENTITY, "Regla de negocio", e.getMessage());
	}

	/** Última defensa: dos solicitudes simultáneas que la base de datos detecta como duplicadas. */
	@ExceptionHandler(DataIntegrityViolationException.class)
	public ProblemDetail integridad(DataIntegrityViolationException e) {
		return problema(HttpStatus.CONFLICT, "Integridad de datos",
				"La operación choca con datos ya registrados.");
	}

	@ExceptionHandler(OptimisticLockingFailureException.class)
	public ProblemDetail edicionSimultanea(OptimisticLockingFailureException e) {
		return problema(HttpStatus.CONFLICT, "Edición simultánea",
				"Otro usuario modificó el registro. Vuelva a consultarlo e intente otra vez.");
	}

	@ExceptionHandler(PropertyReferenceException.class)
	public ProblemDetail ordenInvalido(PropertyReferenceException e) {
		return problema(HttpStatus.BAD_REQUEST, "Orden inválido",
				"No se puede ordenar por '" + e.getPropertyName() + "'.");
	}

	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		Map<String, String> errores = new TreeMap<>();
		for (FieldError error : ex.getBindingResult().getFieldErrors()) {
			errores.putIfAbsent(error.getField(), error.getDefaultMessage());
		}
		ProblemDetail detalle = problema(HttpStatus.BAD_REQUEST, "Datos inválidos", "Revise los campos indicados.");
		detalle.setProperty("errores", errores);
		return ResponseEntity.badRequest().headers(headers).body(detalle);
	}

	@Override
	protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		return ResponseEntity.badRequest().headers(headers).body(problema(HttpStatus.BAD_REQUEST, "JSON inválido",
				"El cuerpo no es JSON válido o contiene un valor no permitido."));
	}

	private ProblemDetail problema(HttpStatus estado, String titulo, String detalle) {
		ProblemDetail problema = ProblemDetail.forStatusAndDetail(estado, detalle);
		problema.setTitle(titulo);
		return problema;
	}
}

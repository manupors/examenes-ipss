package cl.ipss.albumes.service;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import cl.ipss.albumes.dto.AuditoriaResponse;

/** Transmite cada cambio confirmado a los clientes conectados (Server-Sent Events). */
@Component
public class AuditoriaEnVivo {

	private static final long DURACION_MS = 30 * 60 * 1000L;

	private final List<SseEmitter> clientes = new CopyOnWriteArrayList<>();

	public SseEmitter suscribir() {
		SseEmitter cliente = new SseEmitter(DURACION_MS);
		cliente.onCompletion(() -> clientes.remove(cliente));
		cliente.onTimeout(cliente::complete);
		cliente.onError(e -> clientes.remove(cliente));
		clientes.add(cliente);
		enviar(cliente, SseEmitter.event().comment("conectado"));
		return cliente;
	}

	/** Se ejecuta después del commit: nunca avisa de un cambio que se revirtió. */
	@TransactionalEventListener
	public void alConfirmar(AuditoriaResponse cambio) {
		for (SseEmitter cliente : clientes) {
			enviar(cliente, SseEmitter.event().id(String.valueOf(cambio.id())).name("cambio").data(cambio));
		}
	}

	private void enviar(SseEmitter cliente, SseEmitter.SseEventBuilder evento) {
		try {
			cliente.send(evento);
		} catch (IOException | IllegalStateException e) {
			clientes.remove(cliente);
		}
	}
}

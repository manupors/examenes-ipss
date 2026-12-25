package cl.ipss.albumes.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import cl.ipss.albumes.model.RegistroAuditoria;

public interface AuditoriaRepository extends JpaRepository<RegistroAuditoria, Long> {

	Page<RegistroAuditoria> findByEntidad(String entidad, Pageable pagina);

	Page<RegistroAuditoria> findByEntidadAndEntidadId(String entidad, Long entidadId, Pageable pagina);
}

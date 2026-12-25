package cl.ipss.albumes.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import cl.ipss.albumes.model.Album;

public interface AlbumRepository extends JpaRepository<Album, Long> {

	Page<Album> findByNombreContainingIgnoreCase(String nombre, Pageable pagina);

	boolean existsByNombreIgnoreCase(String nombre);

	boolean existsByNombreIgnoreCaseAndIdNot(String nombre, Long id);
}

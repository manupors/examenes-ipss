package cl.ipss.albumes.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import cl.ipss.albumes.model.Lamina;

public interface LaminaRepository extends JpaRepository<Lamina, Long> {

	Page<Lamina> findByAlbumId(Long albumId, Pageable pagina);

	List<Lamina> findByAlbumIdOrderByNumero(Long albumId);

	List<Lamina> findByAlbumIdAndNumeroIn(Long albumId, Collection<Integer> numeros);

	/** Con cantidad = 1 entrega las repetidas: 2 copias o más. */
	List<Lamina> findByAlbumIdAndCantidadGreaterThanOrderByNumero(Long albumId, int cantidad);

	boolean existsByAlbumIdAndNumero(Long albumId, int numero);

	boolean existsByAlbumIdAndNumeroAndIdNot(Long albumId, int numero, Long id);

	boolean existsByAlbumIdAndNumeroGreaterThan(Long albumId, int numero);

	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("delete from Lamina l where l.album.id = :albumId")
	int eliminarPorAlbum(@Param("albumId") Long albumId);
}

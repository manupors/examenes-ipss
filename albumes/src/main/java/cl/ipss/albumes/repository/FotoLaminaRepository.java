package cl.ipss.albumes.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import cl.ipss.albumes.model.FotoLamina;

public interface FotoLaminaRepository extends JpaRepository<FotoLamina, Long> {

	@Modifying(flushAutomatically = true, clearAutomatically = true)
	@Query("delete from FotoLamina f where f.laminaId in (select l.id from Lamina l where l.album.id = :albumId)")
	int eliminarPorAlbum(@Param("albumId") Long albumId);
}

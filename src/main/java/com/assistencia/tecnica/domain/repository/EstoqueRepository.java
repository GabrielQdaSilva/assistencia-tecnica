package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Estoque;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface EstoqueRepository extends JpaRepository<Estoque, Long> {
    @Query("SELECT e FROM Estoque e WHERE e.ativo = true AND e.quantidade <= e.estoqueMinimo")
    List<Estoque> findByAtivoTrueAndQuantidadeLessThanEqualEstoqueMinimo();
}
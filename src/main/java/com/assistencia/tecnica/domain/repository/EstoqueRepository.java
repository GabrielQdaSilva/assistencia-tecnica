package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Estoque;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface EstoqueRepository extends JpaRepository<Estoque, Long> {
    @Query("SELECT e FROM Estoque e WHERE e.ativo = true AND e.quantidade <= e.estoqueMinimo")
    List<Estoque> findByAtivoTrueAndQuantidadeLessThanEqualEstoqueMinimo();

    @Query("SELECT e FROM Estoque e WHERE e.ativo = true AND e.quantidade <= e.estoqueMinimo")
    Page<Estoque> findByAtivoTrueAndQuantidadeLessThanEqualEstoqueMinimo(Pageable pageable);

    Optional<Estoque> findByNome(String nome);
}
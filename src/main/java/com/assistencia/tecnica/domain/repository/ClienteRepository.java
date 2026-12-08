package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Cliente;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findByEmailAndAtivoTrue(String email);
    Optional<Cliente> findByEmail(String email);
    boolean existsByEmailAndAtivoTrue(String email);
    List<Cliente> findByAtivoTrueOrderByNomeAsc();
}
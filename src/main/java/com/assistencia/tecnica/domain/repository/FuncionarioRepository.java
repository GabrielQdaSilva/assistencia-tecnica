package com.assistencia.tecnica.domain.repository;

import com.assistencia.tecnica.domain.model.Funcionario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long> {
    Optional<Funcionario> findByEmailAndAtivoTrue(String email);
    Optional<Funcionario> findByEmail(String email);
    boolean existsByEmailAndAtivoTrue(String email);
}
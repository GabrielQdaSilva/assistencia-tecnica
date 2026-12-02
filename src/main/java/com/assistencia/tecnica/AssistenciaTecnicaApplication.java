package com.assistencia.tecnica;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class AssistenciaTecnicaApplication {
    public static void main(String[] args) {
        SpringApplication.run(AssistenciaTecnicaApplication.class, args);
    }
}
package com.assistencia.tecnica.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@Configuration
@EnableMethodSecurity(preEnabled = true, jsr250Enabled = true)
public class MethodSecurityConfig {}
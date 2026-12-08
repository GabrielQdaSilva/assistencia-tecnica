package com.assistencia.tecnica.application.validation;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.util.regex.Pattern;

@Target({ElementType.FIELD, ElementType.METHOD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PhoneBrValidator.class)
public @interface ValidPhoneBr {
    String message() default "Telefone brasileiro inválido (ex: 11999999999 ou 1133224455)";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    /**
     * Modo de validação: "ambos" (padrão), "celular" (apenas celular), "fixo" (apenas fixo)
     */
    String modo() default "ambos";
}

class PhoneBrValidator implements ConstraintValidator<ValidPhoneBr, String> {

    private static final Pattern PHONE_PATTERN = Pattern.compile("^\\d{10,11}$");
    private static final Pattern CELULAR_PATTERN = Pattern.compile("^\\d{11}$");
    private static final Pattern FIXO_PATTERN = Pattern.compile("^\\d{10}$");

    private String modo;

    @Override
    public void initialize(ValidPhoneBr constraintAnnotation) {
        this.modo = constraintAnnotation.modo();
    }

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true; // @NotBlank deve lidar com obrigatoriedade
        }

        String digits = value.replaceAll("[^0-9]", "");

        if (!PHONE_PATTERN.matcher(digits).matches()) {
            return false;
        }

        if ("celular".equals(modo)) {
            return CELULAR_PATTERN.matcher(digits).matches();
        } else if ("fixo".equals(modo)) {
            return FIXO_PATTERN.matcher(digits).matches();
        }

        // Aceita celular (11 dígitos, DDD + 9 + 8 dígitos) ou fixo (10 dígitos, DDD + 8 dígitos)
        return CELULAR_PATTERN.matcher(digits).matches() || FIXO_PATTERN.matcher(digits).matches();
    }
}
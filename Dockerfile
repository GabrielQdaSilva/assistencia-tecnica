# ============================================
# Stage 1: Build com Maven + JDK 21
# ============================================
FROM maven:3.9-eclipse-temurin-21-alpine AS builder

WORKDIR /app

# Copia apenas os arquivos de dependência primeiro para cache de camadas
COPY pom.xml .
RUN mvn dependency:go-offline -q

# Copia o código fonte e compila
COPY src ./src
RUN mvn package -DskipTests -q

# ============================================
# Stage 2: Runtime com JRE
# ============================================
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copia o JAR gerado no stage anterior
COPY --from=builder /app/target/assistencia-tecnica-backend-1.0.0.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
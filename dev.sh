#!/usr/bin/env bash
set -e
trap 'kill 0' EXIT

ROOT="$(cd "$(dirname "$0")" && pwd)"

if command -v mvn >/dev/null 2>&1; then
  echo ">>> Iniciando backend (Spring Boot, porta 8080)..."
  (cd "$ROOT" && mvn spring-boot:run -Dspring-boot.run.profiles=dev) &
else
  echo "!!! Maven nao encontrado no PATH. Inicie o backend manualmente em outro terminal:"
  echo "    cd $ROOT"
  echo "    mvn spring-boot:run -Dspring-boot.run.profiles=dev"
  echo "    ou: java -jar target/assistencia-tecnica-backend-1.0.0.jar"
fi

echo ">>> Iniciando frontend (Angular, porta 4200)..."
(cd "$ROOT/site" && npx ng serve) &

wait

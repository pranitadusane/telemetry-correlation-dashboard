FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

COPY backend/pom.xml backend/pom.xml
COPY backend/src backend/src
COPY docs docs

RUN mvn -B -f backend/pom.xml package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /workspace/backend/target/*.jar app.jar
COPY --from=build /workspace/docs ./docs

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
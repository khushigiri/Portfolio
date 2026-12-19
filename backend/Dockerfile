FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -DskipTests package
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S portfolio && adduser -S portfolio -G portfolio
COPY --from=build /app/target/portfolio-api-0.1.0.jar /app/app.jar
USER portfolio
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]

package dev.khushi.portfolio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import java.nio.charset.StandardCharsets;

@SpringBootApplication
public class PortfolioApplication {
    public static void main(String[] args) {
        SpringApplication.run(PortfolioApplication.class, args);
    }

    @Bean
    CommandLineRunner seed(JdbcTemplate db) {
        return args -> {
            try (var stream = new ClassPathResource("portfolio-seed.json").getInputStream()) {
                var json = new String(stream.readAllBytes(), StandardCharsets.UTF_8);
                db.update("INSERT INTO portfolio (id, content) VALUES (1, CAST(? AS jsonb)) ON CONFLICT (id) DO NOTHING", json);
            }
        };
    }
}

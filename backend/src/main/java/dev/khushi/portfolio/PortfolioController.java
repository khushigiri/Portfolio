package dev.khushi.portfolio;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PortfolioController {
    private final JdbcTemplate db;
    private final ObjectMapper mapper;
    PortfolioController(JdbcTemplate db, ObjectMapper mapper) { this.db = db; this.mapper = mapper; }

    @GetMapping(value="/portfolio", produces=MediaType.APPLICATION_JSON_VALUE)
    public JsonNode portfolio() throws Exception {
        return mapper.readTree(db.queryForObject("SELECT content::text FROM portfolio WHERE id = 1", String.class));
    }

    @GetMapping("/admin/portfolio")
    public JsonNode adminPortfolio() throws Exception { return portfolio(); }

    @PutMapping(value="/admin/portfolio", consumes=MediaType.APPLICATION_JSON_VALUE)
    public Map<String, String> save(@RequestBody JsonNode content) {
        validate(content);
        db.update("UPDATE portfolio SET content=CAST(? AS jsonb), updated_at=now() WHERE id=1", content.toString());
        return Map.of("status", "saved");
    }

    private void validate(JsonNode c) {
        if (!c.isObject() || c.toString().length()>200000) invalid();
        JsonNode p=c.path("profile");
        textFields(p,"name","title","role","company","location","headline","summary","about","email","github","linkedin","resume");
        array(c,"experience"); array(c,"skills"); array(c,"projects"); array(c,"education");
        array(c,"certifications"); array(c,"achievements"); array(c,"articles");
        for (JsonNode e:c.path("experience")) { textFields(e,"company","initials","role","period","description"); strings(e,"tags"); }
        for (JsonNode g:c.path("skills")) {
            textFields(g,"name"); array(g,"items");
            for (JsonNode s:g.path("items")) {
                textFields(s,"name","state");
                if (!List.of("Core","Familiar","Learning").contains(s.path("state").asText())) invalid();
            }
        }
        for (JsonNode x:c.path("projects")) {
            textFields(x,"id","title","category","status","description","accent","detail","repo","demo");
            strings(x,"tags");
            if (!x.path("featured").isBoolean() || !List.of("violet","mint","amber","blue").contains(x.path("accent").asText())) invalid();
        }
        for (JsonNode e:c.path("education")) textFields(e,"degree","institution","period");
        for (JsonNode a:c.path("articles")) textFields(a,"title","topic","status");
        strings(c,"achievements");
    }
    private void strings(JsonNode object,String field) {
        array(object,field);
        for (JsonNode n:object.path(field)) if(!n.isTextual()) invalid();
    }
    private void array(JsonNode object,String field) { if(!object.path(field).isArray()) invalid(); }
    private void textFields(JsonNode object,String... fields) {
        if (!object.isObject()) invalid();
        for(String field:fields) if(!object.path(field).isTextual()) invalid();
    }
    private void invalid() { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid portfolio content schema"); }

    public record ContactRequest(@NotBlank @Size(max=120) String name,
                                 @NotBlank @Email @Size(max=254) String email,
                                 @NotBlank @Size(max=3000) String message) {}
    @PostMapping(value="/contact", consumes=MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,String> contact(@Valid @RequestBody ContactRequest request) {
        db.update("INSERT INTO contact_message(name,email,message) VALUES(?,?,?)",
                request.name().trim(),request.email().trim(),request.message().trim());
        return Map.of("status","received");
    }
    @GetMapping("/admin/messages")
    public List<Map<String,Object>> messages() {
        return db.queryForList("SELECT id,name,email,message,received_at FROM contact_message ORDER BY received_at DESC LIMIT 200");
    }
    @DeleteMapping("/admin/messages/{id}")
    public Map<String,String> delete(@PathVariable long id) {
        db.update("DELETE FROM contact_message WHERE id=?",id);
        return Map.of("status","deleted");
    }
}

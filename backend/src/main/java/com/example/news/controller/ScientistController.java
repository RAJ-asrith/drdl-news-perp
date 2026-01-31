package com.example.news.controller;

import com.example.news.model.Scientist;
import com.example.news.service.ScientistService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scientist")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ScientistController {

    private final ScientistService scientistService; // fixed name

    // GET /api/scientist?page=0&size=20
    @GetMapping
    public ResponseEntity<Page<Scientist>> getScientists(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Page<Scientist> scientistsPage = scientistService.getScientists(page, size);
        return ResponseEntity.ok(scientistsPage);
    }

    // POST /api/scientist
    @PostMapping
    public ResponseEntity<Scientist> createScientist(@RequestBody Scientist scientist) {
        Scientist saved = scientistService.saveScientist(scientist);
        return ResponseEntity.ok(saved);
    }
}

package com.igrejasara.sarabackend.controllers;

import com.igrejasara.sarabackend.entities.EncontroCelula12;
import com.igrejasara.sarabackend.repositories.EncontroCelula12Repository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/encontros-celula12")
@CrossOrigin(origins = "*")
public class EncontroCelula12Controller {
    private final EncontroCelula12Repository repository;

    public EncontroCelula12Controller(EncontroCelula12Repository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<EncontroCelula12> listar() {
        return repository.findAllByOrderByDataDescIdDesc();
    }

    @PostMapping
    public ResponseEntity<EncontroCelula12> registrar(@RequestBody EncontroCelula12 encontro) {
        if (encontro.getData() == null || encontro.getTotalPresentes() == null
                || encontro.getTotalPresentes() < 0
                || (encontro.getObservacoes() != null && encontro.getObservacoes().length() > 1000)) {
            return ResponseEntity.badRequest().build();
        }
        encontro.setId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(encontro));
    }
}

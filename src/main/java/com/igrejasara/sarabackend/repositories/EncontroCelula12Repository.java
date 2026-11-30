package com.igrejasara.sarabackend.repositories;

import com.igrejasara.sarabackend.entities.EncontroCelula12;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EncontroCelula12Repository extends JpaRepository<EncontroCelula12, Long> {
    List<EncontroCelula12> findAllByOrderByDataDescIdDesc();
}

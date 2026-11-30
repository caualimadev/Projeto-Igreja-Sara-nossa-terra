package com.igrejasara.sarabackend.entities;

import jakarta.persistence.*;
import java.time.LocalDate;
import lombok.Data;

@Entity
@Table(name = "tb_encontros_celula12")
@Data
public class EncontroCelula12 {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate data;

    @Column(nullable = false)
    private Integer totalPresentes;

    @Column(length = 1000)
    private String observacoes;
}

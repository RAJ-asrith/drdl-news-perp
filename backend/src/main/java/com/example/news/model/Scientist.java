package com.example.news.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "Scientists") // Oracle table name
public class Scientist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PURSENO")
    private Long purseNo;

    @Column(name = "NAME", nullable = false, length = 100)
    private String name;

    @Column(name = "DESIGNATION", length = 100)
    private String designation;

    @Column(name = "DIRECTORATE_DIV", length = 100)
    private String directorate;

    @Column(name = "CONTACT_NO", length = 20)
    private String contactNumber;
}

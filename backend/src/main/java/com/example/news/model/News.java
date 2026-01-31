package com.example.news.model;


import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonFormat;


@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "News")
public class News {


    @Id
    @Column(name = "NEWSNO")
    private String newsNo;  // DDMMYYNN format


    @Column(name = "CATEGORY1")
    private String category1;


    @Column(name = "CATEGORY2")
    private String category2;


    @Column(name = "CATEGORY3")
    private String category3;


    @Column(name = "MESSAGE", length = 2000)
    private String message;


    @Column(name = "DRONA", length = 5)
    private String drdlSiteInDrona;


    @Column(name = "FROMDATE")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate eventFromDate;


    @Column(name = "TODATE")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate eventToDate;


    @Column(name = "POSTEDBY")
    private String postedBy;


    @Column(name = "ONBEHALF")
    private String onBehalfOf;              // ✅ FIXED: Field name matches controller


    @Column(name = "PURSENO")
    private String purseNo;                 // ✅ ADDED: Missing PURSENO column mapping


    @Column(name = "DIRECTEDBY_DIV")
    private String directorate;


    @Column(name = "CONTACTNO")
    private String contactNumber;


    @Column(name = "STATUS")
    private String status;


    @Column(name = "POSTDATE")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate postDate;


    @Column(name = "FROMIP")
    private String fromIp;


    @Column(name = "VOICE")
    private String voice;


    @Column(name = "FIRSTFILE")
    private String firstFile;  // store uploaded filename


    @Column(name = "REJECTREMARKS")
    private String rejectRemarks; // new column for reject remarks
}

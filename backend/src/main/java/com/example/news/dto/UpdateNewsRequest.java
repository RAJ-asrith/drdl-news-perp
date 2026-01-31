package com.example.news.dto;

import lombok.Data;

@Data
public class UpdateNewsRequest {
    private String message;
    private String eventFromDate;  // Maps to FROMDATE in DB
    private String eventToDate;    // Maps to TODATE in DB
    
    public UpdateNewsRequest() {}
    
    public UpdateNewsRequest(String message, String eventFromDate, String eventToDate) {
        this.message = message;
        this.eventFromDate = eventFromDate;
        this.eventToDate = eventToDate;
    }
}

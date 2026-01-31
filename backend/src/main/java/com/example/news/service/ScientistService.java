package com.example.news.service;

import com.example.news.model.Scientist;
import com.example.news.repository.ScientistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ScientistService {

    private final ScientistRepository scientistsRepository;

    public Page<Scientist> getScientists(int page, int size) {
        return scientistsRepository.findAll(PageRequest.of(page, size));
    }

    public Scientist saveScientist(Scientist     scientist) {
        return scientistsRepository.save(scientist);
    }
}

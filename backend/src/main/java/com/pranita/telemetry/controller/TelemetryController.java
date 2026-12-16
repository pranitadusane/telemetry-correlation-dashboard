package com.pranita.telemetry.controller;

import com.pranita.telemetry.model.TelemetryPoint;
import com.pranita.telemetry.service.TelemetryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/telemetry")
@CrossOrigin(origins = "http://localhost:3000")
public class TelemetryController {

    private final TelemetryService telemetryService;

    public TelemetryController(TelemetryService telemetryService) {
        this.telemetryService = telemetryService;
    }

    @GetMapping
    public List<TelemetryPoint> getTelemetryByQuery(
            @RequestParam(name = "programId", defaultValue = "EV-TRAY-2026") String programId) {
        return telemetryService.getCorrelatedRun(programId);
    }

    @GetMapping("/{programId}")
    public List<TelemetryPoint> getTelemetryByPath(@PathVariable String programId) {
        return telemetryService.getCorrelatedRun(programId);
    }
}
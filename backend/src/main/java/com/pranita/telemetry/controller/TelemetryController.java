package com.pranita.telemetry.controller;

import com.pranita.telemetry.model.TelemetryPoint;
import com.pranita.telemetry.service.TelemetryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/telemetry")
@CrossOrigin(origins = "*")
public class TelemetryController {

    private final TelemetryService telemetryService;

    public TelemetryController(TelemetryService telemetryService) {
        this.telemetryService = telemetryService;
    }

    @GetMapping("/{programId}")
    public List<TelemetryPoint> getTelemetry(@PathVariable String programId) {
        return telemetryService.getCorrelatedRun(programId);
    }
}

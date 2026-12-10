package com.pranita.telemetry.model;

public record TelemetryPoint(
        int timeMs,
        double physicalForceKn,
        double simulatedForceKn,
        double variancePercent
) {}

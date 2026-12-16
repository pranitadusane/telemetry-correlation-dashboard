package com.pranita.telemetry.model;

import jakarta.persistence.*;

@Entity
@Table(name = "telemetry_points")
public class TelemetryPointEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String programId;

    @Column(nullable = false)
    private int timeMs;

    @Column(nullable = false)
    private double physicalForceKn;

    @Column(nullable = false)
    private double simulatedForceKn;

    @Column(nullable = false)
    private double variancePercent;

    public TelemetryPointEntity() {
    }

    public TelemetryPointEntity(
            String programId,
            int timeMs,
            double physicalForceKn,
            double simulatedForceKn,
            double variancePercent) {
        this.programId = programId;
        this.timeMs = timeMs;
        this.physicalForceKn = physicalForceKn;
        this.simulatedForceKn = simulatedForceKn;
        this.variancePercent = variancePercent;
    }

    public Long getId() {
        return id;
    }

    public String getProgramId() {
        return programId;
    }

    public int getTimeMs() {
        return timeMs;
    }

    public double getPhysicalForceKn() {
        return physicalForceKn;
    }

    public double getSimulatedForceKn() {
        return simulatedForceKn;
    }

    public double getVariancePercent() {
        return variancePercent;
    }

    public TelemetryPoint toDomain() {
        return new TelemetryPoint(timeMs, physicalForceKn, simulatedForceKn, variancePercent);
    }
}
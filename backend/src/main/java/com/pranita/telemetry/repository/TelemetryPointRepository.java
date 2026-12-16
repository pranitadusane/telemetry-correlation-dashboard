package com.pranita.telemetry.repository;

import com.pranita.telemetry.model.TelemetryPointEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TelemetryPointRepository extends JpaRepository<TelemetryPointEntity, Long> {
    List<TelemetryPointEntity> findByProgramIdOrderByTimeMsAsc(String programId);
}

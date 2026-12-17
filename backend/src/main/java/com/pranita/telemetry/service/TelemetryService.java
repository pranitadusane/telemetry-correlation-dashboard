package com.pranita.telemetry.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pranita.telemetry.model.TelemetryPoint;
import com.pranita.telemetry.model.TelemetryPointEntity;
import com.pranita.telemetry.repository.TelemetryPointRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.Executors;

@Service
public class TelemetryService {

    private static final String DEFAULT_PROGRAM_ID = "EV-TRAY-2026";
    private static final List<Path> CANDIDATE_PATHS = List.of(
            Path.of("docs/sample-telemetry.json"),
            Path.of("../docs/sample-telemetry.json")
    );

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final TelemetryPointRepository repository;

    @Autowired(required = false)
    public TelemetryService(TelemetryPointRepository repository) {
        this.repository = repository;
    }

    public TelemetryService() {
        this.repository = null;
    }

    @Cacheable(value = "correlationRun", key = "#programId")
    public List<TelemetryPoint> getCorrelatedRun(String programId) {
        String normalizedId = (programId == null || programId.isBlank())
                ? DEFAULT_PROGRAM_ID
                : programId.trim().toUpperCase(Locale.ROOT);

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var future = executor.submit(() -> loadPointsForProgram(normalizedId));
            return future.get();
        } catch (Exception e) {
            throw new RuntimeException("Failed to correlate telemetry for program: " + programId, e);
        }
    }

    private List<TelemetryPoint> loadPointsForProgram(String programId) throws IOException {
        if (repository != null) {
            try {
                List<TelemetryPointEntity> dbRows = repository.findByProgramIdOrderByTimeMsAsc(programId);
                if (!dbRows.isEmpty()) {
                    return dbRows.stream().map(TelemetryPointEntity::toDomain).toList();
                }
            } catch (Exception ignored) {
                // Fall back to sample dataset when DB is not reachable
            }
        }

        Path datasetPath = resolveDatasetPath();
        JsonNode root = objectMapper.readTree(Files.newInputStream(datasetPath));
        JsonNode programsNode = root.path("programs");

        JsonNode selectedProgram = programsNode.path(programId);
        if (selectedProgram.isMissingNode() || selectedProgram.isNull()) {
            selectedProgram = programsNode.path(DEFAULT_PROGRAM_ID);
        }

        JsonNode pointsNode = selectedProgram.path("points");
        List<TelemetryPoint> results = new ArrayList<>();

        if (pointsNode.isArray()) {
            for (JsonNode node : pointsNode) {
                int timeMs = (int) Math.round(node.path("timeMs").asDouble(0.0));
                double physical = roundTwoDecimals(node.path("physicalForceKn").asDouble(0.0));
                double simulated = roundTwoDecimals(node.path("simulatedForceKn").asDouble(0.0));
                double variance = calculateVariancePercent(physical, simulated);
                results.add(new TelemetryPoint(timeMs, physical, simulated, variance));
            }
        }
        return results;
    }

    private Path resolveDatasetPath() throws IOException {
        for (Path path : CANDIDATE_PATHS) {
            if (Files.exists(path)) {
                return path;
            }
        }
        throw new IOException("Could not locate docs/sample-telemetry.json from working directory: " + Path.of("").toAbsolutePath());
    }

    private double calculateVariancePercent(double physical, double simulated) {
        if (Math.abs(simulated) < 1e-9) {
            return 0.0;
        }
        double rawPercent = (Math.abs(physical - simulated) / Math.abs(simulated)) * 100.0;
        return roundTwoDecimals(rawPercent);
    }

    private double roundTwoDecimals(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
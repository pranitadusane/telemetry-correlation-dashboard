package com.pranita.telemetry.service;

import com.pranita.telemetry.model.TelemetryPoint;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;

@Service
public class TelemetryService {

    @Cacheable(value = "correlationRun", key = "#programId")
    public List<TelemetryPoint> getCorrelatedRun(String programId) {
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var future = executor.submit(() ->
                IntStream.rangeClosed(0, 10)
                    .mapToObj(step -> {
                        int timeMs = step * 10;
                        double simulated = Math.round((12.5 * Math.sin(step * 0.3) + 25.0) * 100.0) / 100.0;
                        double physical = Math.round((simulated * (0.96 + (step % 3) * 0.02)) * 100.0) / 100.0;
                        double variance = Math.round((Math.abs(physical - simulated) / simulated) * 10000.0) / 100.0;
                        return new TelemetryPoint(timeMs, physical, simulated, variance);
                    })
                    .toList()
            );
            return future.get();
        } catch (Exception e) {
            throw new RuntimeException("Failed to correlate telemetry for program: " + programId, e);
        }
    }
}

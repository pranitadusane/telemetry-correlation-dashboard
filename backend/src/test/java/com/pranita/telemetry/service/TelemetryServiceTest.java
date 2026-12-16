package com.pranita.telemetry.service;

import com.pranita.telemetry.model.TelemetryPoint;
import com.pranita.telemetry.model.TelemetryPointEntity;
import com.pranita.telemetry.repository.TelemetryPointRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TelemetryServiceTest {

    @Mock
    private TelemetryPointRepository repository;

    @Test
    void shouldLoadProgramFromSampleJsonWhenRepositoryIsEmpty() {
        when(repository.findByProgramIdOrderByTimeMsAsc("EV-TRAY-2026")).thenReturn(List.of());

        TelemetryService service = new TelemetryService(repository);
        List<TelemetryPoint> points = service.getCorrelatedRun("ev-tray-2026");

        assertNotNull(points);
        assertFalse(points.isEmpty());
        assertEquals(0, points.get(0).timeMs());
        assertEquals(0.0, points.get(0).variancePercent());
        assertTrue(points.get(1).variancePercent() > 0.0);
        verify(repository, times(1)).findByProgramIdOrderByTimeMsAsc("EV-TRAY-2026");
    }

    @Test
    void shouldPreferPersistedRepositoryRowsWhenPresent() {
        TelemetryPointEntity row = new TelemetryPointEntity("FRONT-RAIL-A1", 10, 90.0, 100.0, 10.0);
        when(repository.findByProgramIdOrderByTimeMsAsc("FRONT-RAIL-A1")).thenReturn(List.of(row));

        TelemetryService service = new TelemetryService(repository);
        List<TelemetryPoint> points = service.getCorrelatedRun("FRONT-RAIL-A1");

        assertEquals(1, points.size());
        assertEquals(10, points.get(0).timeMs());
        assertEquals(90.0, points.get(0).physicalForceKn());
        assertEquals(100.0, points.get(0).simulatedForceKn());
        assertEquals(10.0, points.get(0).variancePercent());
    }

    @Test
    void shouldDefaultToEvTrayProgramWhenProgramIdIsBlankOrUnknown() {
        when(repository.findByProgramIdOrderByTimeMsAsc("EV-TRAY-2026")).thenReturn(List.of());

        TelemetryService service = new TelemetryService(repository);
        List<TelemetryPoint> points = service.getCorrelatedRun("   ");

        assertNotNull(points);
        assertFalse(points.isEmpty());
        assertEquals(0, points.get(0).timeMs());
    }
}
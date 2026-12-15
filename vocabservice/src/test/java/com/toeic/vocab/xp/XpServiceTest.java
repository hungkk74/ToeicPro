package com.toeic.vocab.xp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.toeic.vocab.common.CurrentUser;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class XpServiceTest {

    // 2026-01-05 03:00 in Vietnam: a Monday.
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-01-04T20:00:00Z"), ZoneOffset.UTC);
    private static final LocalDate TODAY = LocalDate.of(2026, 1, 5);
    private static final CurrentUser USER = new CurrentUser("u1", "Tester");

    private final XpRepository xpRepository = mock(XpRepository.class);
    private XpService xpService;

    @BeforeEach
    void setUp() {
        xpService = new XpService(xpRepository, CLOCK);
    }

    @Test
    void grantsTheXpAndCreditsTotalAndWeek() {
        when(xpRepository.insertEvent(anyString(), any(), anyString(), any(), anyInt(), any())).thenReturn(true);

        assertThat(xpService.award(USER, XpSource.CHALLENGE, "9", 180)).isEqualTo(180);

        verify(xpRepository).insertEvent("u1", XpSource.CHALLENGE, "9", TODAY, 180, CLOCK.instant());
        verify(xpRepository).addTotal("u1", "Tester", 180);
        verify(xpRepository).addWeekly(TODAY, "u1", "Tester", 180);
    }

    @Test
    void duplicateEventEarnsNothing() {
        when(xpRepository.insertEvent(anyString(), any(), anyString(), any(), anyInt(), any())).thenReturn(false);

        assertThat(xpService.award(USER, XpSource.CHALLENGE, "9", 180)).isZero();

        verify(xpRepository, never()).addTotal(anyString(), anyString(), anyInt());
        verify(xpRepository, never()).addWeekly(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void zeroXpWritesNothing() {
        assertThat(xpService.award(USER, XpSource.CHALLENGE, "9", 0)).isZero();

        verify(xpRepository, never()).insertEvent(anyString(), any(), anyString(), any(), anyInt(), any());
    }
}

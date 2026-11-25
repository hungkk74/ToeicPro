package com.toeic.vocab.xp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VocabProperties;
import com.toeic.vocab.stats.DailyStatRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class XpServiceTest {

    // 2026-01-05 03:00 in Vietnam: a Monday.
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-01-04T20:00:00Z"), ZoneOffset.UTC);
    private static final LocalDate TODAY = LocalDate.of(2026, 1, 5);
    private static final CurrentUser USER = new CurrentUser("u1", "Tester");

    private final XpRepository xpRepository = mock(XpRepository.class);
    private final DailyStatRepository dailyStatRepository = mock(DailyStatRepository.class);
    private XpService xpService;

    @BeforeEach
    void setUp() {
        VocabProperties properties = new VocabProperties(15, 10, null, null, null);
        xpService = new XpService(xpRepository, dailyStatRepository, properties, CLOCK);
        when(xpRepository.insertEvent(anyString(), any(), anyString(), any(), anyInt(), any())).thenReturn(true);
    }

    @Test
    void grantsUpToTheDailyCapThenZero() {
        when(dailyStatRepository.lockPracticeXp("u1", TODAY)).thenReturn(7);

        int granted = xpService.award(USER, XpSource.PRACTICE, List.of("1", "2", "3"), 2);

        // 3 left under the cap of 10: 2 + 1 + 0, every word still recorded so it cannot earn again today.
        assertThat(granted).isEqualTo(3);
        verify(xpRepository).insertEvent("u1", XpSource.PRACTICE, "1", TODAY, 2, CLOCK.instant());
        verify(xpRepository).insertEvent("u1", XpSource.PRACTICE, "2", TODAY, 1, CLOCK.instant());
        verify(xpRepository).insertEvent("u1", XpSource.PRACTICE, "3", TODAY, 0, CLOCK.instant());
        verify(dailyStatRepository).addPracticeXp("u1", TODAY, 3);
        verify(xpRepository).addTotal("u1", "Tester", 3);
        verify(xpRepository).addWeekly(TODAY, "u1", "Tester", 3);
    }

    @Test
    void duplicateEventEarnsNothing() {
        when(dailyStatRepository.lockPracticeXp("u1", TODAY)).thenReturn(0);
        when(xpRepository.insertEvent(eq("u1"), eq(XpSource.REVIEW), eq("42"), any(), anyInt(), any())).thenReturn(false);

        assertThat(xpService.award(USER, XpSource.REVIEW, "42", 1)).isZero();
        verify(xpRepository, never()).addTotal(anyString(), anyString(), anyInt());
        verify(xpRepository, never()).addWeekly(any(), anyString(), anyString(), anyInt());
    }

    @Test
    void challengeIsNotCapped() {
        assertThat(xpService.award(USER, XpSource.CHALLENGE, "9", 180)).isEqualTo(180);
        verify(dailyStatRepository, never()).lockPracticeXp(anyString(), any());
        verify(dailyStatRepository, never()).addPracticeXp(anyString(), any(), anyInt());
    }
}

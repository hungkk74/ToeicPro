package com.toeic.vocab.leaderboard;

import com.toeic.vocab.common.VnTime;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
class LeaderboardService {

    static final int MAX_LIMIT = 100;

    enum Scope {
        WEEK,
        ALL,
    }

    private final LeaderboardRepository repository;
    private final Clock clock;

    LeaderboardService(LeaderboardRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    /** One shared copy of the top 100 per scope (and week), refreshed by the cache TTL. */
    @Cacheable(cacheNames = "leaderboardTop", key = "#scope.name() + ':' + #weekStart", sync = true)
    public List<LeaderboardRepository.Entry> top(Scope scope, LocalDate weekStart) {
        return scope == Scope.WEEK ? repository.topWeek(weekStart, MAX_LIMIT) : repository.topAll(MAX_LIMIT);
    }

    LeaderboardRepository.MyRank myRank(Scope scope, String userId) {
        return scope == Scope.WEEK ? repository.myWeek(currentWeek(), userId) : repository.myAll(userId);
    }

    LocalDate currentWeek() {
        return VnTime.weekStart(VnTime.today(clock));
    }
}

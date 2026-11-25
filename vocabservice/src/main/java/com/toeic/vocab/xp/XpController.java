package com.toeic.vocab.xp;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import java.time.Clock;
import java.time.LocalDate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/xp")
class XpController {

    private final XpRepository xpRepository;
    private final Clock clock;

    XpController(XpRepository xpRepository, Clock clock) {
        this.xpRepository = xpRepository;
        this.clock = clock;
    }

    @GetMapping("/me")
    XpRepository.XpSummary me(@AuthenticationPrincipal Jwt jwt) {
        LocalDate today = VnTime.today(clock);
        return xpRepository.summary(CurrentUser.from(jwt).id(), today, VnTime.weekStart(today));
    }
}

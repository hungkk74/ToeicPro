package com.toeic.payment.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.cloud.client.loadbalancer.LoadBalancerClient;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/**
 * Reads courses from courseservice. Prices always come from here, never from the client.
 * The course endpoint is public and only returns published courses to non-admins.
 */
@Component
public class CourseClient {

    private static final Logger LOG = LoggerFactory.getLogger(CourseClient.class);
    private static final String SERVICE_ID = "courseservice";

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Course(Long id, String title, BigDecimal price, BigDecimal discountPrice, Boolean isPublished) {
        public BigDecimal effectivePrice() {
            return discountPrice != null ? discountPrice : price;
        }
    }

    private final LoadBalancerClient loadBalancerClient;
    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;
    private final RestClient restClient;

    public CourseClient(LoadBalancerClient loadBalancerClient, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.loadBalancerClient = loadBalancerClient;
        this.circuitBreakerFactory = circuitBreakerFactory;
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    /**
     * @return the course, or null when it does not exist or is not published
     */
    public Course findPublishedCourse(Long courseId) {
        return circuitBreakerFactory
            .create(SERVICE_ID)
            .run(
                () -> fetch(courseId),
                error -> {
                    LOG.warn("Course lookup failed for course {}: {}", courseId, error.toString());
                    throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Không lấy được thông tin khóa học, vui lòng thử lại sau");
                }
            );
    }

    private Course fetch(Long courseId) {
        ServiceInstance instance = loadBalancerClient.choose(SERVICE_ID);
        if (instance == null) {
            throw new IllegalStateException("No available instance of " + SERVICE_ID);
        }
        try {
            Course course = restClient.get().uri(instance.getUri() + "/api/courses/{id}", courseId).retrieve().body(Course.class);
            return course != null && Boolean.TRUE.equals(course.isPublished()) ? course : null;
        } catch (HttpClientErrorException.NotFound notFound) {
            return null;
        }
    }
}

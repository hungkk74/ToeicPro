package com.toeic.course.domain.enumeration;

/**
 * How an enrollment was obtained. Only PURCHASE grants permanent access to paid lessons.
 */
public enum EnrollmentSource {
    PURCHASE,
    SUBSCRIPTION,
    FREE,
}

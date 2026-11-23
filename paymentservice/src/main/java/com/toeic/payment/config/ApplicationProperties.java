package com.toeic.payment.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Properties specific to Paymentservice.
 * <p>
 * Properties are configured in the {@code application.yml} file.
 * See {@link tech.jhipster.config.JHipsterProperties} for a good example.
 */
@ConfigurationProperties(prefix = "application", ignoreUnknownFields = false)
public class ApplicationProperties {

    private final Liquibase liquibase = new Liquibase();

    private final Vnpay vnpay = new Vnpay();

    // jhipster-needle-application-properties-property

    public Liquibase getLiquibase() {
        return liquibase;
    }

    public Vnpay getVnpay() {
        return vnpay;
    }

    // jhipster-needle-application-properties-property-getter

    public static class Liquibase {

        private Boolean asyncStart = true;

        public Boolean getAsyncStart() {
            return asyncStart;
        }

        public void setAsyncStart(Boolean asyncStart) {
            this.asyncStart = asyncStart;
        }
    }

    /**
     * VNPay merchant settings. tmnCode and hashSecret come from the environment and are never committed.
     */
    public static class Vnpay {

        private String tmnCode;

        private String hashSecret;

        private String payUrl;

        private String returnUrl;

        private int expireMinutes = 15;

        public boolean isConfigured() {
            return hasText(tmnCode) && hasText(hashSecret) && hasText(payUrl) && hasText(returnUrl);
        }

        private static boolean hasText(String value) {
            return value != null && !value.isBlank();
        }

        public String getTmnCode() {
            return tmnCode;
        }

        public void setTmnCode(String tmnCode) {
            this.tmnCode = tmnCode;
        }

        public String getHashSecret() {
            return hashSecret;
        }

        public void setHashSecret(String hashSecret) {
            this.hashSecret = hashSecret;
        }

        public String getPayUrl() {
            return payUrl;
        }

        public void setPayUrl(String payUrl) {
            this.payUrl = payUrl;
        }

        public String getReturnUrl() {
            return returnUrl;
        }

        public void setReturnUrl(String returnUrl) {
            this.returnUrl = returnUrl;
        }

        public int getExpireMinutes() {
            return expireMinutes;
        }

        public void setExpireMinutes(int expireMinutes) {
            this.expireMinutes = expireMinutes;
        }
    }

    // jhipster-needle-application-properties-property-class
}

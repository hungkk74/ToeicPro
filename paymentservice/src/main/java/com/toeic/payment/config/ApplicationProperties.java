package com.toeic.payment.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.StringUtils;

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

    private final Momo momo = new Momo();

    // jhipster-needle-application-properties-property

    public Liquibase getLiquibase() {
        return liquibase;
    }

    public Vnpay getVnpay() {
        return vnpay;
    }

    public Momo getMomo() {
        return momo;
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
            return StringUtils.hasText(tmnCode) && StringUtils.hasText(hashSecret) && StringUtils.hasText(payUrl) && StringUtils.hasText(returnUrl);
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

    /**
     * MoMo merchant settings (v2 gateway). Keys come from the environment and are never committed; the sandbox keys MoMo
     * publishes for testing are only set in the dev profile.
     */
    public static class Momo {

        private String partnerCode;

        private String accessKey;

        private String secretKey;

        private String endpoint;

        private String redirectUrl;

        private String ipnUrl;

        public boolean isConfigured() {
            return (
                StringUtils.hasText(partnerCode) &&
                StringUtils.hasText(accessKey) &&
                StringUtils.hasText(secretKey) &&
                StringUtils.hasText(endpoint) &&
                StringUtils.hasText(redirectUrl) &&
                StringUtils.hasText(ipnUrl)
            );
        }

        public String getPartnerCode() {
            return partnerCode;
        }

        public void setPartnerCode(String partnerCode) {
            this.partnerCode = partnerCode;
        }

        public String getAccessKey() {
            return accessKey;
        }

        public void setAccessKey(String accessKey) {
            this.accessKey = accessKey;
        }

        public String getSecretKey() {
            return secretKey;
        }

        public void setSecretKey(String secretKey) {
            this.secretKey = secretKey;
        }

        public String getEndpoint() {
            return endpoint;
        }

        public void setEndpoint(String endpoint) {
            this.endpoint = endpoint;
        }

        public String getRedirectUrl() {
            return redirectUrl;
        }

        public void setRedirectUrl(String redirectUrl) {
            this.redirectUrl = redirectUrl;
        }

        public String getIpnUrl() {
            return ipnUrl;
        }

        public void setIpnUrl(String ipnUrl) {
            this.ipnUrl = ipnUrl;
        }
    }

    // jhipster-needle-application-properties-property-class
}

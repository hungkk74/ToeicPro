package com.toeic.course.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Properties specific to Courseservice.
 * <p>
 * Properties are configured in the {@code application.yml} file.
 * See {@link tech.jhipster.config.JHipsterProperties} for a good example.
 */
@ConfigurationProperties(prefix = "application", ignoreUnknownFields = false)
public class ApplicationProperties {

    private final Liquibase liquibase = new Liquibase();

    private final Cloudflare cloudflare = new Cloudflare();

    // jhipster-needle-application-properties-property

    public Liquibase getLiquibase() {
        return liquibase;
    }

    public Cloudflare getCloudflare() {
        return cloudflare;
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

    public static class Cloudflare {

        private final Stream stream = new Stream();
        private final R2 r2 = new R2();

        public Stream getStream() {
            return stream;
        }

        public R2 getR2() {
            return r2;
        }

        /** Signed playback for Cloudflare Stream; {@code jwk} is the base64 JWK returned once by the Stream keys API. */
        public static class Stream {

            private String customerCode = "";
            private String keyId = "";
            private String jwk = "";
            private long tokenTtlSeconds = 14400;

            public String getCustomerCode() {
                return customerCode;
            }

            public void setCustomerCode(String customerCode) {
                this.customerCode = customerCode;
            }

            public String getKeyId() {
                return keyId;
            }

            public void setKeyId(String keyId) {
                this.keyId = keyId;
            }

            public String getJwk() {
                return jwk;
            }

            public void setJwk(String jwk) {
                this.jwk = jwk;
            }

            public long getTokenTtlSeconds() {
                return tokenTtlSeconds;
            }

            public void setTokenTtlSeconds(long tokenTtlSeconds) {
                this.tokenTtlSeconds = tokenTtlSeconds;
            }
        }

        /** Presigned downloads from Cloudflare R2 (S3-compatible API). */
        public static class R2 {

            private String accountId = "";
            private String bucket = "";
            private String accessKeyId = "";
            private String secretAccessKey = "";
            private long urlTtlSeconds = 300;

            public String getAccountId() {
                return accountId;
            }

            public void setAccountId(String accountId) {
                this.accountId = accountId;
            }

            public String getBucket() {
                return bucket;
            }

            public void setBucket(String bucket) {
                this.bucket = bucket;
            }

            public String getAccessKeyId() {
                return accessKeyId;
            }

            public void setAccessKeyId(String accessKeyId) {
                this.accessKeyId = accessKeyId;
            }

            public String getSecretAccessKey() {
                return secretAccessKey;
            }

            public void setSecretAccessKey(String secretAccessKey) {
                this.secretAccessKey = secretAccessKey;
            }

            public long getUrlTtlSeconds() {
                return urlTtlSeconds;
            }

            public void setUrlTtlSeconds(long urlTtlSeconds) {
                this.urlTtlSeconds = urlTtlSeconds;
            }
        }
    }

    // jhipster-needle-application-properties-property-class
}

package com.toeic.payment.service.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Body MoMo POSTs to the IPN URL. Every field is a String on purpose: the signature covers the exact text MoMo sent,
 * so numbers must not be reformatted.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record MomoIpnRequest(
    String partnerCode,
    String orderId,
    String requestId,
    String amount,
    String orderInfo,
    String orderType,
    String transId,
    String resultCode,
    String message,
    String payType,
    String responseTime,
    String extraData,
    String signature
) {}

package com.toeic.payment.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Body VNPay expects from the IPN URL. VNPay stops retrying on 00 and 02, and retries the others.
 */
public record VnpayIpnResponse(@JsonProperty("RspCode") String rspCode, @JsonProperty("Message") String message) {
    public static final VnpayIpnResponse CONFIRMED = new VnpayIpnResponse("00", "Confirm Success");
    public static final VnpayIpnResponse ORDER_NOT_FOUND = new VnpayIpnResponse("01", "Order not found");
    public static final VnpayIpnResponse ALREADY_CONFIRMED = new VnpayIpnResponse("02", "Order already confirmed");
    public static final VnpayIpnResponse INVALID_AMOUNT = new VnpayIpnResponse("04", "Invalid amount");
    public static final VnpayIpnResponse INVALID_SIGNATURE = new VnpayIpnResponse("97", "Invalid signature");
    public static final VnpayIpnResponse UNKNOWN_ERROR = new VnpayIpnResponse("99", "Unknown error");
}

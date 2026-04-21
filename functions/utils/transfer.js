/**
 * International Transfer Utility
 * Handles FX rates, fee structures, and compliance thresholds.
 */

// Live FX Ticker (Mocked for Demo Reliability, extensible to ExchangeRate-API)
async function getFXRate(fromCurrency, toCurrency) {
    // Standard rates for Demo
    const rates = {
        "USD_INR": 83.45,
        "EUR_INR": 89.12,
        "GBP_INR": 104.30,
        "USD_GBP": 0.79,
        "USD_EUR": 0.94,
        "INR_USD": 0.012
    };

    const pair = `${fromCurrency}_${toCurrency}`;
    const rate = rates[pair] || 1.0;
    
    // Simulate slight jitter for "Live" effect
    const jitter = (Math.random() * 0.02) - 0.01;
    return rate + jitter;
}

/**
 * Calculates dynamic fee breakdown
 */
function getFeeBreakdown(amount, currency, rate) {
    const transferFee = amount * 0.005; // 0.5% flat fee
    const swiftBenchmarkFee = amount * 0.035; // 3.5% typical SWIFT fee for comparison
    const savings = swiftBenchmarkFee - transferFee;
    const recipientGets = (amount - transferFee) * rate;

    return {
        exchange_rate: rate.toFixed(4),
        transfer_fee: transferFee.toFixed(2),
        swift_benchmark: swiftBenchmarkFee.toFixed(2),
        savings: savings.toFixed(2),
        recipient_gets: recipientGets.toFixed(2),
        currency_code: currency
    };
}

/**
 * Compliance & FEMA Check
 */
function checkCompliance(details) {
    const SANCTIONED_COUNTRIES = ["NORTH KOREA", "IRAN", "SYRIA", "CRIMEA"];
    const country = details.destination?.toUpperCase() || "";
    
    if (SANCTIONED_COUNTRIES.includes(country)) {
        return {
            safe: false,
            reason: `Destination ${country} is currently under trade sanctions. Operation cleared for block.`
        };
    }

    // FEMA Threshold for India (Simplified demo rule: alert if > $2500)
    if (details.amount > 2500 && details.currency === "USD") {
        return {
            safe: true,
            warning: "Transaction exceeds RBI Liberalized Remittance Scheme (LRS) reporting threshold. Additional FEMA documentation may be requested."
        };
    }

    return { safe: true };
}

module.exports = { getFXRate, getFeeBreakdown, checkCompliance };

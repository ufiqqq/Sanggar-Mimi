const midtransClient = require('midtrans-client');

const snap = new midtransClient.Snap({
    isProduction: false,
    serverKey: process.env.MIDTRANS_SERVER_KEY || 'PLACEHOLDER_SERVER_KEY',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || 'PLACEHOLDER_CLIENT_KEY',
});

async function test() {
    try {
        const res = await snap.createTransaction({
            transaction_details: {
                order_id: "TEST-" + Date.now(),
                gross_amount: 10000
            }
        });
        console.log("SUCCESS:", res);
    } catch (err) {
        console.error("ERROR MESSAGE:", err.message);
        if (err.httpStatusCode) console.error("STATUS:", err.httpStatusCode);
        if (err.ApiResponse) console.error("API RESPONSE:", err.ApiResponse);
    }
}
test();

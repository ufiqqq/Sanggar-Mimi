declare module "midtrans-client" {
    interface SnapOptions {
        isProduction: boolean;
        serverKey: string;
        clientKey: string;
    }

    interface TransactionDetails {
        order_id: string;
        gross_amount: number;
    }

    interface CustomerDetails {
        first_name?: string;
        last_name?: string;
        email?: string;
        phone?: string;
    }

    interface ItemDetails {
        id: string;
        price: number;
        quantity: number;
        name: string;
    }

    interface SnapTransaction {
        transaction_details: TransactionDetails;
        customer_details?: CustomerDetails;
        item_details?: ItemDetails[];
        callbacks?: {
            finish?: string;
            unfinish?: string;
            error?: string;
        };
    }

    interface SnapResponse {
        token: string;
        redirect_url: string;
    }

    class Snap {
        constructor(options: SnapOptions);
        createTransaction(parameter: SnapTransaction): Promise<SnapResponse>;
    }

    class CoreApi {
        constructor(options: SnapOptions);
        transaction: {
            status(orderId: string): Promise<any>;
            cancel(orderId: string): Promise<any>;
            refund(orderId: string, parameter?: any): Promise<any>;
        };
    }

    export { Snap, CoreApi };
    export default { Snap, CoreApi };
}

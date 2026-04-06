public with sharing class RazorpayService {

    @AuraEnabled
    public static String createOrder(Integer amount) {

        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Razorpay/v1/orders');
        req.setMethod('POST');

        Razorpay_Config__mdt config = [
            SELECT Key__c, Secret__c
            FROM Razorpay_Config__mdt
            WHERE DeveloperName = 'Default'
            LIMIT 1
        ];

        String auth = 'Basic ' + EncodingUtil.base64Encode(
            Blob.valueOf(config.Key__c + ':' + config.Secret__c)
        );

        req.setHeader('Authorization', auth);
        req.setHeader('Content-Type', 'application/json');

        String body = '{"amount": ' + (amount * 100) + ', "currency": "INR"}';
        req.setBody(body);

        Http http = new Http();
        HttpResponse res = http.send(req);

        if (res.getStatusCode() == 200 || res.getStatusCode() == 201) {
            Map<String, Object> result =
                (Map<String, Object>) JSON.deserializeUntyped(res.getBody());
            return (String) result.get('id');
        } else {
            throw new AuraHandledException(
                'Error creating Razorpay order: ' + res.getBody()
            );
        }
    }

    @AuraEnabled
    public static void savePayment(
        String name, String email, Decimal amount,
        String paymentId, String orderId, String status
    ) {
        try {
            Donation__c donation = new Donation__c();

            donation.Name          = name;       
            donation.Email__c      = email;      
            donation.Amount__c     = amount;     
            donation.Payment_Id__c = paymentId;  
            donation.Order_Id__c   = orderId;    
            donation.Status__c     = status;     

            insert donation;

        } catch (Exception e) {
            throw new AuraHandledException('Save failed: ' + e.getMessage());
        }
    }
}
@RestResource(urlMapping='/savePayment')
global with sharing class RazorpayRest {

    @HttpPost
    global static void savePayment() {

        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;

        try {
            String body = req.requestBody.toString();
            Map<String, Object> data = (Map<String, Object>) JSON.deserializeUntyped(body);

            Donation__c donation = new Donation__c();


            donation.Name = (String) data.get('donorName');
            donation.Email__c      = (String) data.get('email');
            donation.Amount__c     = Decimal.valueOf(String.valueOf(data.get('amount')));
            donation.Payment_ID__c = (String) data.get('paymentId');
            donation.Order_ID__c   = (String) data.get('orderId');
            donation.Status__c     = (String) data.get('status');

            insert donation;

            res.statusCode = 200;
            res.responseBody = Blob.valueOf('{"success": true}');

        } catch (Exception e) {
            res.statusCode = 500;
            res.responseBody = Blob.valueOf('{"error": "' + e.getMessage() + '"}');
        }
    }
}
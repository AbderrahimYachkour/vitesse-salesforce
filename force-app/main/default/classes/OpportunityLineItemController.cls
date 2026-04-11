public inherited sharing class OpportunityLineItemController {

    @AuraEnabled(cacheable=true)
    public static List<OpportunityLineItem> getOpportunityLineItems(
        String opportunityId
    ) {
        return [
            SELECT Id,
                   Product2.Name, UnitPrice, TotalPrice, Quantity, 
                   Product2.QuantityInStock__c, Product2Id 
            FROM   OpportunityLineItem
            WHERE  OpportunityId = :opportunityId
        ];
    }

    @AuraEnabled
    public static void deleteLineItem(String lineItemId) {
        OpportunityLineItem item = [
            SELECT Id FROM OpportunityLineItem WHERE Id = :lineItemId
        ];
        delete item;
    }
}
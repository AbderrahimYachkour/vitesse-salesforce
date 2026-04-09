@isTest
public class OpportunityLineItemControllerTest {

    @TestSetup
    static void makeData() {
        Account acc = new Account(Name = 'Test Account');
        insert acc;

        Opportunity opp = new Opportunity(
            Name = 'Test Opp',
            AccountId = acc.Id,
            StageName = 'Prospecting',
            CloseDate = Date.today().addDays(30)
        );
        insert opp;

        Product2 prod = new Product2(
            Name = 'Tesla Model S',
            IsActive = true,
            QuantityInStock__c = 50
        );
        insert prod;

        Id pbId = Test.getStandardPricebookId();
        PricebookEntry pbe = new PricebookEntry(
            Pricebook2Id = pbId,
            Product2Id = prod.Id,
            UnitPrice = 89990,
            IsActive = true
        );
        insert pbe;

        opp.Pricebook2Id = pbId;
        update opp;

        OpportunityLineItem oli = new OpportunityLineItem(
            OpportunityId = opp.Id,
            PricebookEntryId = pbe.Id,
            Quantity = 2,
            UnitPrice = 89990
        );
        insert oli;
    }

    @isTest
    static void testGetLineItems() {
        Opportunity opp = [SELECT Id FROM Opportunity LIMIT 1];
        Test.startTest();
        List<OpportunityLineItem> items =
            OpportunityLineItemController.getOpportunityLineItems(opp.Id);
        Test.stopTest();
        System.assertNotEquals(0, items.size(), 'Doit retourner des lignes');
    }

    @isTest
    static void testDeleteLineItem() {
        OpportunityLineItem oli = [SELECT Id FROM OpportunityLineItem LIMIT 1];
        Test.startTest();
        OpportunityLineItemController.deleteLineItem(oli.Id);
        Test.stopTest();
        List<OpportunityLineItem> remaining = [
            SELECT Id FROM OpportunityLineItem WHERE Id = :oli.Id
        ];
        System.assertEquals(0, remaining.size(), 'La ligne doit être supprimée');
    }
}
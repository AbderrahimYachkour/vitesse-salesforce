import { LightningElement, api, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getOpportunityLineItems from '@salesforce/apex/OpportunityLineItemController.getOpportunityLineItems';
import deleteLineItem from '@salesforce/apex/OpportunityLineItemController.deleteLineItem';
import getUserProfile from '@salesforce/apex/UserProfileController.getUserProfile';

export default class OpportunityProductsViewer extends NavigationMixin(LightningElement) {
    @api recordId;

    lineItems = [];
    isAdmin = false;
    wiredResult;

    @wire(getOpportunityLineItems, { opportunityId: '$recordId' })
    wiredLineItems(result) {
        this.wiredResult = result;
        if (result.data) {
            this.lineItems = result.data.map(item => ({
                ...item,
                isStockError: item.Product2.QuantityInStock__c - item.Quantity < 0
            }));
        } else if (result.error) {
            console.error('Erreur', result.error);
        }
    }

    @wire(getUserProfile)
    wiredProfile({ data, error }) {
        if (data) {
            this.isAdmin = data === 'System Administrator';
        }
    }

    get hasNoProducts() {
        return !this.lineItems || this.lineItems.length === 0;
    }

    get hasQuantityError() {
        return this.lineItems.some(item => item.isStockError);
    }

    handleDelete(event) {
        const lineItemId = event.currentTarget.dataset.id;
        deleteLineItem({ lineItemId })
            .then(() => {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Succès',
                    message: 'Ligne supprimée',
                    variant: 'success'
                }));
                return refreshApex(this.wiredResult);
            })
            .catch(error => {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Erreur',
                    message: error.body.message,
                    variant: 'error'
                }));
            });
    }

    handleViewProduct(event) {
        const productId = event.currentTarget.dataset.productid;
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: {
                recordId: productId,
                objectApiName: 'Product2',
                actionName: 'view'
            }
        });
    }
}
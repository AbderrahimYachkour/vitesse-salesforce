import { LightningElement, api, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getOpportunityLineItems from '@salesforce/apex/OpportunityLineItemController.getOpportunityLineItems';
import deleteLineItem from '@salesforce/apex/OpportunityLineItemController.deleteLineItem';
import getUserProfile from '@salesforce/apex/UserProfileController.getUserProfile';
import LABEL_PRODUCT_NAME from '@salesforce/label/c.ProductName';
import LABEL_QUANTITY from '@salesforce/label/c.Quantity';
import LABEL_UNIT_PRICE from '@salesforce/label/c.UnitPrice';
import LABEL_TOTAL_PRICE from '@salesforce/label/c.TotalPrice';
import LABEL_QTY_STOCK from '@salesforce/label/c.QuantityInStock';
import LABEL_DELETE from '@salesforce/label/c.Delete';
import LABEL_SEE_PRODUCT from '@salesforce/label/c.SeeProduct';
import LABEL_OPP_PRODUCTS from '@salesforce/label/c.OpportunityProducts';
import LABEL_NO_PRODUCTS from '@salesforce/label/c.NoProducts';
import LABEL_QTY_WARN from '@salesforce/label/c.QuantityWarning';

export default class OpportunityProductsViewer extends NavigationMixin(LightningElement) {
    @api recordId;

    lineItems = [];
    isAdmin = false;
    wiredResult;

    productName = LABEL_PRODUCT_NAME;
    quantity = LABEL_QUANTITY;
    unitPrice = LABEL_UNIT_PRICE;
    totalPrice = LABEL_TOTAL_PRICE;
    qtyInStock = LABEL_QTY_STOCK;
    labelDelete = LABEL_DELETE;
    seeProduct = LABEL_SEE_PRODUCT;
    oppProducts = LABEL_OPP_PRODUCTS;
    noProducts = LABEL_NO_PRODUCTS;
    qtyWarn = LABEL_QTY_WARN;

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
            this.isAdmin = data === 'System Administrator' ||
                           data === 'Administrateur système';
        } else if (error) {
            console.error('Erreur profil', error);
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
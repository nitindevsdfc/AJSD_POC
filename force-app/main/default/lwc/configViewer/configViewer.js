import { LightningElement, wire } from 'lwc';
import getConfigData from '@salesforce/apex/configurationDetails.getConfigData';

export default class ConfigViewer extends LightningElement {

    config;
    error;

    
    columns = [
        { label: 'Loan Type', fieldName: 'Loan_Type__c' },
        { label: 'Min Credit Score', fieldName: 'Min_Credit_Score__c', type: 'number' },
        { label: 'Max Amount', fieldName: 'Max_Amount__c', type: 'currency' },
        { label: 'Interest Rate (%)', fieldName: 'Interest_Rate__c', type: 'percent' }
    ];

    @wire(getConfigData)
    wiredConfig({ data, error }) {
        if (data) {
            this.config = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.config = undefined;
        }
    }
}
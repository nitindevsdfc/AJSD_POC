import { LightningElement } from 'lwc';
import createOrder from '@salesforce/apex/RazorpayService.createOrder';
import savePayment from '@salesforce/apex/RazorpayService.savePayment';

export default class DonationPage extends LightningElement {

    name = '';
    email = ''; 
    amount = '';

    connectedCallback() {
        this._paymentHandler = this.handlePaymentMessage.bind(this);
        window.addEventListener('message', this._paymentHandler);
    }

    disconnectedCallback() {
        window.removeEventListener('message', this._paymentHandler);
    }

    handleName(event) {
        this.name = event.target.value;
    }

    handleEmail(event) {
        this.email = event.target.value;
    }

    handleAmount(event) {
        this.amount = event.target.value;
    }

    handleDonate() {
        const amountValue = parseInt(this.amount);

        if (!this.name || !this.email || !amountValue) {
            alert('Please fill all fields');
            return;
        }

        if (amountValue <= 0) {
            alert('Enter a valid amount');
            return;
        }

        createOrder({ amount: amountValue })
            .then(orderId => {
                console.log('Order ID:', orderId);
                this.openRazorpayVF(orderId, amountValue);
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Error: ' + (error.body ? error.body.message : error.message));
            });
    }

    openRazorpayVF(orderId, amountValue) {
        const vfPageUrl =
            '/apex/RazorpayPage' +
            '?orderId='  + encodeURIComponent(orderId) +
            '&amount='   + amountValue +
            '&name='     + encodeURIComponent(this.name) +
            '&email='    + encodeURIComponent(this.email);

        window.open(vfPageUrl, '_blank', 'width=600,height=700');
    }

    handlePaymentMessage(event) {
        
        const allowedOrigins = [
            'https://orgfarm-37bda27956-dev-ed.develop.lightning.force.com',
            'https://orgfarm-37bda27956-dev-ed--c.develop.vf.force.com'
        ];

        if (!allowedOrigins.includes(event.origin)) {
            console.log('Blocked origin:', event.origin);
            return;
        }

        const data = event.data;

        if (data.type === 'PAYMENT_SUCCESS') {
            savePayment({
                name: data.name,
                email: data.email,
                amount: parseFloat(data.amount),
                paymentId: data.paymentId,
                orderId: data.orderId,
                status: 'Success'
            })
            .then(() => {
                alert('Payment Successful! Donation recorded.');
            })
            .catch(err => {
                console.error('Save failed:', JSON.stringify(err));
                alert('Payment done but record save failed: ' +
                    (err.body ? err.body.message : err.message));
            });

        } else if (data.type === 'PAYMENT_FAILED') {
            
            savePayment({
                name: data.name,
                email: data.email,
                amount: parseFloat(data.amount),
                paymentId: '',          
                orderId: data.orderId,
                status: 'Failed'        
            })
            .then(() => {
                alert('Payment Failed! ' + data.reason);
            })
            .catch(err => {
                console.error('Save failed:', JSON.stringify(err));
                alert('Payment failed and record save also failed: ' +
                    (err.body ? err.body.message : err.message));
            });
        }
    }
}
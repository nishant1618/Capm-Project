const cds = require('@sap/cds');

module.exports = cds.service.impl(async function() {
    const { Customers, Orders, OrderItems } = this.entities;

    this.before('CREATE', Customers, async (req) => {
        const { CustomerName, Contact } = req.data;
         if (!CustomerName || CustomerName.trim().length < 2) {
            req.error(400, 'Customer name must be at least 2 characters long');
        }
        
        // Validate contact number (10 digits)
        if (!Contact || !/^\d{10}$/.test(Contact)) {
            req.error(400, 'Contact must be exactly 10 digits');
        }
        
        // Check for duplicate contact numbers
        const existingCustomer = await SELECT.one.from(Customers).where({ Contact });
        if (existingCustomer) {
            req.error(409, `Customer with contact ${Contact} already exists`);
        }
        
        console.log(`Creating new customer: ${CustomerName}`);
    });
    this.before('UPDATE', Customers, async (req) => {
        const { CustomerName, Contact, Id } = req.data;
        
        if (CustomerName && CustomerName.trim().length < 2) {
            req.error(400, 'Customer name must be at least 2 characters long');
        }
        
        if (Contact && !/^\d{10}$/.test(Contact)) {
            req.error(400, 'Contact must be exactly 10 digits');
        }
        
        // Check for duplicate contact (excluding current customer)
        if (Contact) {
            const existingCustomer = await SELECT.one.from(Customers)
                .where({ Contact })
                .and({ Id: { '!=': Id } });
            if (existingCustomer) {
                req.error(409, `Contact ${Contact} is already in use`);
            }
        }
    });

    this.before('CREATE', Orders, async (req) => {
        const { customer, Currency } = req.data;
        
        // Validate customer exists
        if (customer) {
            const customerExists = await SELECT.one.from(Customers).where({ Id: customer });
            if (!customerExists) {
                req.error(404, 'Customer not found');
            }
        }
        
        // Set default currency if not provided
        if (!Currency) {
            req.data.Currency = 'USD';
        }
        
        console.log(`Creating new order for customer: ${customer}`);
    });

    // Before creating order item - validate product
    this.before('CREATE', OrderItems, async (req) => {
        const { product, order } = req.data;
        
        if (!product || product.trim().length < 1) {
            req.error(400, 'Product name is required');
        }
        
        // Validate order exists
        if (order) {
            const orderExists = await SELECT.one.from(Orders).where({ Id: order });
            if (!orderExists) {
                req.error(404, 'Order not found');
            }
        }
    });

    // Before deleting customer - check for existing orders
    this.before('DELETE', Customers, async (req) => {
        const customerId = req.data.Id;
        
        const existingOrders = await SELECT.from(Orders).where({ customer: customerId });
        if (existingOrders.length > 0) {
            req.error(409, 'Cannot delete customer with existing orders. Please delete orders first.');
        }
    });
    });


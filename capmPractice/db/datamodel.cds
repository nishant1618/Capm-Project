namespace nishant.db;

using {
    managed,
    cuid
} from '@sap/cds/common';
entity Customers {
    Key Id : UUID;
    CustomerName : String(100);
    Contact : String(10);
    orders : Composition of many Orders on orders.customer = $self;
}
entity Orders : managed
{
    Key Id : UUID;
    grossamount : Decimal(10,2);
    Currency : String(4);
    items : Composition of many OrderItems on items.order = $self;
    customer : Association to Customers
}
entity OrderItems {
    Key Id : UUID;
    product : String;
    order : Association to Orders;

}

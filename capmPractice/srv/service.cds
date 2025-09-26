using { nishant.db as my } from '../db/datamodel.cds';

@path : '/service/capmPracticeService'
service capmPracticeService
{
    @odata.draft.disabled
    entity Customers as projection on my.Customers;
    entity Orders as projection on my.Orders;
    entity OrderItems as projection on my.OrderItems;

}

annotate capmPracticeService with @requires :
[
    'authenticated-user'
];

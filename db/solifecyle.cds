namespace o2c.dashboard;

using {
    cuid,
    managed
} from '@sap/cds/common';

entity SalesOrders : cuid, managed {

    salesOrder     : String(10); // CHAR(10)
    salesOrderItem : String(6); // NUMC(6)
    creationDate   : Date;
    createdBy      : String(12);
    deliveryDate   : Date;
    currentStatus  : String(20);
    slaDays        : Integer;
    nextStatus     : String(20);
    material       : String(18);
    quantity       : Decimal(13, 3);
    uom            : String(3);
    price          : Decimal(15, 2);
    deliveryNumber : String(10);
    trackingNumber : String(30);
    shippedDate    : Date;
}

// prediction table 


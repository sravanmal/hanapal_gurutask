sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (
    Controller,
    Filter,
    FilterOperator
) {
    "use strict";

    return Controller.extend(
        "ust.so.solifecycle.controller.OrderList",
        {

            onInit: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .getRoute("orderList")
                    .attachPatternMatched(
                        this._onMatched,
                        this
                    );

            },

            _onMatched: function (oEvent) {

                const sType =
                    oEvent.getParameter("arguments")
                        .filterType;

                const sValue =
                    oEvent.getParameter("arguments")
                        .filterValue;

                const oTable =
                    this.byId("orderTable");

                const oBinding =
                    oTable.getBinding("items");

                let aFilters = [];

                switch (sType) {

                    case "status":

                        aFilters.push(
                            new Filter(
                                "currentStatus",
                                FilterOperator.EQ,
                                sValue
                            )
                        );

                        break;

                    case "material":

                        aFilters.push(
                            new Filter(
                                "material",
                                FilterOperator.EQ,
                                sValue
                            )
                        );

                        break;

                    case "user":

                        aFilters.push(
                            new Filter(
                                "createdBy",
                                FilterOperator.EQ,
                                sValue
                            )
                        );

                        break;

                    case "sla":

                        this._applySLAFilter(
                            sValue,
                            oBinding
                        );

                        return;

                    case "all":

                        break;
                }

                oBinding.filter(aFilters);

            },

            _applySLAFilter: async function (
                sCategory,
                oBinding
            ) {

                let aFilters = [];

                switch (sCategory) {

                    case "Healthy":

                        aFilters.push(
                            new Filter(
                                "slaDays",
                                FilterOperator.LE,
                                15
                            )
                        );

                        break;

                    case "Warning":

                        aFilters.push(
                            new Filter(
                                "slaDays",
                                FilterOperator.GT,
                                15
                            )
                        );

                        aFilters.push(
                            new Filter(
                                "slaDays",
                                FilterOperator.LE,
                                25
                            )
                        );

                        break;

                    case "Risk":

                        aFilters.push(
                            new Filter(
                                "slaDays",
                                FilterOperator.GT,
                                25
                            )
                        );

                        break;

                }

                oBinding.filter(aFilters);

            },

            onNavBack: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("dashboard");

            },

            onSearch: function (oEvent) {

                const sValue =
                    oEvent.getParameter("newValue");

                const oTable =
                    this.byId("orderTable");

                const oBinding =
                    oTable.getBinding("items");

                const aFilters = [

                    new Filter(
                        "salesOrder",
                        FilterOperator.Contains,
                        sValue
                    ),

                    new Filter(
                        "material",
                        FilterOperator.Contains,
                        sValue
                    )

                ];

                oBinding.filter(
                    new Filter({
                        filters: aFilters,
                        and: false
                    })
                );

            },

            onFilterChange: function () {

                const sStatus =
                    this.byId("statusFilter")
                        .getSelectedKey();

                const oTable =
                    this.byId("orderTable");

                const oBinding =
                    oTable.getBinding("items");

                if (sStatus === "ALL") {

                    oBinding.filter([]);

                    return;
                }

                oBinding.filter([
                    new Filter(
                        "currentStatus",
                        FilterOperator.EQ,
                        sStatus
                    )
                ]);

            },

            onOrderPress: function (oEvent) {

                console.log("Row clicked");

                const oObject =
                    oEvent.getSource()
                        .getBindingContext()
                        .getObject();

                console.log(oObject);

                this.getOwnerComponent()
                    .getRouter()
                    .navTo(
                        "orderDetail",
                        {
                            salesOrder: oObject.salesOrder
                        }
                    );
            }



        }
    );

});
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/routing/History"
], function (
    Controller,
    JSONModel,
    History
) {
    "use strict";

    return Controller.extend(
        "ust.so.solifecycle.controller.OrderDetail",
        {

            onInit: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .getRoute("orderDetail")
                    .attachPatternMatched(
                        this._onMatched,
                        this
                    );

            },

            _onMatched: function (oEvent) {

                const sSalesOrder =
                    oEvent.getParameter("arguments")
                        .salesOrder;

                console.log(
                    "Route Sales Order:",
                    sSalesOrder
                );

                const oModel =
                    this.getOwnerComponent()
                        .getModel();

                const oBinding =
                    oModel.bindList(
                        "/so_lifecycle_entity"
                    );

                oBinding.requestContexts(
                    0,
                    1000
                ).then(
                    (aContexts) => {

                        const oOrder =
                            aContexts
                                .map(
                                    c => c.getObject()
                                )
                                .find(
                                    o =>
                                        o.salesOrder ===
                                        sSalesOrder
                                );

                        console.log(
                            "Found Order:",
                            oOrder
                        );

                        if (oOrder) {

                            const oDetailModel =
                                new JSONModel(
                                    oOrder
                                );

                            this.getView()
                                .setModel(
                                    oDetailModel,
                                    "detail"
                                );

                        }

                    }
                );

            },

            onNavBack: function () {

                const sPreviousHash =
                    History.getInstance()
                        .getPreviousHash();

                if (sPreviousHash !== undefined) {

                    window.history.back();

                } else {

                    this.getOwnerComponent()
                        .getRouter()
                        .navTo(
                            "dashboard",
                            {},
                            true
                        );

                }

            }

        }
    );

});
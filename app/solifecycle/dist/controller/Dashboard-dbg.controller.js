sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel"
], function (
    Controller,
    JSONModel
) {
    "use strict";

    return Controller.extend(
        "ust.so.solifecycle.controller.Dashboard",
        {

            onInit: function () {

                this._loadDashboardData();


                // revenue chart viz properties
                const oRevenueChart =
                    this.byId("revenueChart");

                oRevenueChart.setVizProperties({
                    title: {
                        visible: true,
                        text: "Monthly Revenue Trend"
                    },

                    plotArea: {
                        dataLabel: {
                            visible: true
                        }
                    },

                    valueAxis: {
                        title: {
                            visible: true
                        }
                    },

                    categoryAxis: {
                        title: {
                            visible: true
                        }
                    }
                });

                // material chart viz properties
                const oMaterialChart =
                    this.byId("materialChart");

                oMaterialChart.setVizProperties({

                    title: {
                        visible: true,
                        text: "Top 10 Materials by Quantity"
                    },

                    plotArea: {

                        dataLabel: {
                            visible: true
                        }

                    },

                    legend: {
                        visible: false
                    }

                });

            },

            onAfterRendering: function () {

                // navigate function for status donut chart 
                const oStatusChart =
                    this.byId("statusDonutChart");

                oStatusChart.attachSelectData(
                    this.onStatusSelect.bind(this)
                );

                // navitage function for SLA donut chart
                const oSLAChart =
                    this.byId("slaChart");

                oSLAChart.attachSelectData(
                    this.onSLASelect.bind(this)
                );

                // navigate function for material bar chart
                const oMaterialChart =
                    this.byId("materialChart");

                oMaterialChart.attachSelectData(
                    this.onMaterialSelect.bind(this)
                );

                // navigate function for revenue column chart
                const oRevenueChart =
                    this.byId("revenueChart");

                oRevenueChart.attachSelectData(
                    this.onRevenueSelect.bind(this)
                );


            },

            _loadDashboardData: async function () {

                try {

                    const oModel =
                        this.getOwnerComponent().getModel();

                    const oBinding =
                        oModel.bindList("/so_lifecycle_entity");

                    const aContexts =
                        await oBinding.requestContexts(0, 5000);

                    const aOrders =
                        aContexts.map(function (oContext) {

                            return oContext.getObject();

                        });

                    console.log(aOrders[0]);

                    this._buildDashboard(aOrders);


                } catch (oError) {

                    console.error(oError);

                }

            },

            _buildDashboard: function (aData) {

                this._buildKPIs(aData);

                this._buildStatusChart(aData);

                this._buildSLAChart(aData);

                this._buildRevenueTrend(aData);

                this._buildTopMaterialsChart(aData);

            },


            _buildKPIs: function (aData) {

                const totalOrders = aData.length;

                const revenue = aData.reduce(
                    function (sum, row) {
                        return sum + Number(row.price || 0);
                    },
                    0
                );

                const avgSla =
                    aData.reduce(
                        function (sum, row) {
                            return sum + Number(row.slaDays || 0);
                        },
                        0
                    ) / totalOrders;

                const completed =
                    aData.filter(
                        function (row) {
                            return row.currentStatus === "Completed";
                        }
                    ).length;

                const completedPct =
                    ((completed / totalOrders) * 100).toFixed(1);

                console.log("Sample Record:", aData[0]);
                console.log("price type:", typeof aData[0].price);
                console.log("quantity type:", typeof aData[0].quantity);
                console.log("slaDays type:", typeof aData[0].slaDays);

                const oDashboardModel =
                    new JSONModel({

                        totalOrders: totalOrders,

                        revenue: revenue.toFixed(0),

                        avgSla: avgSla.toFixed(1),

                        completedPct: completedPct

                    });

                this.getView().setModel(
                    oDashboardModel,
                    "dashboard"
                );

            },

            _buildStatusChart: function (aData) {

                const statusMap = {};

                aData.forEach(row => {

                    statusMap[row.currentStatus] =
                        (statusMap[row.currentStatus] || 0) + 1;

                });

                const statusData =
                    Object.keys(statusMap)
                        .map(status => ({
                            Status: status,
                            Count: statusMap[status]
                        }));

                this.getView().setModel(
                    new sap.ui.model.json.JSONModel({
                        statusData
                    }),
                    "status"
                );

            },

            _buildSLAChart: function (aData) {

                let healthy = 0;
                let warning = 0;
                let risk = 0;

                aData.forEach(row => {

                    if (row.slaDays <= 15) {

                        healthy++;

                    } else if (row.slaDays <= 25) {

                        warning++;

                    } else {

                        risk++;

                    }

                });

                const items = [

                    {
                        Category: "Healthy",
                        Count: healthy
                    },
                    {
                        Category: "Warning",
                        Count: warning
                    },
                    {
                        Category: "Risk",
                        Count: risk
                    }

                ];

                this.getView().setModel(
                    new sap.ui.model.json.JSONModel({
                        items
                    }),
                    "sla"
                );

            },

            _buildRevenueTrend: function (aData) {

                const monthMap = {};

                aData.forEach(function (row) {

                    if (!row.creationDate) {
                        return;
                    }

                    const oDate =
                        new Date(row.creationDate);

                    const month =
                        oDate.toLocaleString(
                            "en-US",
                            {
                                month: "short"
                            }
                        );

                    monthMap[month] =
                        (monthMap[month] || 0) +
                        Number(row.price || 0);

                });

                const revenueData =
                    Object.keys(monthMap)
                        .map(function (month) {

                            return {

                                Month: month,

                                Revenue: Number(
                                    monthMap[month].toFixed(2)
                                )

                            };

                        });

                this.getView().setModel(

                    new JSONModel({

                        revenueData: revenueData

                    }),

                    "revenue"

                );

            },

            _buildTopMaterialsChart: function (aData) {

                const materialMap = {};

                aData.forEach(function (row) {

                    const material =
                        row.material;

                    materialMap[material] =
                        (materialMap[material] || 0) +
                        Number(row.quantity || 0);

                });

                const materialData =
                    Object.keys(materialMap)

                        .map(function (material) {

                            return {

                                Material: material,

                                Quantity: Number(
                                    materialMap[material].toFixed(2)
                                )

                            };

                        })

                        .sort(function (a, b) {

                            return b.Quantity - a.Quantity;

                        })

                        .slice(0, 10);

                this.getView().setModel(

                    new JSONModel({

                        materialData: materialData

                    }),

                    "materials"

                );

            },


            onOrdersPress: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo(
                        "orderList",
                        {
                            status: "ALL"
                        }
                    );

            },

            onCompletedPress: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo(
                        "orderList",
                        {
                            status: "Completed"
                        }
                    );

            },

            onTotalOrdersPress: function () {

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("orderList", {

                        filterType: "all",
                        filterValue: "ALL"

                    });

            },

            onStatusSelect: function (oEvent) {

                const sStatus =
                    oEvent.getParameter("data")[0]
                        .data.Status;

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("orderList", {

                        filterType: "status",
                        filterValue: sStatus

                    });

            },

            onSLASelect: function (oEvent) {

                const aData =
                    oEvent.getParameter("data");

                if (!aData || !aData.length) {
                    return;
                }

                const sCategory =
                    aData[0].data.Category;

                this.getOwnerComponent()
                    .getRouter()
                    .navTo(
                        "orderList",
                        {
                            filterType: "sla",
                            filterValue: sCategory
                        }
                    );

            },

            onMaterialSelect: function (oEvent) {

                const sMaterial =
                    oEvent.getParameter("data")[0]
                        .data.Material;

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("orderList", {

                        filterType: "material",
                        filterValue: sMaterial

                    });

            },

            onRevenueSelect: function (oEvent) {

                const sMonth =
                    oEvent.getParameter("data")[0]
                        .data.Month;

                this.getOwnerComponent()
                    .getRouter()
                    .navTo("orderList", {

                        filterType: "month",
                        filterValue: sMonth

                    });

            }

        }


    );

});
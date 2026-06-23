var chartColors = ["#3657ff", "#7c4dff", "#ff8a3d"];

var data = {
    labels: ["Images", "Videos", "Misc"],
    datasets: [{
        data: [0, 0, 0],
        backgroundColor: chartColors,
        hoverBackgroundColor: chartColors
    }]
};

var data2 = {
    labels: ["Images", "Videos", "Misc"],
    datasets: [{
        data: [0, 0, 0],
        backgroundColor: chartColors,
        hoverBackgroundColor: chartColors
    }]
};

function getCountArray() {
    var outputArray = [0, 0, 0];

    for (var i = 0; i < assets.length; ++i) {
        if (assets[i].fileType.startsWith("image/")) {
            outputArray[0]++;
        } else if (assets[i].fileType.startsWith("video/")) {
            outputArray[1]++;
        } else {
            outputArray[2]++;
        }
    }

    return outputArray;
}

function getStorageUsedArray() {
    var outputArray = [0, 0, 0];

    for (var i = 0; i < assets.length; ++i) {
        if (assets[i].fileType.startsWith("image/")) {
            outputArray[0] += assets[i].fileSize;
        } else if (assets[i].fileType.startsWith("video/")) {
            outputArray[1] += assets[i].fileSize;
        } else {
            outputArray[2] += assets[i].fileSize;
        }
    }

    return outputArray;
}

function buildPieOptions(titleText) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        title: {
            display: true,
            text: titleText,
            fontSize: 18,
            fontColor: "#14213d"
        },
        legend: {
            position: "bottom"
        },
        tooltips: {
            callbacks: {
                label: function(tooltipItem, chartData) {
                    var dataset = chartData.datasets[tooltipItem.datasetIndex];
                    var total = dataset.data.reduce(function(previousValue, currentValue) {
                        return previousValue + currentValue;
                    }, 0);
                    var currentValue = dataset.data[tooltipItem.index];

                    if (total === 0) {
                        return "0%";
                    }

                    var percentage = Math.round((currentValue / total) * 100);
                    return percentage + "%";
                }
            }
        }
    };
}

var myPieChart = new Chart(document.getElementById("myPieChart").getContext("2d"), {
    type: "pie",
    data: data,
    options: buildPieOptions("Total count by asset type")
});

var myPieChart2 = new Chart(document.getElementById("myPieChart2").getContext("2d"), {
    type: "pie",
    data: data2,
    options: buildPieOptions("Total storage used by asset type")
});

function onValueChange() {
    myPieChart.data.datasets[0].data = getCountArray();
    myPieChart.update();

    myPieChart2.data.datasets[0].data = getStorageUsedArray();
    myPieChart2.update();
}

onValueChange();

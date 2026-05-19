function sendState() {
    const value = document.getElementById("stateInput").value;

    const parts = value.split(",");
    const row = parseInt(parts[0]);
    const col = parseInt(parts[1]);

    fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            state: [row, col]
        })
    })
    .then(res => res.json())
    .then(data => {
        let actionName = "";

        switch(data.action) {
            case 0: actionName = "UP"; break;
            case 1: actionName = "DOWN"; break;
            case 2: actionName = "LEFT"; break;
            case 3: actionName = "RIGHT"; break;
        }

        document.getElementById("result").innerText =
            "Action: " + actionName;
    });
}
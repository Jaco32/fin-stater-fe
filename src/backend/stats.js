export function getTransactionsSynch() {
    console.log("getTransactionsSynch - entered")

    const xhr = new XMLHttpRequest();
    xhr.open("GET", process.env.REACT_APP_BACKEND_URL + '/transaction', false);
    xhr.withCredentials = true;
    xhr.send(null);

    console.log("getTransactionsSynch - exiting")

    return JSON.parse(xhr.responseText)
}

export function getOverallStatsSynch() {
    console.log("getOverallStatsSynch - entered")
    const xhr = new XMLHttpRequest();
    xhr.open("GET", process.env.REACT_APP_BACKEND_URL + '/stat', false);
    xhr.withCredentials = true;
    xhr.send(null);
    return JSON.parse(xhr.responseText)
}

export function getCategorizedStatsSynch() {
    console.log("getCategorizedStatsSynch - entered")
    const xhr = new XMLHttpRequest();
    xhr.open("GET", process.env.REACT_APP_BACKEND_URL + '/stat/categorized', false);
    xhr.withCredentials = true;
    xhr.send(null);
    return JSON.parse(xhr.responseText)
}

export function getMonthlyStatsSynch() {
    console.log("getMonthlyStatsSynch - entered")
    const xhr = new XMLHttpRequest();
    xhr.open("GET", process.env.REACT_APP_BACKEND_URL + '/stat/month', false);
    xhr.withCredentials = true;
    xhr.send(null);
    return JSON.parse(xhr.responseText)
}

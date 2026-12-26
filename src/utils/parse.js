export function parseTransactions(transactions, excludeFunction, modalShowFunction)
{
    if (transactions !== undefined)
    {
        console.log("parseTransactions - count: " + transactions.length)
        
        const plnFormatter = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" });
        const transactionsItems = []
        let colorPalette = ['rgba(253, 161, 68, 0.2)', 'rgba(175, 0, 254, 0.2)', 'rgba(249, 215, 90, 0.2)', 'rgba(201, 202, 207, 0.2)']
        const colorsMapping = new Map();
        
        for (let i = 0; i < transactions.length; i++) {
            let bgColor = 'table-light';
            if (transactions[i].usedForCalculation === false) {
                console.log("parseTransactions - setting transaction " + i + " as not used");
                bgColor = 'table-danger';
            }
            else {
                if (!colorsMapping.has(transactions[i].fileName)) {
                    colorsMapping.set(transactions[i].fileName, colorPalette[0]);
                    colorPalette = colorPalette.slice(1);
                }
                
                bgColor = colorsMapping.get(transactions[i].fileName)
            }
            
            transactionsItems.push(
                <tr id={"tttr"+i} key={i}>
                    <td style={{ fontSize: '16px', backgroundColor: bgColor }}>
                        <span onClick={modalShowFunction} style={{ cursor: 'pointer' }}>&#9997;</span>
                        <span onClick={excludeFunction} style={{ cursor: 'pointer' }}>&#9757;</span>
                    </td>
                    <td style={{whiteSpace: 'nowrap', backgroundColor: bgColor}}>{transactions[i].date.substr(0, 10)}</td>
                    <td style={{textAlign: 'center', backgroundColor: bgColor}}>{plnFormatter.format(transactions[i].amount)}</td>
                    <td style={{textAlign: 'center', backgroundColor: bgColor}}>{transactions[i].category}</td>
                    <td style={{backgroundColor: bgColor}}>{transactions[i].subcategory}</td>
                    <td style={{backgroundColor: bgColor}}>{transactions[i].description}</td>
                    <td style={{backgroundColor: bgColor}}>{transactions[i].additional_info}</td>
                    <td style={{backgroundColor: bgColor}}>{transactions[i].additional_info_2}</td>
                    <td style={{backgroundColor: bgColor}}>{transactions[i].sender}</td>
                    <td style={{backgroundColor: bgColor}}>{transactions[i].receiver}</td>
                    <td style={{whiteSpace: 'nowrap', backgroundColor: bgColor }}>{transactions[i].type}</td>
                </tr>
            );

        }

        return [transactionsItems, colorsMapping];
    }
}

function switchView(event) {
    const viewToSet = event.target.parentNode.getElementsByTagName("td")[6].textContent
    const urlPart = "stats/view/switch/" + viewToSet
    console.log("Sending '" + urlPart + "'")
    let xhr = new XMLHttpRequest()
    xhr.open('POST', process.env.REACT_APP_BACKEND_URL + urlPart, false)
    xhr.setRequestHeader('mode', 'no-cors');
    xhr.send(null)
}

export function parseOverallStats(overallStats)
{
    console.log("parseOverallStats - entered");

    const overallStatsTBody = [];
    const plnFormatter = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" });
    for (let i = 0; i < overallStats.length; i++) {
        if(overallStats[i].from_date !== null) {
            overallStatsTBody.push(
                <tr key={i} onClick={event => switchView(event)}>
                    <td>{overallStats[i].viewName}</td>
                    <td>{overallStats[i].fromDate.substr(0, 10)}</td>
                    <td>{overallStats[i].toDate.substr(0, 10)}</td>
                    <td style={{ color: 'rgb(75, 192, 192)'}}>
                        <b>{plnFormatter.format(overallStats[i].income.toFixed(2))}</b>
                    </td>
                    <td style={{ color: 'rgb(255, 99, 132)'}}>
                        <b>{plnFormatter.format(-1*overallStats[i].expenses.toFixed(2))}</b>
                    </td>
                    <td style={{ color: 'rgb(53, 162, 235)'}}>
                        <b>{plnFormatter.format(overallStats[i].periodBalance.toFixed(2))}</b>
                    </td>
                    <td>{plnFormatter.format(overallStats[i].excluded.toFixed(2))}</td>
                    <td>{plnFormatter.format(overallStats[i].avarageIncome.toFixed(2))}</td>
                    <td>{plnFormatter.format(-1*overallStats[i].avarageExpenses.toFixed(2))}</td>
                    <td>{plnFormatter.format(overallStats[i].avarageBalance.toFixed(2))}</td>
                </tr>
            )
        }
    }

    return overallStatsTBody;
}

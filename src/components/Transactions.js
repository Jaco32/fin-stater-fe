import { useState, useRef, useEffect } from 'react';
import { getTransactionsSynch } from '../backend/stats';
import { parseTransactions } from '../utils/parse';
import { useLocation, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Modal, Button } from 'react-bootstrap';

function Transactions({mappedCategories, mappedSubcategories}) {
    console.log('Transactions - entered - mappedCategories = ' + mappedCategories + ', mappedSubcategories = ' + mappedSubcategories);

    const [filters, setFilters] = useState(new Map())
    const [transactionExclusionTrigger, setTransactionExclusion] = useState(false);

    const [isModalOpen, setModalState] = useState([false])
    const handleModalClose = () => setModalState([false]);
    const handleModalShow = () => {
      const dBTransactionsTableId = rawTransactions[window.event.target.parentNode.parentNode.rowIndex-1].id
      setModalState([true, dBTransactionsTableId]);
    }
    
    const location = useLocation();
    const transactionsTableRef = useRef(null);
    const navigate = useNavigate();
    var visibleRows = [];

    useEffect(() => {
      console.log("Transactions - useEffect - entering");

      const transactionRows = transactionsTableRef.current.getElementsByTagName("tr");
      console.log("Transactions - useEffect - number of transaction rows: " + transactionRows.length);
      for (let i = 0; i < transactionRows.length; i++)
        visibleRows.push(i);

      filterTableByDate()
      filterTableByTransactionType()
    })

    function filterTableByDate() {
      console.log("Transactions - filterTableByDate - entered");

      if (filters.has("Date Filter")) {
        const dateFrom = filters.get("Date Filter")[0];
        const dateTo = filters.get("Date Filter")[1];
        const tr = transactionsTableRef.current.getElementsByTagName("tr");
        let indexesToDrop = []
        for (let i = 0; i < visibleRows.length; i++) {
          const tdDate = new Date(tr[i].getElementsByTagName("td")[0].textContent);
          if( !((tdDate <= dateTo) && (tdDate >= dateFrom)) ) {
            tr[i].style.display = "none";
            indexesToDrop.push(i)
          }
          else tr[i].style.display = "";
        }

        console.log("Transactions - filterTableByDate - number of indexesToDrop: " + indexesToDrop.length)
        visibleRows = visibleRows.filter(it => !indexesToDrop.includes(it))
        console.log("Transactions - filterTableByDate - visibleRows count after filter: " + visibleRows.length)
      }
    }

    function filterTableByTransactionType() {
      console.log("Transactions - filterTableByTransactionType - entered");

      if (filters.has('Transaction Type Filter')) {
        const transTypeDropdownValue = filters.get('Transaction Type Filter');
        const tr = transactionsTableRef.current.getElementsByTagName("tr");
        let indexesToDrop = []
        for (let i = 0; i < visibleRows.length; i++) {
          if ((transTypeDropdownValue === "Przychody") || (transTypeDropdownValue === "Wydatki")) {
            const tdAmount = parseFloat(tr[visibleRows[i]].getElementsByTagName("td")[1].textContent.split(' ')[0].replace(",", "."));
            if (transTypeDropdownValue === "Przychody")
              if (tdAmount < 0) {
                tr[visibleRows[i]].style.display = "none";
                indexesToDrop.push(i);
              }
              else tr[visibleRows[i]].style.display = "";
            else if (transTypeDropdownValue === "Wydatki")
              if (tdAmount > 0) {
                tr[visibleRows[i]].style.display = "none";
                indexesToDrop.push(i);
              }
              else tr[visibleRows[i]].style.display = "";
          }
        }

        console.log("Transactions - filterTableByTransactionType - number of indexesToDrop: " + indexesToDrop.length)
        visibleRows = visibleRows.filter(it => !indexesToDrop.includes(it))
        console.log("Transactions - filterTableByTransactionType - visibleRows count after filter: " + visibleRows.length)
      }
    }

    function filterTableByText() {
      visibleRows = []
      const filter = document.getElementById("table-search-input").value.toUpperCase()
      const table = document.getElementById("transactions-table");
      const tr = table.getElementsByTagName("tr");
    
      for (let i = 1; i < tr.length; i++) {
        const td_category = tr[i].getElementsByTagName("td")[2];
        const td_info_1 = tr[i].getElementsByTagName("td")[4];
        const td_info_2 = tr[i].getElementsByTagName("td")[5];

        if (td_category && td_info_1 && td_info_2) {
          const tdCategoryValue = td_category.textContent || td_category.innerText;
          const tdInfo1Value = td_info_1.textContent || td_info_1.innerText;
          const tdInfo2Value = td_info_2.textContent || td_info_2.innerText;

          if ((tdCategoryValue.toUpperCase().indexOf(filter) > -1) ||
              (tdInfo1Value.toUpperCase().indexOf(filter) > -1) ||
              (tdInfo2Value.toUpperCase().indexOf(filter) > -1))
          {
            tr[i].style.display = "";
            visibleRows.push(i);
          } else {
            tr[i].style.display = "none";
          }
        }
      }
    }

    function addDateFilter() {
      console.log("Transactions - addDateFilter - entered");

      window.event.preventDefault();

      const dateFromValue = document.getElementById("table-search-date-from").value
      const dateToValue = document.getElementById("table-search-date-to").value
      const dateFrom = new Date(dateFromValue)
      const dateTo = new Date(dateToValue)
      console.log("Transactions - addDateFilter - dateFrom: " + dateFrom + ", dateTo: " + dateTo);

      const newFilters = new Map(filters);
      newFilters.set("Date Filter", [dateFrom, dateTo, dateFromValue, dateToValue]);
      setFilters(newFilters);
    }

    function addTransactionTypeFilter(event) {
      console.log("Transactions - addTransactionTypeFilter - entered")
      const newFilters = new Map(filters);
      newFilters.set("Transaction Type Filter", event.target.value);
      setFilters(newFilters);
    }

    function calculateView() {
        window.event.preventDefault();

        var xhr = new XMLHttpRequest();
        var viewName = document.getElementById('view-name-input').value;
        xhr.open("PATCH", process.env.REACT_APP_BACKEND_URL + '/stat/view/' + viewName, false);
        xhr.setRequestHeader('Content-Type', 'text/plain');
        const visibleDbIds = visibleRows.map(i => rawTransactions[i].id);
        xhr.send(visibleDbIds.toString());
        
        navigate('/overall', {
            state: {
                username: location.state.username,
                password: location.state.password
            },
            replace: true
        })
    }

    function excludeTransactionFromStats() {
      const dBTransactionsTableId = rawTransactions[window.event.target.parentNode.parentNode.rowIndex-1].id
      const urlPart = "/transaction/toogleforstats/" + dBTransactionsTableId
      console.log("Sending '" + urlPart + "'")
      let xhr = new XMLHttpRequest()
      xhr.open('PATCH', process.env.REACT_APP_BACKEND_URL + urlPart, false)
      xhr.send(null)

      setTransactionExclusion((prev) => !prev)
    }

    const rawTransactions = getTransactionsSynch([location.state.username, location.state.password])
    const [parsedTransactions, colorsMapping] = parseTransactions(rawTransactions, excludeTransactionFromStats, handleModalShow)

    const transactionKinds = new Set();
    for (let i = 0; i < rawTransactions.length; i++) {
      transactionKinds.add(rawTransactions[i].type);
    }

    return (
      <>
      <Container className='mt-2 mw-100 small'>      
        <Row>
          <Col className='border border-secondary rounded-3 shadow-sm ms-2 me-2' style={{ minWidth: 0, flexDirection: "column", display: "flex" }}>
            <Row className="mt-2">
              <Col>
                <form>
                  <div className='input-group input-group-sm'>
                    <input type='text' className="form-control form-control-sm" id='view-name-input' placeholder='Podaj nazwę widoku...'/>
                    <button onClick={calculateView} className="btn btn-primary btn-sm">Stwórz widok</button>
                  </div>
                </form>
              </Col>
            </Row>
            <Row className='mt-2'>
                <form>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text">&#128269;</span>
                    <input
                      type='text'
                      className="form-control form-control-sm"
                      id='table-search-input'
                      onKeyUp={filterTableByText}
                      placeholder='Szukaj...'
                    />
                  </div>
                </form>
            </Row>
            <Row className='mt-2'>
                <form>
                  <div className='input-group input-group-sm'>
                    <input
                      type="date"
                      className='form-control form-control-sm'
                      id="table-search-date-from"
                    />
                    <input
                      type="date"
                      className='form-control form-control-sm'
                      id="table-search-date-to"
                    />
                    <button onClick={addDateFilter} className="btn btn-primary btn-sm">Filtruj</button>
                  </div>
                </form>
            </Row>
            <Row className='mt-2'>
              <Col>
                <select className='form-select form-select-sm' onChange={(event) => addTransactionTypeFilter(event)}>
                    <option>Wszystkie tranzakcje</option>
                    <option>Przychody</option>
                    <option>Wydatki</option>
                    <option>Nie uwzględniane</option>
                </select>
              </Col>
            </Row>
            <Row className='mt-2'>
              <Col>
                <select className='form-select form-select-sm'>
                    {mappedCategories.map(category => <option>{category}</option>)}
                </select>
              </Col>
            </Row>
            <Row className='mt-2'>
              <Col>
                <select className='form-select form-select-sm'>
                    {mappedSubcategories.map(subcategory => <option>{subcategory}</option>)}
                </select>
              </Col>
            </Row>
            <Row className='mt-2'>
              <Col>
                <select className='form-select form-select-sm'>
                    {Array.from(transactionKinds).map(transactionKind => <option>{transactionKind}</option>)}
                </select>
              </Col>
            </Row>
            <Row className='mt-2'>
              <Col>
                {Array.from(colorsMapping, ([key, value]) => (
                  <div className='form-check' style={{backgroundColor: value}}>
			              <input className='form-check-input' type='checkbox'/>
	                  <label className='form-check-label'>{key}</label>
                  </div>
                ))}
              </Col>
            </Row>
          </Col>
          <Col className='col-sm-9'>  
            <Row className='overflow-y-auto border rounded-3 border-secondary'>
              <table id="transactions-table" className="table table-hover table-sm">
                <thead className="table-primary">
                  <tr style={{ position: 'sticky', top: 0, fontSize: '12px' }}>
                    <th></th>
                    <th>Data</th>
                    <th>Kwota</th>
                    <th>Kategoria</th>
                    <th>Podkategoria</th>
                    <th>Opis 1</th>
                    <th>Opis 2</th>
                    <th>Opis 3</th>
                    <th>Nadawca</th>
                    <th>Odbiorca</th>
                    <th>Typ</th>
                  </tr>
                </thead>
                <tbody ref={transactionsTableRef} style={{ fontSize: '12px' }}>
                  {parsedTransactions}
                </tbody>
              </table>
            </Row>
          </Col>
        </Row>
      </Container>

      <Modal show={isModalOpen[0]}>
        <Modal.Dialog>
          <Modal.Header closeButton>
            <Modal.Title>Zmień kategorię i podkategorie</Modal.Title>
          </Modal.Header>

          <form onSubmit={(event) => handleModalSubmit(event)}>
            <Modal.Body>
                <select className='form-select form-select-sm mb-3'>
                  {mappedCategories.map(category => <option>{category}</option>)}
                </select>
                <select className='form-select form-select-sm'>
                  {mappedSubcategories.map(subcategory => <option>{subcategory}</option>)}
                </select>
            </Modal.Body>

            <Modal.Footer>
              <Button variant="secondary" onClick={handleModalClose}>Zamknij</Button>
              <Button variant="primary" type="submit">Zapisz zmiany</Button>
            </Modal.Footer>
          </form>          
        </Modal.Dialog>
      </Modal>
      </>
    )

    function handleModalSubmit(event) {
      event.preventDefault();

      var xhr = new XMLHttpRequest();
      xhr.open("PATCH", process.env.REACT_APP_BACKEND_URL + '/transaction/categories/update', false);
      
      const creds = btoa(location.state.username + ":" + location.state.password);
      xhr.setRequestHeader('Authorization', 'Basic ' + creds)
      
      const formSelects = event.target.getElementsByTagName('select');
      const reqFormData = new FormData();
      reqFormData.append("id", isModalOpen[1]);
      reqFormData.append("category", formSelects[0].value);
      reqFormData.append("subcategory", formSelects[1].value);

      xhr.send(reqFormData);
      
      navigate("/overall", {
          state: {
              username: location.state.username,
              password: location.state.password
          },
          replace: true
      })
    }
}

export default Transactions;
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Form from 'react-bootstrap/Form';

function Header() {
    console.log("Header - entering/rendering")

    const navigate = useNavigate();
    const location = useLocation();

    let sign_up_flag = true;
    let sign_in_flag = true;
    let log_out_flag = false;
    let add_file_flag = false;
    
    if ((window.location.pathname === "/sign_in") ||
        (window.location.pathname === "/sign_up") || 
        (window.location.pathname === "/upload_transactions") || 
        (window.location.pathname === "/overall") ||
        (window.location.pathname === "/monthly") ||
        (window.location.pathname === "/categorized"))
    {
        sign_up_flag = !sign_up_flag;
        sign_in_flag = !sign_in_flag;
    }

    if ((window.location.pathname === "/upload_transactions") ||
        (window.location.pathname === "/overall") ||
        (window.location.pathname === "/monthly") ||
        (window.location.pathname === "/categorized"))
    {
        log_out_flag = !log_out_flag;
    }

    if ((window.location.pathname === "/overall") ||
        (window.location.pathname === "/monthly") ||
        (window.location.pathname === "/categorized"))
    {
        add_file_flag = !add_file_flag;
    }

    function handleFileUpload(event) {
        window.event.preventDefault();
        
        var xhr = new XMLHttpRequest();
        xhr.open("POST", process.env.REACT_APP_BACKEND_URL + '/transaction/upload/', false);
        const creds = btoa(location.state.username + ":" + location.state.password);
        xhr.setRequestHeader('Authorization', 'Basic ' + creds)
        const file = event.target.files[0];
        const reqFormData = new FormData();
        reqFormData.append("fileName", file.name);
        reqFormData.append("fileContent", file);
        xhr.send(reqFormData);
        navigate("/overall", {
            state: {
                username: location.state.username,
                password: location.state.password
            },
            replace: true
        })
    }

    function handleStatsClear() {
        var xhr = new XMLHttpRequest();
        xhr.open("PATCH", process.env.REACT_APP_BACKEND_URL + '/stat/clear', false);
        const creds = btoa(location.state.username + ":" + location.state.password);
        xhr.setRequestHeader('Authorization', 'Basic ' + creds)
        xhr.setRequestHeader('Content-Type', 'text/plain');
        xhr.send(null);
        
        navigate("/overall", {
            state: {
                username: location.state.username,
                password: location.state.password
            },
            replace: true
        })
    }

    return (
        <Navbar className="navbar-dark bg-primary">
            <Container fluid className="ms-2 me-2">
                <Navbar.Brand href="/">FinStat</Navbar.Brand>
                <Navbar.Text>Statystyki Finansowe</Navbar.Text>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />

                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav>
                        {add_file_flag && (
                            <Form className="ms-2">
                                <label htmlFor="add-file">Dodaj plik z tranzakcjami</label>
                                <Form.Control type="file" onChange={handleFileUpload} id="add-file" hidden/>
                            </Form>
                        )}
                            
                        {log_out_flag && (
                            <Nav.Link onClick={handleStatsClear}>Wyczyść statystyki</Nav.Link>
                        )}
                    </Nav>
                </Navbar.Collapse>

                <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end me-2">
                    <Nav>
                        {sign_in_flag && (<Nav.Link href="/sign_in">Zaloguj</Nav.Link>)}
                        {sign_up_flag && (<Nav.Link href="/sign_up">Stwórz Konto</Nav.Link>)}
                        {log_out_flag && (<Nav.Link href="/">Wyloguj</Nav.Link>)}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    )
}   

export default Header;